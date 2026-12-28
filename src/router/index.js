import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { day } from '../stores/day.js'
import { typeById } from '../game/data.js'
import { book } from '../stores/book.js'

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
  routes: [
    { path: '/', component: HomeView, meta: { nav: true } },
    { path: '/type/:id', component: () => import('../views/TypeView.vue'), props: true },
    { path: '/start', component: () => import('../views/StartView.vue'), meta: { needsDay: true } },
    { path: '/play', component: () => import('../views/PlayView.vue'), meta: { needsDay: true, bare: true } },
    { path: '/ending', component: () => import('../views/EndingView.vue'), meta: { needsDay: true } },
    { path: '/guide', component: () => import('../views/GuideView.vue') },
    { path: '/me', component: () => import('../views/SetupView.vue') },
    { path: '/me/type', component: () => import('../views/MyTypeView.vue') },
    { path: '/book', component: () => import('../views/BookView.vue'), meta: { nav: true } },
    { path: '/book/:id', component: () => import('../views/CollectionView.vue'), props: true },
    { path: '/info', component: () => import('../views/InfoView.vue'), meta: { nav: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

// 하루는 메모리에만 있다. 새로 고쳐서 하루가 없으면 홈으로 보낸다.
router.beforeEach(to => {
  // 처음 실행하면 사용법을 먼저 보여 주고, 이어서 내 성별과 내 유형을 받는다.
  if (to.path === '/guide') return true
  if (!book.seenIntro) return '/guide'
  if (!book.setupDone && to.path !== '/me') return '/me'
  // 내 유형 설명은 내 유형을 정했을 때만 볼 수 있다.
  if (to.path === '/me/type' && !book.myType) return '/'
  if (to.meta.needsDay && !day.active) return '/'
  if (to.path === '/ending' && !day.ended) return '/play'
  if (to.path === '/play' && day.ended) return '/ending'
  if (to.params.id && !typeById(to.params.id)) return '/'
  return true
})

export default router
