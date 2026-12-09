import type { Access, FieldAccess } from 'payload'

type RoleUser = { role?: 'admin' | 'editor' } | null | undefined

export const isAdmin: Access = ({ req: { user } }) => (user as RoleUser)?.role === 'admin'
export const isAdminOrEditor: Access = ({ req: { user } }) =>
  ['admin', 'editor'].includes((user as RoleUser)?.role ?? '')
export const isAdminField: FieldAccess = ({ req: { user } }) => (user as RoleUser)?.role === 'admin'
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

/** Публично читается только опубликованное (_status=published); сотрудники видят всё. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

/** Публично читаются только отзывы со status=published. */
export const reviewsPublicRead: Access = ({ req: { user } }) => {
  if (user) return true
  return { status: { equals: 'published' } }
}
