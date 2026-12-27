import { listAdminPosts } from '@/lib/admin-posts'
import PostList from '@/components/admin/PostList'

export const metadata = {
  title: 'Admin Dashboard - Won Eui Hong',
  robots: 'noindex, nofollow',
}

export default function AdminDashboardPage() {
  const posts = listAdminPosts()

  return <PostList posts={posts} />
}
