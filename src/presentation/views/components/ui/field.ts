import type { VariantProps } from 'class-variance-authority'
import type * as Component from 'effect/ui/Component'
import type * as Html from 'effect/ui/html/Html'
import type * as FieldPrimitive from 'effect/ui/kit/Field'
import type * as FieldsetPrimitive from 'effect/ui/kit/Fieldset'

import { cva } from 'class-variance-authority'
import { cn } from 'cn'

import type { LabelElement } from '@/presentation/views/components/ui/label'

import { Label } from '@/presentation/views/components/ui/label'
import { Separator } from '@/presentation/views/components/ui/separator'

type FieldsetParts = Component.Headless.Parts<typeof FieldsetPrimitive.Fieldset>
type FieldParts = Component.Headless.Parts<typeof FieldPrimitive.Field>

type FieldSetElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'fieldset'>,
  HTMLFieldSetElement,
  'fieldset'
>

function FieldSet<Msg, R = never>(
  h: {
    readonly fieldset: FieldSetElement<Msg>
  },
  fieldset: FieldsetParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: FieldSetElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: FieldSetElement<Msg, R> = options.element ?? h.fieldset

  return fieldset.root(
    element
      .forward((node) =>
        node.class(
          cn(
            'flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
            className
          )
        )
      )
      .disabled(fieldset.disabled)
      .attr('data-slot', 'field-set')
  )
}

type FieldLegendElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'legend'>,
  HTMLLegendElement,
  'legend'
>

function FieldLegend<Msg, R = never>(
  h: { readonly legend: FieldLegendElement<Msg> },
  fieldset: FieldsetParts,
  {
    className = '',
    variant = 'legend',
    ...options
  }: {
    readonly element?: FieldLegendElement<Msg, R> | undefined
    readonly className?: string
    readonly variant?: 'legend' | 'label'
  } = {}
) {
  const element: FieldLegendElement<Msg, R> = options.element ?? h.legend

  return fieldset.legend(
    element
      .forward((node) =>
        node.class(
          cn(
            'group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4',
            className
          )
        )
      )
      .attr('data-variant', variant)
      .attr('data-slot', 'field-legend')
  )
}

type FieldElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'div'>,
  HTMLDivElement,
  'div'
>

function FieldGroup<Msg, R = never>(
  h: { readonly div: FieldElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4',
          className
        )
      )
    )
    .attr('data-slot', 'field-group')
}

const fieldVariants = cva(
  'group/field flex w-full gap-2 data-[invalid=true]:text-destructive',
  {
    variants: {
      orientation: {
        vertical: 'flex-col *:not-[[popover]]:w-full [&>.sr-only]:w-auto',
        horizontal:
          'flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
        responsive:
          'flex-col *:not-[[popover]]:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:not-[[popover]]:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
      },
    },
    defaultVariants: {
      orientation: 'vertical',
    },
  }
)

function FieldRoot<Msg, R = never>(
  h: { readonly div: FieldElement<Msg> },
  field: FieldParts,
  {
    className = '',
    orientation = 'vertical',
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
  } & VariantProps<typeof fieldVariants> = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  return field.root(
    element
      .forward((node) =>
        node.class(cn(fieldVariants({ orientation, className })))
      )
      .attr('role', 'group')
      .attr('data-orientation', orientation ?? 'vertical')
      .attr('data-slot', 'field')
  )
}

function FieldContent<Msg, R = never>(
  h: { readonly div: FieldElement<Msg> },
  field: FieldParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  return field.group(
    element
      .forward((node) =>
        node.class(
          cn(
            'group/field-content flex flex-1 flex-col gap-0.5 leading-snug',
            className
          )
        )
      )
      .attr('data-slot', 'field-content')
  )
}

function FieldLabel<Msg, R = never>(
  h: { readonly label: LabelElement<Msg> },
  field: FieldParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: LabelElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: LabelElement<Msg, R> =
    options.element ??
    Label(h, {
      ...options,
      className: cn(
        'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 has-[>[data-slot=field]]:has-focus-visible:border-ring has-[>[data-slot=field]]:has-focus-visible:ring-3 has-[>[data-slot=field]]:has-focus-visible:ring-ring/50 data-invalid:text-destructive *:data-[slot=field]:p-2.5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
        className
      ),
    })

  return field.label(
    element.forward((node) => node).attr('data-slot', 'field-label')
  )
}

function FieldTitle<Msg, R = never>(
  h: { readonly div: FieldElement<Msg> },
  field: FieldParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  return field.legend(
    element
      .forward((node) =>
        node.class(
          cn(
            'flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50',
            className
          )
        )
      )
      .attr('data-slot', 'field-title')
  )
}

type FieldDescriptionElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'p'>,
  HTMLParagraphElement,
  'p'
>

function FieldDescription<Msg, R = never>(
  h: { readonly p: FieldDescriptionElement<Msg> },
  field: FieldsetParts | FieldParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: FieldDescriptionElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: FieldDescriptionElement<Msg, R> = options.element ?? h.p

  const content = element
    .forward((node) =>
      node.class(
        cn(
          'text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5',
          'last:mt-0 nth-last-2:-mt-1',
          '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
          className
        )
      )
    )
    .attr('data-slot', 'field-description')

  if ('description' in field) return field.description(content)
  return content
}

type FieldSeparatorContentElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'span'>,
  HTMLSpanElement,
  'span'
>

function FieldSeparator<Msg, R = never>(
  h: {
    readonly div: FieldElement<Msg>
    readonly span: FieldSeparatorContentElement<Msg>
  },
  {
    className = '',
    children = '',
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
    readonly children?: string
  } = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
          className
        )
      )
    )
    .attr('data-content', String(!!children))
    .attr('data-slot', 'field-separator')
    .children(
      Separator(h, { className: 'absolute inset-0 top-1/2' }),
      children &&
        h.span
          .class(
            'relative mx-auto block w-fit bg-background px-2 text-muted-foreground'
          )
          .attr('data-slot', 'field-separator-content')
          .children(children)
    )
}

type FieldErrorListElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'ul'>,
  HTMLUListElement,
  'ul'
>

type FieldErrorListItemElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'li'>,
  HTMLLIElement,
  'li'
>

function FieldError<Msg, R = never>(
  h: {
    readonly div: FieldElement<Msg>
    readonly ul: FieldErrorListElement<Msg>
    readonly li: FieldErrorListItemElement<Msg>
  },
  field: FieldParts,
  {
    className = '',
    errors,
    ...options
  }: {
    readonly element?: FieldElement<Msg, R> | undefined
    readonly className?: string
    readonly errors?: readonly [string, ...string[]]
  } = {}
) {
  const element: FieldElement<Msg, R> = options.element ?? h.div

  const content = (() => {
    if (!errors?.length) return ''

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error, error])).values(),
    ]

    if (uniqueErrors.length === 1) return uniqueErrors[0]
    return h.ul
      .class(cn('ml-4 flex list-disc flex-col gap-1'))
      .children(
        uniqueErrors.map((error, index) =>
          h.li.key(String(index)).children(error)
        )
      )
  })()

  if (!content) return field.error(element)

  return field.error(
    element.forward((node) =>
      node
        .class(
          cn(
            'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
            className
          )
        )
        .class(cn('text-sm font-normal text-destructive', className))
        .attr('role', 'alert')
        .attr('data-slot', 'field-error')
        .children(content)
    )
  )
}

export type {
  FieldSetElement,
  FieldLegendElement,
  FieldDescriptionElement,
  FieldElement,
}
export {
  FieldRoot,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
}
