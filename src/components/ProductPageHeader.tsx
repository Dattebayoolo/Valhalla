import type { ReactNode } from 'react'

export function ProductPageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="product-page-header">
      <h1>{title}</h1>
      {children}
    </header>
  )
}
