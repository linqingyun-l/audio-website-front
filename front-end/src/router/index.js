import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/pages/HomePage.vue')
      },
      {
        path: 'audio/:id',
        name: 'AudioDetail',
        component: () => import('@/pages/AudioDetailPage.vue')
      },
      {
        path: 'user/profile',
        name: 'MyProfile',
        component: () => import('@/pages/UserProfilePage.vue')
      },
      {
        path: 'user/:id',
        name: 'UserProfile',
        component: () => import('@/pages/UserProfilePage.vue')
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('@/pages/SearchPage.vue')
      },
      {
        path: 'live',
        name: 'LiveHome',
        component: () => import('@/pages/LiveHomePage.vue')
      },
      {
        path: 'live/:id',
        name: 'LiveDetail',
        component: () => import('@/pages/LiveDetailPage.vue')
      }
    ]
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/LoginPage.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/RegisterPage.vue')
  },
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/pages/UploadPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router