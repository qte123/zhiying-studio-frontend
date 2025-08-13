<template>
  <n-config-provider>
    <n-message-provider>
      <!-- 去掉 height:100vh，让布局随内容展开 -->
      <n-layout>
        <!-- 普通文档流里的 Header，不再固定 -->
        <AppHeader />

        <!-- 主体内容不再需要留出 Header 空间，也不要 overflow -->
        <n-layout-content class="main-content">
          <router-view />
        </n-layout-content>
      </n-layout>
    </n-message-provider>
  </n-config-provider>
</template>

<script>
import AppHeader from '@/components/AppHeader.vue'
import { NConfigProvider, NMessageProvider, NLayout, NLayoutContent } from 'naive-ui'

export default {
  name: 'App',
  components: { AppHeader, NConfigProvider, NMessageProvider, NLayout, NLayoutContent }
}
</script>

<style scoped>
/* 普通流态 Header */
.app-header {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  background: #000;
  /* 取消固定定位，回归文档流 */
  /* position: fixed; */
}

/* 内容区自然展开，不要限制高度或添加滚动 */
.main-content {
  padding: 24px;
  background: #1f1f1f;
  /* 不要再有 margin-top、height 或 overflow */
}
</style>