import { notFound } from 'next/navigation'
import { getChrome, getTemplate } from '../../../../../../lib/content'
import { store } from '../../../../../../lib/store'
import { Shell } from '../../../Shell'
import { ItemView } from './ItemView'

export const dynamic = 'force-dynamic'
const TYPES: Record<string, string> = { blogs: 'BLOG', news: 'NEWS', projects: 'PROJECT' }

export default async function Page({ params }: { params: Promise<{ type: string; category: string; slug: string }> }) {
  const p = await params
  const type = TYPES[p.type]
  const category = (await store.list('categories')).find((c) => c.slug === p.category && c.type === type)
  const items = (await store.list('items')).filter((i) => i.type === type && i.categoryId === category?.id && i.status !== 'DRAFT')
  const item = items.find((i) => i.slug === p.slug)
  if (!category || !item) notFound()
  const related = items.filter((i) => i.id !== item.id).slice(0, 4).map((i) => ({
    id: i.id, title: i.title, slug: i.slug, image: i.coverImage, description: i.summary, href: `/${p.type}/${p.category}/${i.slug}`,
  }))
  return (
    <Shell {...await getChrome()}>
      <ItemView layout={await getTemplate(`${type.toLowerCase()}_detail_builder_layout`)} type={type}
        category={{ name: category.name, slug: category.slug }} item={{ ...item, content: item.content || '' } as any} related={related} baseHref={`/${p.type}/${p.category}`} />
    </Shell>
  )
}
