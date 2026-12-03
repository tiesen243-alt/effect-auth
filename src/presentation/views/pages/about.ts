import * as Schema from 'effect/Schema'
import * as Html from 'effect/ui/html/Html'

export const AboutPage = Html.component({
  name: 'presentation/views/pages/HomePage',
  model: Schema.Void,
  message: Schema.Void,
}).make({
  init: () => {
    // noop
  },
  update: {},
  view: (h) =>
    h.main.class('container py-4 flex-1').children(h.h1.children('About')),
})
