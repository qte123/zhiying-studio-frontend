<template>
  <n-layout class="landing-page">
    <n-layout-content class="landing-content">
      <n-card class="landing-card" bordered>
        <img src="@/assets/logo.png" class="landing-logo" alt="Logo" />

        <!-- 主标题 -->
        <h2 class="landing-title">智影平台</h2>

        <!-- 强调智能驱动的副标题 -->
        <p class="landing-subtitle">AI 智能驱动，一键生成教学视频</p>

        <!-- 按钮 -->
        <n-button
          class="landing-button"
          type="primary"
          size="large"
          @click="goLogin"
        >
          登录体验
        </n-button>
      </n-card>
    </n-layout-content>
  </n-layout>
</template>

<script>
import { NLayoutContent, NCard, NButton } from 'naive-ui'
import { useRouter } from 'vue-router'

export default {
  name: 'LandingPage',
  components: {
    NLayoutContent,
    NCard,
    NButton
  },
  setup() {
    const router = useRouter()
    const goLogin = () => {
      router.push('/login')
    }
    return { goLogin }
  }
}
</script>

<style scoped>
/* 避开顶部 Header，剩余区域居中 */
.landing-content {
  height: calc(95vh - 64px);     /* 扣除 Header */
  display: flex;
  justify-content: center;
  align-items: center;
  background: #2b2b2b;            /* 与登录界面底色一致 */
}

.landing-card {
  width: 500px;
  padding: 32px;
  border-radius: 16px;
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  text-align: center;
  color: #fff;
  margin-top: 200px;
}

.landing-logo {
  width: 80px;
  margin-bottom: 16px;
}

.landing-title {
  margin: 0 0 8px;
  font-size: 24px;
  color: #4fc08d;
}

.landing-subtitle {
  margin: 0 0 24px;
  font-size: 14px;
  color: #ccc;
}

.landing-button {
  width: 100%;
  background: linear-gradient(90deg, #4fc08d, #43a768);
  border-radius: 8px;
  color: #fff;
  transition: filter 0.2s;
}
.landing-button:hover {
  filter: brightness(1.1);
}
</style>