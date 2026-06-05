import { createRouter, createWebHistory } from 'vue-router'
import boardRoutes from './boardRoutes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/boards',
    },
    ...boardRoutes,
  ],
})

export default router
