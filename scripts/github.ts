import { appendFile } from 'node:fs/promises'

const [_, __, command = ''] = process.argv
const apiUrl = process.env.GITHUB_API_URL ?? 'https://api.github.com'
const token = required('GITHUB_TOKEN')

const repository = required('GITHUB_REPOSITORY')
const [owner, repo] = repository.split('/')
if (!owner || !repo) throw new Error(`Invalid GITHUB_REPOSITORY: ${repository}`)

const config = {
  owner,
  repo,
  sha: required('GITHUB_SHA'),
  serverUrl: process.env.GITHUB_SERVER_URL ?? 'https://github.com',
  runId: required('GITHUB_RUN_ID'),
} as const

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiUrl}/repos/${owner}/${repo}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(
      `GitHub API ${init.method ?? 'GET'} ${path} failed (${response.status}): ${body}`
    )
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

interface Comment {
  id: number
  body?: string
  user?: { type?: string }
}

async function listComments(issueNumber: string): Promise<Comment[]> {
  const path = `/issues/${issueNumber}/comments?per_page=100&page=1`
  const response = await fetch(`${apiUrl}/repos/${owner}/${repo}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(
      `GitHub API GET ${path} failed (${response.status}): ${body}`
    )
  }

  // oxlint-disable-next-line typescript/no-unnecessary-type-assertion
  const firstPage = (await response.json()) as Comment[]
  const link = response.headers.get('Link')
  const lastLink = link
    ?.split(',')
    .map((part) => part.trim())
    .find((part) => part.endsWith('rel="last"'))
  const lastUrl = lastLink?.match(/<(?<url>[^>]+)>/u)?.groups?.url

  if (!lastUrl) return firstPage

  const lastPage = Number(new URL(lastUrl).searchParams.get('page'))
  if (!Number.isSafeInteger(lastPage) || lastPage <= 1) return firstPage

  const remainingPages = await Promise.all(
    Array.from({ length: lastPage - 1 }, (___, index) =>
      request<Comment[]>(
        `/issues/${issueNumber}/comments?per_page=100&page=${index + 2}`
      )
    )
  )

  return firstPage.concat(...remainingPages)
}

async function writeOutput(name: string, value: string): Promise<void> {
  const output = process.env.GITHUB_OUTPUT
  if (!output) throw new Error('GITHUB_OUTPUT is not set')
  await appendFile(output, `${name}=${value}\n`)
}

async function commentPreview(): Promise<void> {
  const marker = '<!-- cloudflare-preview -->'
  const status = required('PREVIEW_STATUS')
  const previewName = required('PREVIEW_NAME')
  const issueNumber = required('PR_NUMBER')

  const STATUS = {
    deployed: {
      text: 'Deployed',
      message: '_This comment is automatically updated by GitHub Actions._',
    },
    destroyed: {
      text: 'Destroyed',
      message: '_Preview environment has been deleted._',
    },
    cleanup_failed: {
      text: 'Cleanup failed',
      message: '_Please check the GitHub Actions logs._',
    },
  } as const

  const { text, message } = STATUS[status as keyof typeof STATUS]

  const shortSha = config.sha.slice(0, 7)
  const commitUrl = `${config.serverUrl}/${owner}/${repo}/commit/${config.sha}`
  const lines = [
    marker,
    '### Cloudflare Preview',
    '',
    `**Status:** ${text}`,
    ...(process.env.PREVIEW_URL
      ? [`**Preview:** ${process.env.PREVIEW_URL}`]
      : []),
    `**Name:** \`${previewName}\``,
    `**Commit:** [\`${shortSha}\`](${commitUrl})`,
    '',
    message,
  ]
  const body = lines.join('\n')

  const comments = await listComments(issueNumber)
  const existing = comments.find(
    (comment) => comment.user?.type === 'Bot' && comment.body?.includes(marker)
  )

  if (existing) {
    await request(`/issues/comments/${existing.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ body }),
    })
  } else {
    await request(`/issues/${issueNumber}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    })
  }

  console.log(`Updated preview comment for ${previewName}: ${text}`)
}

async function createDeployment(): Promise<void> {
  const deployment = await request<{ id: number }>('/deployments', {
    method: 'POST',
    body: JSON.stringify({
      ref: config.sha,
      auto_merge: false,
      required_contexts: [],
      environment: 'production',
      description: 'Deploying production',
      transient_environment: false,
      production_environment: true,
    }),
  })

  await request(`/deployments/${deployment.id}/statuses`, {
    method: 'POST',
    body: JSON.stringify({
      state: 'in_progress',
      description: 'Production deployment in progress',
    }),
  })

  await writeOutput('deployment_id', String(deployment.id))
  console.log(`Created production deployment ${deployment.id}`)
}

async function updateDeployment(): Promise<void> {
  const deploymentId = required('DEPLOYMENT_ID')
  const productionUrl = process.env.PRODUCTION_URL
  const success = process.env.JOB_STATUS === 'success' && Boolean(productionUrl)

  await request(`/deployments/${deploymentId}/statuses`, {
    method: 'POST',
    body: JSON.stringify({
      state: success ? 'success' : 'failure',
      environment_url: productionUrl ?? undefined,
      log_url: `${config.serverUrl}/${owner}/${repo}/actions/runs/${config.runId}`,
      description: success
        ? 'Production deployment successful'
        : 'Production deployment failed',
    }),
  })

  console.log(
    `Updated production deployment ${deploymentId}: ${success ? 'success' : 'failure'}`
  )
}

switch (command) {
  case 'comment-preview':
    await commentPreview()
    break
  case 'create-deployment':
    await createDeployment()
    break
  case 'update-deployment':
    await updateDeployment()
    break
  default:
    throw new Error(
      'Usage: bun scripts/github.ts <comment-preview|create-deployment|update-deployment>'
    )
}
