import * as Schema from 'effect/Schema'
import * as Html from 'effect/ui/html/Html'

export const EmailLayout = Html.component({
  name: 'emails/EmailLayout',
  props: Schema.Struct({
    appName: Schema.String,
    preheader: Schema.String,
    title: Schema.String,
    greeting: Schema.String,
    description: Schema.String,
    actionLabel: Schema.String,
    actionUrl: Schema.String,
    note: Schema.String,
  }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: () => undefined,

  view: (h) => {
    const {
      appName,
      title,
      greeting,
      description,
      actionLabel,
      actionUrl,
      note,
    } = h.props

    return h.div
      .attr(
        'style',
        `
        margin: 0;
        padding: 40px 16px;
        background-color: #f4f5f9;
        font-family: Arial, sans-serif;
        color: #18181b;
      `
      )
      .children(
        h.div
          .attr('style', 'display:none;max-height:0;overflow:hidden')
          .children(h.text(h.props.preheader)),

        h.div
          .attr(
            'style',
            `
            max-width: 520px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 16px;
            overflow: hidden;
          `
          )
          .children(
            h.div
              .attr('style', 'padding:36px 40px 20px')
              .children(
                h.div
                  .attr('style', 'font-size:22px;font-weight:700')
                  .children(h.text(appName))
              ),

            h.div.attr('style', 'padding:24px 40px 40px').children(
              h.h1
                .attr('style', 'font-size:28px;line-height:1.3;margin:0 0 16px')
                .children(h.text(title)),

              h.p
                .attr('style', 'font-size:15px;line-height:1.7;color:#52525b')
                .children(h.text(greeting)),

              h.p
                .attr('style', 'font-size:15px;line-height:1.7;color:#52525b')
                .children(h.text(description)),

              h.a
                .attr('href', actionUrl)
                .attr(
                  'style',
                  `
                    display:inline-block;
                    padding:14px 28px;
                    background:#4f46e5;
                    color:#ffffff;
                    text-decoration:none;
                    border-radius:8px;
                    font-weight:600;
                  `
                )
                .children(h.text(actionLabel)),

              h.p
                .attr(
                  'style',
                  'font-size:13px;line-height:1.6;color:#71717a;margin-top:28px'
                )
                .children(h.text(note))
            ),

            h.div
              .attr(
                'style',
                `
                padding:24px 40px;
                border-top:1px solid #f0f0f2;
                text-align:center;
                background:#fafafa;
                color:#a1a1aa;
                font-size:12px;
              `
              )
              .children(
                h.text(
                  `© ${new Date().getFullYear()} ${appName}. All rights reserved.`
                )
              )
          )
      )
  },
})
