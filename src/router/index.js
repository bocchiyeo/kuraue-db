import { defineRouter } from '#q-app'
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from 'vue-router'
import routes from './routes'
import { waitForPageSwap } from './page-transition'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = import.meta.env.SSR
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: async (to, from, savedPosition) => {
      const samePage = to.path === from.path || !from.matched.length

      // Let the outgoing page finish its leave animation before scrolling,
      // so it doesn't jump to the top mid-fade.
      if (!samePage) {
        await waitForPageSwap()
      }

      if (savedPosition) {
        return savedPosition
      }

      if (from.matched.length && to.path === from.path && to.hash === from.hash) {
        return false
      }

      if (to.hash) {
        return {
          el: to.hash,
          behavior: samePage ? 'smooth' : 'auto',
        }
      }

      return { left: 0, top: 0 }
    },
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  return Router
})
