<!-- src/views/DashboardView.vue -->
<template>
  <n-layout-content class="dashboard-page">
    <h2>欢迎，{{ userName }}</h2>
    <p>这是您的个人仪表盘，可以在这里看到您生成的视频统计、最新动态等。</p>
    <!-- … 后续再补充模块卡片 … -->
  </n-layout-content>
</template>

<script>
export default {
  name: 'DashboardView',
  data() {
    return {
      userName: localStorage.getItem('userName') || '用户'
    }
  }
}
</script>

<style scoped>
.dashboard-page {
  padding: 24px;
  color: #fff;
}
</style>