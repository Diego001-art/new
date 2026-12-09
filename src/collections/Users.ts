import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isLoggedIn } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Пользователь', plural: 'Пользователи' },
  auth: true,
  admin: { useAsTitle: 'email', group: 'Система' },
  access: {
    create: isAdmin,
    read: isLoggedIn,
    update: ({ req: { user }, id }) => {
      if ((user as { role?: string } | null)?.role === 'admin') return true
      return Boolean(user && user.id === id)
    },
    delete: isAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: 'name', type: 'text', label: 'Имя' },
    {
      name: 'role',
      type: 'select',
      label: 'Роль',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Администратор', value: 'admin' },
        { label: 'Редактор', value: 'editor' },
      ],
      access: { create: isAdminField, update: isAdminField },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const pw = (data as { password?: string } | undefined)?.password
        if (pw && pw.length < 12) throw new Error('Пароль должен содержать не менее 12 символов')
        return data
      },
    ],
  },
}
