import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import DashboardSiswaView from '../views/DashboardSiswaView.vue';
import DashboardAdminView from '../views/DashboardAdminView.vue';

const routes = [
  { path: '/', component: HomeView },
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  { path: '/dashboard-siswa', component: DashboardSiswaView },
  { path: '/dashboard-admin', component: DashboardAdminView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;