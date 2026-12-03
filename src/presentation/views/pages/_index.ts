import { cn } from 'cn'
import * as Effect from 'effect/Effect'
import * as Atom from 'effect/reactivity/Atom'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import * as UiSchema from 'effect/ui/UiSchema'

import { WhoamiDto } from '@/application/dtos/whoami.dto'
import { ApiClient } from '@/presentation/api/index.client'
import { Button } from '@/presentation/views/components/ui/button'
import { Typography } from '@/presentation/views/components/ui/typography'

const IndexMessage = UiSchema.TaggedEnum({
  Increment: {},
  Decrement: {},

  UserLoaded: { user: WhoamiDto.Output },
  UserLoadFailed: {},
})

class LoadCurrentUser extends Command.Service<LoadCurrentUser>()(
  'presentation/views/pages/LoadCurrentUser',
  { success: IndexMessage }
) {
  public static readonly layer = this.toLayer(() =>
    ApiClient.query('auth', 'whoami', {
      reactivityKeys: ['whoami'],
      timeToLive: '10 minutes',
      staleTime: '5 minutes',
    }).pipe(
      Atom.getResult,
      Effect.match({
        onSuccess: ({ data }) => IndexMessage.UserLoaded({ user: data }),
        onFailure: () => IndexMessage.UserLoadFailed(),
      })
    )
  )
}

export const IndexPage = Html.component({
  name: 'presentation/views/pages/HomePage',
  model: Schema.Struct({
    count: Schema.Number,
    user: Schema.NullOr(WhoamiDto.Output),
  }),
  message: IndexMessage,
})
  .make({
    init: ($) => $.set({ count: 0, user: null }).run(LoadCurrentUser.make()),
    update: {
      Increment: ($) => $.evolve({ count: (c) => c + 1 }),
      Decrement: ($) => $.evolve({ count: (c) => c - 1 }),
      UserLoaded: ($, { user }) => $.evolve({ user }),
      UserLoadFailed: ($) => $.model,
    },
    view: (h, model) =>
      h.main
        .class(cn('container flex flex-1 flex-col gap-4 py-4'))
        .children(
          Typography(h, { variant: 'h1' }).children(
            model.user ? `Hello, ${model.user.username}` : 'Loading...'
          ),
          h.div
            .class('flex items-center gap-4')
            .children(
              Button(h, { onPress: IndexMessage.Increment() }).children(
                'Increment'
              ),
              Typography(h).children(String(model.count)),
              Button(h, { onPress: IndexMessage.Decrement() }).children(
                'Decrement'
              )
            )
        ),
  })
  .pipe(Component.provide(LoadCurrentUser.layer))
