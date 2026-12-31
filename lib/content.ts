import { store } from './store'
import type { LayoutNode } from '@/devutility-page-builder'

export function parseNodes(value: unknown): LayoutNode[] {
  if (Array.isArray(value)) return value as LayoutNode[]
  try { const n = JSON.parse(String(value || '[]')); return Array.isArray(n) ? n : [] } catch { return [] }
}

/** The page's own header/footer, else the site default, else [] (built-in component). */
export async function getChrome(page?: { headerLayoutId?: string; footerLayoutId?: string }) {
  const [settings, headers, footers] = await Promise.all([store.getSettings(), store.list('headers'), store.list('footers')])
  return {
    header: parseNodes(headers.find((h) => h.id === (page?.headerLayoutId || settings.default_header_layout_id))?.nodes),
    footer: parseNodes(footers.find((f) => f.id === (page?.footerLayoutId || settings.default_footer_layout_id))?.nodes),
  }
}

export async function getTemplate(key: string) {
  return parseNodes((await store.getSettings())[key])
}
