'use client'
import { Footer, Header, LayoutRenderer, type LayoutNode } from '@/devutility-page-builder'

export function Shell({ header, footer, children }: { header: LayoutNode[]; footer: LayoutNode[]; children: React.ReactNode }) {
  return <>
    {header.length ? <LayoutRenderer nodes={header} className="custom-site-header" /> : <Header />}
    <main className="flex-1">{children}</main>
    {footer.length ? <LayoutRenderer nodes={footer} className="custom-site-footer" /> : <Footer />}
  </>
}
export { LayoutRenderer }
