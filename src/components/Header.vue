<template>
  <!-- 头部组件容器 -->
  <div class="header">
  
    <!-- 左上角的 Logo -->
    <img :src="src" alt="Logo" class="header-logo">
  
    <!-- 艺术字 -->
    <div class="artistic-text">神思EduVideo数学教育AI视频生成系统</div>
  
  </div>
</template>
  
<script>
export default {
  // 组件名称和逻辑
  name: "Header",
  data() {
    return {
      src: require("../../public/images/Logo-large.png"),
    };
  },
};
</script>
<style scoped>
/* 设置头部组件的样式 */
.header {
  display: flex; /* 使用弹性布局 */
  justify-content: space-between; /* 左右对齐 */
  align-items: center; /* 垂直居中对齐 */
  padding: 16px; /* 设置内边距 */
}

/* 设置左上角 Logo 的样式 */
.header-logo {
  width: 150px; /* 设置 Logo 宽度 */
  height: 60px; /* 设置 Logo 高度 */
}

/* 设置艺术字的样式 */
.artistic-text {
  font-family: 'Microsoft YaHei', sans-serif; /* 设置字体为微软雅黑 */
  font-size: 24px; /* 设置字体大小 */
  font-weight: bold; /* 设置加粗 */
  color: transparent; /* 设置文字颜色为透明 */
  background-image: linear-gradient(to right, #00CED1, #4682B4); /* 设置背景为蓝绿色渐变 */
  -webkit-background-clip: text; /* 在 WebKit 浏览器中支持文本渐变 */
  background-clip: text; /* 在非 WebKit 浏览器中支持文本渐变 */
  -webkit-text-fill-color: transparent; /* 设置文字颜色为透明 */
  margin-right: 20px; /* 移除右边距 */
  justify-self: flex-end; /* 将自身向右对齐 */
}
</style>