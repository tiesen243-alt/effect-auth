// oxlint-disable typescript/no-non-null-assertion

import type { State } from 'effect/ui/Renderer'

import * as Effect from 'effect/Effect'
import * as FetchHttpClient from 'effect/http/FetchHttpClient'
import * as Layer from 'effect/Layer'
import * as AtomRegistry from 'effect/reactivity/AtomRegistry'
import * as BrowserRouter from 'effect/ui/html/BrowserRouter'
import * as HtmlHydrate from 'effect/ui/html/HtmlHydrate'
import * as Router from 'effect/ui/Router'

import { ApiClient } from '@/presentation/api/index.client'
import { App } from '@/presentation/views/app'
import { AppRoute } from '@/presentation/views/routes'

const state = JSON.parse(document.getElementById('state')!.textContent)
const Main = HtmlHydrate.hydrate(
  App,
  Router.props(AppRoute),
  document.getElementById('root')!,
  state as State
).pipe(
  Layer.provide([BrowserRouter.layer({ routes: AppRoute }), ApiClient.layer]),
  Layer.provide([FetchHttpClient.layer, AtomRegistry.layer]),
  Layer.provide(
    Layer.succeed(FetchHttpClient.RequestInit, { credentials: 'include' })
  )
)

Layer.launch(Main).pipe(Effect.runFork)

if (typeof import.meta.hot !== 'undefined')
  import.meta.hot.on('vite:beforeUpdate', () => location.reload())
