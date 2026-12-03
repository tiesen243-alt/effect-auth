import { cn } from 'cn'
import * as InputPrimitive from 'effect/ui/kit/Input'

function Input<Msg, R = never>(
  h: { readonly input: InputPrimitive.InputElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: InputPrimitive.InputElement<Msg, R> | undefined
    readonly props: InputPrimitive.InputProps
    readonly onUpdate?:
      | ((event: { readonly value: string }) => NoInfer<Msg> | undefined)
      | undefined
    readonly className?: string
  }
): InputPrimitive.InputElement<Msg, R> {
  return InputPrimitive.Input(h, options)
    .class(
      cn(
        'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        className
      )
    )
    .attr('data-slot', 'input')
}

export { Input }
