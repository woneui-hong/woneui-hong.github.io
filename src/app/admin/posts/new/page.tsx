import PostEditor from '@/components/admin/PostEditor'

export const metadata = {
  title: 'New Post - Admin',
  robots: 'noindex, nofollow',
}

export default function NewPostPage() {
  return <PostEditor mode="create" />
}
