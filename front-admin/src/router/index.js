import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/LoginPage.vue')
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/pages/DashboardPage.vue')
      },
      {
        path: 'audit',
        name: 'VideoAudit',
        component: () => import('@/pages/VideoAuditPage.vue')
      },
      {
        path: 'category',
        name: 'CategoryManage',
        component: () => import('@/pages/CategoryManagePage.vue')
      },
      {
        path: 'catalog',
        name: 'VideoCatalog',
        component: () => import('@/pages/VideoCatalogPage.vue')
      },
      {
        path: 'comment',
        name: 'CommentManage',
        component: () => import('@/pages/CommentManagePage.vue')
      },
      {
        path: 'user',
        name: 'UserManage',
        component: () => import('@/pages/UserManagePage.vue')
      },
      {
        path: 'admin',
        name: 'AdminManage',
        component: () => import('@/pages/AdminManagePage.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
