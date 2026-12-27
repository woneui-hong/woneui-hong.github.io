import { notFound } from 'next/navigation'
import { getAdminPost } from '@/lib/admin-posts'
import { getPublishedPostSlugs } from '@/lib/posts'
import PostEditor from '@/components/admin/PostEditor'

export const metadata = {
  title: 'Edit Post - Admin',
  robots: 'noindex, nofollow',
}

const EMPTY_ADMIN_PLACEHOLDER = '__placeholder__'

export async function generateStaticParams() {
  const slugs = await getPublishedPostSlugs()
  if (slugs.length === 0) {
    return [{ slug: [EMPTY_ADMIN_PLACEHOLDER] }]
  }
  return slugs.map((slug) => ({
    slug: slug.split('/'),
  }))
}

export default async function EditPostPage({
  params,
}: {
  params: { slug: string[] }
}) {
  const slug = params.slug.map(decodeURIComponent).join('/')

  if (slug === EMPTY_ADMIN_PLACEHOLDER) {
    notFound()
  }

  const post = getAdminPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <PostEditor
      mode="edit"
      initialSlug={post.slug}
      initialPostName={post.postName}
      initialMetadata={post.metadata}
      initialContentEn={post.contentEn}
      initialContentKo={post.contentKo}
    />
  )
}
