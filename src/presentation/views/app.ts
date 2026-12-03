import { cn } from 'cn'
import * as Schema from 'effect/Schema'
import * as Head from 'effect/ui/Head'
import * as Html from 'effect/ui/html/Html'
import * as HtmlHead from 'effect/ui/html/HtmlHead'
import * as HtmlServer from 'effect/ui/html/HtmlServer'
import { NavigationLinks } from 'effect/ui/kit'
import * as Router from 'effect/ui/Router'
import * as UiSchema from 'effect/ui/UiSchema'

import { typographyVariants } from '@/presentation/views/components/ui/typography'
import globalsCss from '@/presentation/views/globals.css?url'
import { IndexPage } from '@/presentation/views/pages/_index'
import { AboutPage } from '@/presentation/views/pages/about'
import { AppRoute, AppTitle } from '@/presentation/views/routes'

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
})

const AppDef = Html.component({
  name: 'presentation/views/pages/App',
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
})

const navLinks = (route: AppRoute) => [
  {
    label: 'Home',
    href: AppRoute.Index.href(),
    active: route._tag === 'Index',
  },
  {
    label: 'About',
    href: AppRoute.About.href(),
    active: route._tag === 'About',
  },
]

export const App = AppDef.make({
  init: ($) => ({ route: $.props.route }),

  update: { ChangedRoute: ($, { route }) => $.evolve({ route }) },

  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) =>
      AppMessage.ChangedRoute({ route })
    ),
  ],

  head: ({ model }) => [
    HtmlHead.lang('en'),
    Head.title(AppTitle(model.route)),

    HtmlHead.link({ rel: 'preconnect', href: 'https://fonts.googleapis.com' }),
    HtmlHead.link({ rel: 'preconnect', href: 'https://fonts.gstatic.com' }),
    HtmlHead.link({
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Geist+Mono:ital,wght@0,100..900;1,100..900&family=Geist:ital,wght@0,100..900;1,100..900&display=swap',
    }),
    HtmlHead.link({ rel: 'stylesheet', href: globalsCss }),
  ],

  view: (h, { route }) =>
    h.div.class(cn('flex min-h-dvh flex-col font-sans antialiased')).children(
      h.header
        .class(
          cn('border-b bg-popover/70 backdrop-blur-sm backdrop-saturate-150')
        )
        .children(
          NavigationLinks(h, {
            view: (p) =>
              p
                .root(
                  h.nav.class(
                    cn('container flex h-14 items-center justify-between')
                  )
                )
                .children(
                  h.a
                    .attr('href', AppRoute.Index.href())
                    .class(cn(typographyVariants({ variant: 'h3' })))
                    .children('Yuurei'),
                  p
                    .list(
                      h.ul.class(cn('flex items-center justify-between gap-4'))
                    )
                    .children(
                      navLinks(route).map((l) =>
                        p.item(h.li.key(l.label)).children(
                          p
                            .link({
                              element: h.a
                                .attr('href', l.href)
                                .class(
                                  cn(
                                    typographyVariants(),
                                    l.active
                                      ? 'text-foreground underline'
                                      : 'text-muted-foreground hover:text-foreground'
                                  )
                                ),
                              active: l.active,
                            })
                            .children(l.label)
                        )
                      ),

                      p.item(h.li).children(
                        p.link({
                          element: h.a
                            .attr('href', '/api/docs')
                            .attr('target', '_blank')
                            .attr('rel', 'noopener noreferrer')
                            .class(
                              cn('text-muted-foreground hover:text-foreground')
                            )
                            .children('Docs'),
                        })
                      )
                    )
                ),
          })
        ),
      AppRoute.match(route, {
        Index: (r) => IndexPage(h, { key: AppRoute.printPath(r) }),
        About: (r) => AboutPage(h, { key: AppRoute.printPath(r) }),
      }),
      h.footer
        .class(cn('border-t bg-card py-8'))
        .children(
          h.div
            .class(cn('container'))
            .children(
              h.p.children(
                `© ${new Date().getFullYear()} Yuurei Labs. All rights reserved.`
              )
            )
        )
    ),
})

export function document(
  page: HtmlServer.Rendered<typeof App.model.Type>
): string {
  const clientEntry = import.meta.env.DEV
    ? '/src/presentation/views/app.client.ts'
    : '/client.js'

  return /* HTML */ `
    <!DOCTYPE html>
    <html ${page.htmlAttributes}>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        ${page.head}
      </head>
      <body id="root" ${page.bodyAttributes}>
        ${page.html}
        <script type="application/json" id="state">
          ${HtmlServer.serializeState(page.state)}
        </script>
        <script type="module" src="${clientEntry}"></script>
      </body>
    </html>
  `
}
