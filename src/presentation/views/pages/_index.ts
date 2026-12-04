import * as Schema from 'effect/Schema'
import * as Html from 'effect/ui/html/Html'
import {
  ArrowRight,
  Fingerprint,
  Mail,
  MonitorSmartphone,
  ShieldCheck,
} from 'lucide'

import { Badge } from '@/presentation/views/components/ui/badge'
import { Button } from '@/presentation/views/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/presentation/views/components/ui/card'
import { Icon } from '@/presentation/views/components/ui/icon'
import { Typography } from '@/presentation/views/components/ui/typography'

export const IndexPage = Html.component({
  name: 'presentation/views/pages/HomePage',
  model: Schema.Struct({}),
  props: Schema.Struct({}),
  message: Schema.Struct({}),
}).make({
  init: () => ({}),

  update: {},

  view: (h) =>
    h.main
      .class('container relative flex flex-1 flex-col py-12 sm:py-20')
      .children(
        // Hero
        h.section
          .class(
            'relative flex flex-col items-center justify-center gap-8 py-16 text-center sm:py-24'
          )
          .children(
            // Status badge
            Badge(h, { variant: 'outline', size: 'lg' }).children(
              h.span
                .class('relative flex size-2')
                .children(
                  h.span.class(
                    'absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75'
                  ),
                  h.span.class(
                    'relative inline-flex size-2 rounded-full bg-emerald-500'
                  )
                ),
              'SECURITY FIRST. ALWAYS.'
            ),

            // Heading and description
            h.div.class('flex max-w-4xl flex-col gap-6').children(
              Typography(h, {
                variant: 'h1',
                className:
                  'text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl',
              }).children(
                'Your identity, ',
                h.span
                  .class(
                    'bg-linear-to-r from-primary to-primary/50 bg-clip-text text-transparent'
                  )
                  .children('your rules.')
              ),

              Typography(h, {
                className:
                  'mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg',
              }).children(
                'A secure and effortless way to manage your digital identity. Sign in, protect your account, and stay in control of every session.'
              )
            ),

            // Actions
            h.div
              .class('flex flex-wrap items-center justify-center gap-3')
              .children(
                Button(h, { size: 'lg', element: h.a as never })
                  .attr('href', '/dashboard')
                  .children(
                    'Get started',
                    Icon(h, ArrowRight).attr('data-icon', 'inline-end')
                  ),

                Button(h, {
                  variant: 'outline',
                  size: 'lg',
                  element: h.a as never,
                })
                  .attr('href', '/auth/login')
                  .children('Sign in')
              ),

            // Trust indicators
            h.div
              .class(
                'mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4'
              )
              .children(
                h.div.class('flex items-center gap-2').children(
                  Icon(h, ShieldCheck, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Secure authentication')
                ),

                h.div.class('flex items-center gap-2').children(
                  Icon(h, Fingerprint, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Two-factor protection')
                ),

                h.div.class('flex items-center gap-2').children(
                  Icon(h, MonitorSmartphone, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Full session control')
                )
              )
          ),

        // Separator
        h.div.class('my-12 h-px w-full bg-border'),

        // Features
        h.section.class('flex flex-col gap-10').children(
          // Section heading
          h.div.class('flex flex-col items-center gap-3 text-center').children(
            Typography(h, {
              variant: 'small',
              className: 'font-semibold tracking-[0.2em] text-primary',
            }).children('BUILT FOR YOUR SECURITY'),

            Typography(h, {
              variant: 'h2',
              className: 'text-3xl sm:text-4xl',
            }).children('Everything you need to stay secure'),

            Typography(h, {
              className: 'mx-auto max-w-xl text-muted-foreground',
            }).children(
              'Simple authentication, powerful protection. Every detail is designed to keep your account safe.'
            )
          ),

          // Feature cards
          h.div.class('grid gap-4 md:grid-cols-3').children(
            // Email verification
            Card(h, {
              className:
                'group transition-colors hover:border-primary/40 hover:bg-accent/30',
            }).children(
              CardHeader(h, {}).children(
                h.div
                  .class(
                    'mb-2 flex size-11 items-center justify-center rounded-lg border bg-background'
                  )
                  .children(
                    Icon(h, Mail, {
                      className:
                        'size-5 text-muted-foreground transition-colors group-hover:text-primary',
                    })
                  ),

                CardTitle(h, {}).children('Email verification'),

                CardDescription(h, {}).children(
                  'Verify your identity with secure, one-time verification links. Keep unauthorized accounts away.'
                ),

                CardAction(h, {}).children(
                  Badge(h, { variant: 'secondary' }).children('Essential')
                )
              ),

              CardContent(h, {}).children(
                h.div.class('flex items-center gap-2').children(
                  Icon(h, ShieldCheck, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Verified identity')
                )
              ),

              CardFooter(h, {}).children(
                Typography(h, {
                  variant: 'small',
                  className: 'text-muted-foreground',
                }).children('Secure email verification')
              )
            ),

            // Two-factor authentication
            Card(h, {
              className:
                'group transition-colors hover:border-primary/40 hover:bg-accent/30',
            }).children(
              CardHeader(h, {}).children(
                h.div
                  .class(
                    'mb-2 flex size-11 items-center justify-center rounded-lg border bg-background'
                  )
                  .children(
                    Icon(h, Fingerprint, {
                      className:
                        'size-5 text-muted-foreground transition-colors group-hover:text-primary',
                    })
                  ),

                CardTitle(h, {}).children('Two-factor authentication'),

                CardDescription(h, {}).children(
                  'Add another layer of security with TOTP authentication and recovery codes.'
                ),

                CardAction(h, {}).children(
                  Badge(h, { variant: 'secondary' }).children('Advanced')
                )
              ),

              CardContent(h, {}).children(
                h.div.class('flex items-center gap-2').children(
                  Icon(h, ShieldCheck, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Extra account protection')
                )
              ),

              CardFooter(h, {}).children(
                Typography(h, {
                  variant: 'small',
                  className: 'text-muted-foreground',
                }).children('TOTP and recovery codes')
              )
            ),

            // Session management
            Card(h, {
              className:
                'group transition-colors hover:border-primary/40 hover:bg-accent/30',
            }).children(
              CardHeader(h, {}).children(
                h.div
                  .class(
                    'mb-2 flex size-11 items-center justify-center rounded-lg border bg-background'
                  )
                  .children(
                    Icon(h, MonitorSmartphone, {
                      className:
                        'size-5 text-muted-foreground transition-colors group-hover:text-primary',
                    })
                  ),

                CardTitle(h, {}).children('Session management'),

                CardDescription(h, {}).children(
                  'Keep track of active sessions and revoke access whenever you need.'
                ),

                CardAction(h, {}).children(
                  Badge(h, { variant: 'secondary' }).children('Control')
                )
              ),

              CardContent(h, {}).children(
                h.div.class('flex items-center gap-2').children(
                  Icon(h, MonitorSmartphone, {
                    className: 'size-4 text-primary',
                  }),
                  Typography(h, {
                    variant: 'small',
                    className: 'text-muted-foreground',
                  }).children('Manage active devices')
                )
              ),

              CardFooter(h, {}).children(
                Typography(h, {
                  variant: 'small',
                  className: 'text-muted-foreground',
                }).children('Revoke sessions anytime')
              )
            )
          )
        ),

        // Bottom CTA
        Card(h, {
          className:
            'mt-20 overflow-hidden border-primary/20 bg-gradient-to-br from-card to-primary/5',
        }).children(
          CardHeader(h, {
            className:
              'flex flex-col items-center justify-center gap-4 px-6 pt-12 text-center sm:px-12',
          }).children(
            Badge(h, {
              variant: 'outline',
              size: 'md',
            }).children('READY WHEN YOU ARE'),

            CardTitle(h, {
              className:
                'w-full max-w-2xl text-center text-3xl leading-tight sm:text-4xl',
            }).children('Your account deserves better security.'),

            CardDescription(h, {
              className: 'w-full max-w-xl text-center text-base',
            }).children(
              'Create your account and take control of your digital identity today.'
            )
          ),

          CardContent(h, {
            className:
              'flex w-full items-center justify-center px-6 pb-12 pt-6',
          }).children(
            Button(h, { size: 'lg', element: h.a as never })
              .attr('href', '/auth/register')
              .children(
                'Create your account',
                Icon(h, ArrowRight).attr('data-icon', 'inline-end')
              )
          )
        )
      ),
})
