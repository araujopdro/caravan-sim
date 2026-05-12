import { createRouter, createWebHistory } from 'vue-router'
import { usePlayerStore } from '@/stores/player'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/ship',
    name: 'ship',
    component: () => import('@/views/ShipView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/vote/:id',
    name: 'vote',
    component: () => import('@/views/VoteView.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    const player = usePlayerStore()
    await player.init()
    if (!player.session) return { name: 'home' }
  }
})

export default router
