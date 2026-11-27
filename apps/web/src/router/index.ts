import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import DashboardView from '../views/DashboardView.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'dashboard',
    component: DashboardView,
  },
  {
    path: '/catalog',
    name: 'catalog',
    component: () => import('../views/CatalogView.vue'),
  },
  {
    path: '/learn/:lessonId',
    name: 'learn',
    component: () => import('../views/LearnView.vue'),
    props: true,
  },
  {
    path: '/quiz/:lessonId',
    name: 'quiz',
    component: () => import('../views/QuizView.vue'),
    props: true,
  },
  {
    path: '/review',
    name: 'review',
    component: () => import('../views/ReviewView.vue'),
  },
  {
    path: '/global-test',
    name: 'global-test',
    component: () => import('../views/GlobalTestView.vue'),
  },
  {
    path: '/flash-cards',
    name: 'flash-cards',
    component: () => import('../views/FlashCardView.vue'),
  },
  {
    path: '/flash-memory',
    name: 'flash-memory',
    component: () => import('../views/FlashMemoryView.vue'),
  },
  {
    path: '/number-encoder',
    name: 'number-encoder',
    redirect: to => {
      return { path: '/', query: { ...to.query, tab: 'encoder' } };
    }
  },
  {
    path: '/offline',
    name: 'offline',
    component: () => import('../views/OfflineView.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/SettingsView.vue'),
  },
  {
    path: '/palace',
    name: 'palace',
    component: () => import('../views/PalaceView.vue'),
  },
  {
    path: '/science',
    name: 'science',
    component: () => import('../views/ScienceView.vue'),
  },
  {
    path: '/flags',
    name: 'flags',
    component: () => import('../views/FlagsView.vue'),
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('../views/AboutView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: '404',
    component: () => import('../views/NotFoundView.vue'),
  }
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL || '/'),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  }
});
