const routes = [
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('../pages/IndexPage.vue') },
      { path: 'mountains', component: () => import('../pages/MountainsPage.vue') },
      { path: 'mountains/:slug', component: () => import('../pages/MountainPage.vue') },
      { path: 'characters', component: () => import('../pages/CharactersPage.vue') },
      { path: 'characters/:slug', component: () => import('../pages/CharacterPage.vue') },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('../pages/ErrorNotFound.vue'),
  },
]

export default routes
