import type * as Component from 'effect/ui/Component'
import type * as Html from 'effect/ui/html/Html'
import type * as ToastPrimitive from 'effect/ui/kit/Toast'
import type { HelperBase } from 'effect/ui/View'
import type { IconNode } from 'lucide'

import { cn } from 'cn'
import {
  CircleCheck,
  CircleX,
  Info,
  Loader2,
  TriangleExclamationPoint,
  X,
} from 'lucide'

import { Icon } from '@/presentation/views/components/ui/icon'

type ToastProviderParts = Component.Headless.Parts<
  typeof ToastPrimitive.ToastProvider
>

const positions = {
  'top-left': 'inset-[1rem_auto_auto_1rem] [--toast-direction:1]',
  'top-center': 'inset-[1rem_0_auto_0] mx-auto [--toast-direction:1]',
  'top-right': 'inset-[1rem_1rem_auto_auto] [--toast-direction:1]',
  'bottom-left': 'inset-[auto_auto_1rem_1rem] [--toast-direction:-1]',
  'bottom-center': 'inset-[auto_0_1rem_0] mx-auto [--toast-direction:-1]',
  'bottom-right': 'inset-[auto_1rem_1rem_auto] [--toast-direction:-1]',
} as const

type ToastPosition = keyof typeof positions

type ToastElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'div'>,
  HTMLDivElement,
  'div'
>

function ToastViewport<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  toastProvider: ToastProviderParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly position?: ToastPosition | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div
  const position = options.position ?? 'bottom-right'

  return toastProvider.viewport(
    element.forward((node) =>
      node
        .class(
          cn(
            'group/toasts fixed m-0 h-(--toast-frontmost-height,0px) w-89 max-w-[calc(100vw-2rem)] overflow-visible',
            'border-0 bg-transparent p-0 text-foreground outline-none [--toast-gap:10px] [--toast-peek:12px]',
            positions[position],
            className
          )
        )
        .attr('data-side', position.startsWith('top') ? 'top' : 'bottom')
    )
  )
}

function Toast<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div

  return toastProvider.root({
    element: element.forward((node) =>
      node.class(
        cn(
          'absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index,0))] box-border origin-bottom rounded-md border',
          'shadow-float h-(--toast-frontmost-height,auto) bg-popover text-[13px] leading-snug text-foreground',
          'group-data-[side=top]/toasts:top-0 group-data-[side=top]/toasts:bottom-auto group-data-[side=top]/toasts:origin-top',
          'translate-y-[calc(var(--toast-index,0)*var(--toast-peek)*var(--toast-direction))]',
          'scale-[calc(1-var(--toast-index,0)*0.05)]',
          'transition-[translate,scale,opacity,height] duration-200 ease-out',
          "after:absolute after:inset-x-0 after:-inset-y-(--toast-gap) after:-z-10 after:content-['']",
          'data-expanded:h-(--toast-height,auto) data-expanded:scale-100',
          'data-expanded:translate-y-[calc((var(--toast-offset-y,0px)+var(--toast-index,0)*var(--toast-gap))*var(--toast-direction))]',
          'data-starting-style:translate-y-[calc(var(--toast-direction)*-24px)] data-starting-style:opacity-0',
          'data-ending-style:scale-95 data-ending-style:opacity-0',
          'data-limited:pointer-events-none data-limited:opacity-0',
          className
        )
      )
    ),
    toast,
  })
}

function ToastContent<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div

  return toastProvider.content({
    element: element.forward((node) =>
      node.class(
        cn(
          'flex h-full items-start gap-2.5 overflow-hidden rounded-[inherit] bg-popover px-3.5 py-3',
          'transition-opacity duration-200 data-behind:not-data-expanded:opacity-0',
          className
        )
      )
    ),
    toast,
  })
}

function ToastText<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div

  return element.forward((node) =>
    node.class(cn('grid min-w-0 flex-1 gap-0.5', className))
  )
}

function ToastTitle<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div

  return toastProvider
    .title({
      element: element.forward((node) =>
        node.class(cn('font-medium', className))
      ),
      toast,
    })
    .children(toast.title)
}

function ToastDescription<Msg, R = never>(
  h: { readonly div: ToastElement<Msg> },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastElement<Msg, R> = options.element ?? h.div

  return toastProvider
    .description({
      element: element.forward((node) =>
        node.class(cn('text-muted-foreground', className))
      ),
      toast,
    })
    .children(toast.description)
}

type ToastActionElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'button'>,
  HTMLButtonElement,
  'button'
>

function ToastAction<Msg, R = never>(
  h: { readonly button: ToastActionElement<Msg> },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastActionElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastActionElement<Msg, R> = options.element ?? h.button

  return toastProvider.action({
    element: element.forward((node) =>
      node.class(
        cn(
          'inline-flex h-6.5 shrink-0 items-center self-center rounded-sm bg-primary px-2.5 text-xs font-medium',
          'text-primary-foreground transition-opacity duration-150 hover:opacity-85',
          className
        )
      )
    ),
    toast,
  })
}

function ToastClose<Msg, R = never>(
  h: {
    readonly button: ToastActionElement<Msg>
    readonly el: HelperBase<Msg, R>['el']
  },
  toastProvider: ToastProviderParts,
  toast: ToastPrimitive.ToastItem,
  {
    className = '',
    ...options
  }: {
    readonly element?: ToastActionElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: ToastActionElement<Msg, R> = options.element ?? h.button

  return toastProvider
    .close({
      element: element.forward((node) =>
        node
          .class(
            cn(
              '-mt-0.5 -mr-1 inline-flex size-5.5 shrink-0 items-center justify-center rounded-sm text-muted-foreground',
              'transition-colors duration-150 hover:bg-accent hover:text-foreground',
              className
            )
          )
          .attr('aria-label', 'Close')
      ),
      toast,
    })
    .children(Icon(h, X, {}))
}

const icons = {
  success: {
    className: 'text-green-600 dark:text-green-400',
    icon: CircleCheck,
  },
  error: { className: 'text-destructive', icon: CircleX },
  warning: {
    className: 'text-yellow-600 dark:text-yellow-400',
    icon: TriangleExclamationPoint,
  },
  info: { className: 'text-muted-foreground', icon: Info },
  loading: { className: 'animate-spin', icon: Loader2 },
} as const satisfies Record<
  string,
  { readonly className: string; readonly icon: IconNode }
>

type ToastSpanElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'span'>,
  HTMLSpanElement,
  'span'
>

function ToastIcon<Msg, R = never>(
  h: {
    readonly span: ToastSpanElement<Msg>
    readonly el: HelperBase<Msg, R>['el']
  },
  toast: ToastPrimitive.ToastItem
) {
  const _icon =
    toast.type === undefined
      ? undefined
      : icons[toast.type as keyof typeof icons]
  if (!_icon) return undefined

  const { icon, className } = _icon
  return Icon(h, icon, { className })
}

function Toaster<Msg, R = never>(
  h: {
    readonly button: ToastActionElement<Msg>
    readonly div: ToastElement<Msg>
    readonly el: HelperBase<Msg, R>['el']
    readonly span: ToastSpanElement<Msg>
  },
  toastProvider: ToastProviderParts,
  options: {
    readonly position?: ToastPosition | undefined
    readonly className?: string
  } = {}
) {
  return ToastViewport(h, toastProvider, options).children(
    toastProvider.toasts.map((toast) =>
      Toast(h, toastProvider, toast).children(
        ToastContent(h, toastProvider, toast).children(
          ToastIcon(h, toast),
          ToastText(h).children(
            ToastTitle(h, toastProvider, toast),
            toast.description !== undefined &&
              ToastDescription(h, toastProvider, toast)
          ),
          toast.type !== 'loading' && ToastClose(h, toastProvider, toast)
        )
      )
    )
  )
}

export { Toaster, ToastAction }
