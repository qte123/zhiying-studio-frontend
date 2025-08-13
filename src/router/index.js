import { createRouter, createWebHistory } from 'vue-router'
import LandingPage   from '@/views/LandingPage.vue'    // 展示页
import DashboardView from '@/views/DashboardView.vue'  // 登录后首页
import LoginView     from '@/views/LoginView.vue'
import RegisterView  from '@/views/RegisterView.vue'
// import ChatAssistant from '@/views/ChatBox.vue'
// import VideoGenerate from '@/views/InputBox.vue'
// import History       from '@/views/HistorySidebar.vue'

const routes = [
  // 公开展示页
  { path: '/',        name: 'Landing',   component: LandingPage },
  { path: '/login',   name: 'Login',     component: LoginView },
  { path: '/register',name: 'Register',  component: RegisterView },
  // 登录后页面
  { path: '/dashboard', name: 'Dashboard', component: DashboardView },
//   { path: '/chat',      name: 'Chat',      component: ChatAssistant },
//   { path: '/generate',  name: 'Generate',  component: VideoGenerate },
//   { path: '/history',   name: 'History',   component: History }
]

export default createRouter({
  history: createWebHistory(),
  routes
})