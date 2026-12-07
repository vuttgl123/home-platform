import { cn } from 'cn'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

import { buttonVariants } from '@/components/ui/button'

/** Liên kết trông như nút: đi tới trang khác. Làm một việc tại chỗ thì dùng `Button`. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
