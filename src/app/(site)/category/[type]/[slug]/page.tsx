import { notFound } from 'next/navigation'
import { getChrome, getTemplate } from '../../../../../../lib/content'
import { store } from '../../../../../../lib/store'
import { Shell } from '../../../Shell'
import { CategoryView } from './CategoryView'

export const dynamic = 'force-dynamic'
const PATHS: Record<string, string> = { blog: 'blogs', news: 'news', project: 'projects' }

export default async function Page({ params, searchParams }: { params: Promise<{ type: string; slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { type, slug } = await params
  const category = (await store.list('categories')).find((c) => c.slug === slug && c.type === type.toUpperCase())
  if (!category) notFound()
  const all = (await store.list('items')).filter((i) => i.categoryId === category.id && i.status !== 'DRAFT')
  const perPage = 12
  const pageCount = Math.max(1, Math.ceil(all.length / perPage))
  const page = Math.min(pageCount, Math.max(1, Number((await searchParams).page) || 1))
  const items = all.slice((page - 1) * perPage, page * perPage).map((i) => ({
    id: i.id, title: i.title, slug: i.slug, image: i.coverImage, description: i.summary, href: `/${PATHS[type] || type}/${slug}/${i.slug}`,
  }))
  return (
    <Shell {...await getChrome()}>
      <CategoryView layout={await getTemplate(`${type}_archive_builder_layout`)} type={type.toUpperCase()} category={category as any}
        items={items} page={page} pageCount={pageCount} total={all.length} perPage={perPage} columns={3} pageHrefBase={`/category/${type}/${slug}?`} />
    </Shell>
  )
}
