import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
  The one app button (DESIGN.md "Buttons"). 8px corners (10px from 44px up),
  flat Action Teal for the primary, a neutral outline for the second action,
  and a 1px press sink. No hover lift, no inset edge, no glow. `default`,
  `primary` and `business` are the same visual on purpose: they were three
  CTA dialects, and their names stay so no call site has to change.
*/
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-(--radius-control) border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,translate] duration-(--dur-fast) ease-(--ease-out) outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:shadow-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 motion-reduce:active:not-aria-[haspopup]:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Disabled styling is explicit per variant (tokens in bayanhealth-tokens.css)
        // rather than opacity-50, which made held buttons unreadable (pilot 2026-11).
        default:
          "bg-(--action-primary) text-(--action-primary-text) hover:bg-(--action-primary-hover) active:bg-(--action-primary-active) disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
        outline:
          "border-(--border-default) bg-(--surface-card) text-(--text-heading) hover:border-(--border-strong) hover:bg-muted aria-expanded:bg-muted disabled:border-(--disabled-border) disabled:bg-(--surface-card) disabled:text-(--disabled-fg)",
        // Soft navy tint. Was solid navy, which competed with the teal primary
        // as a second "main" action in the same region.
        secondary:
          "bg-(--surface-brand-soft) text-(--text-heading) hover:bg-(--navy-200) aria-expanded:bg-(--navy-200) dark:hover:bg-(--surface-brand) disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
        ghost:
          "text-(--text-heading) hover:bg-muted aria-expanded:bg-muted dark:hover:bg-muted/60 disabled:text-(--disabled-fg)",
        destructive:
          "bg-(--danger-bg) text-(--danger-fg) hover:bg-destructive/15 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40 disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
        link: "text-(--text-link) underline-offset-4 hover:text-(--text-link-hover) hover:underline disabled:text-(--disabled-fg) disabled:no-underline",
        business:
          "bg-(--action-primary) text-(--action-primary-text) hover:bg-(--action-primary-hover) active:bg-(--action-primary-active) disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
        primary:
          "bg-(--action-primary) text-(--action-primary-text) hover:bg-(--action-primary-hover) active:bg-(--action-primary-active) disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-7 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1 px-2.5 text-[0.8125rem] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 rounded-(--radius-control-lg) px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xl: "h-12 gap-2 rounded-(--radius-control-lg) px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 [&_svg:not([class*='size-'])]:size-5",
        touch:
          "min-h-12 min-w-12 gap-2 rounded-(--radius-control-lg) px-5 text-base has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-9",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        "icon-touch": "size-12 rounded-(--radius-control-lg)",
      },
      // After `size` so a pill wins over the size radius in tailwind-merge.
      shape: {
        default: "",
        // Landing marketing CTAs only (DESIGN.md "Shapes").
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
