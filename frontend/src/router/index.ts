import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/projects',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginPage.vue'),
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterPage.vue'),
  },
  {
    path: '/projects',
    name: 'Projects',
    component: () => import('@/views/ProjectsPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/editor/:projectId',
    name: 'Editor',
    component: () => import('@/views/EditorPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/preview/:pageId',
    name: 'Preview',
    component: () => import('@/views/PreviewPage.vue'),
  },
  {
    path: '/runtime/:pageId',
    name: 'Runtime',
    component: () => import('@/views/RuntimePage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('token')
    if (!token) {
      next('/login')
      return
    }
  }
  next()
})

export default router
