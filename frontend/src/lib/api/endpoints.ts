/** Satu tempat untuk seluruh path API agar tidak tersebar di komponen. */
export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  categories: "/categories",
  opportunities: (id?: string) =>
    id ? `/opportunities/${id}` : "/opportunities",
  bookmarks: (id?: string) => (id ? `/bookmarks/${id}` : "/bookmarks"),
  tasks: (id?: string) => (id ? `/tasks/${id}` : "/tasks"),
  profile: "/profile",
  password: "/profile/password",
  interests: "/profile/interests",
  recommendations: "/recommendations",
  admin: {
    dashboard: "/admin/dashboard",
    opportunities: (id?: string) =>
      id ? `/admin/opportunities/${id}` : "/admin/opportunities",
    users: "/admin/users",
    user: (id: string) => `/admin/users/${id}`,
    userRole: (id: string) => `/admin/users/${id}/role`,
    userPassword: (id: string) => `/admin/users/${id}/password`,
    categories: (id?: string) =>
      id ? `/admin/categories/${id}` : "/admin/categories",
  },
} as const;
