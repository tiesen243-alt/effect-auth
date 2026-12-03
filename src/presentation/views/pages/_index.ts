import { cn } from 'cn'
import * as Schema from 'effect/Schema'
import * as Html from 'effect/ui/html/Html'
import { Button } from 'effect/ui/kit'
import * as UiSchema from 'effect/ui/UiSchema'

const CounterMessage = UiSchema.TaggedEnum({
  Increment: {},
  Decrement: {},
})

export const IndexPage = Html.component({
  name: 'presentation/views/pages/HomePage',
  model: Schema.Struct({ count: Schema.Number }),
  message: CounterMessage,
}).make({
  init: () => ({ count: 0 }),
  update: {
    Increment: ($) => $.evolve({ count: (c) => c + 1 }),
    Decrement: ($) => $.evolve({ count: (c) => c - 1 }),
  },
  view: (h, model) =>
    h.main
      .class(cn('container flex-1'))
      .children(
        Button(h, { onPress: CounterMessage.Increment() }).children(
          'Increment'
        ),
        h.span.children(String(model.count)),
        Button(h, { onPress: CounterMessage.Decrement() }).children('Decrement')
      ),
})
