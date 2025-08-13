<template>
  <!-- 视频容器 -->
  <div class="video-container">
  
    <!-- 视频播放器部分
    v-if 指令判断视频URL是否存在
    controls 属性显示视频控件
    class 属性设置视频播放器样式
    ref 属性设置视频播放器引用
     -->
    <video
      v-if="videoUrl"
      controls
      class="video-player"
      ref="videoPlayer"
    >
      <source :src="videoUrl" type="video/mp4" /> <!-- 视频源 -->
      您的浏览器不支持视频标签。 <!-- 浏览器不支持视频的提示信息 -->
    </video>
    
    <!-- 状态判断 -->
    <div v-else class="waiting-message"> <!-- 如果视频URL不存在 -->
    
      <!-- 加载中状态 -->
      <div v-if="loading" class="loading-wrapper">
        <div class="loading-spinner"></div> <!-- 加载动画 -->
        <div class="loading-text">视频生成中，请耐心等待</div> <!-- 加载文字提示 -->
      </div>
      
      <!-- 等待输入状态 -->
      <div v-else>
        <div class="video-generation-info">请开始您的视频生成之旅吧！</div> <!-- 提示输入文字以生成视频 -->
      </div>
      
    </div>
    
  </div>
</template>

<script>
export default {
  name: "VideoPlayer", // 组件名称
  props: {
    videoUrl: { // 视频URL属性
      type: String, // 类型为字符串
      required: true, // 必填项
    },
    loading: { // 加载状态属性
      type: Boolean, // 类型为布尔值
      default: false, // 默认值为false
    },
  },
  data() {
    return {
      placeholderSize: null, // 占位符大小
    };
  },
};
</script>

<style scoped>
/* 视频播放器组件的样式 */
.waiting-message {
  display: flex; /* 使用弹性布局 */
  flex-direction: column; /* 垂直排列 */
  justify-content: center; /* 垂直居中对齐 */
  align-items: center; /* 水平居中对齐 */
  height: 28.0628rem; /* 设置高度 */
  color: black; /* 文字颜色 */
  font-size: large; /* 字体大小 */
  font-weight: bold; /* 字体加粗 */
}

.video-container {
  position: relative; /* 设置相对定位 */
  max-width: 100%; /* 最大宽度为100% */
  border-radius: 4px; /* 设置圆角 */
}

.video-player {
  width: 100%; /* 宽度100% */
  height: auto; /* 高度自适应 */
}

.loading-wrapper {
  display: flex; /* 使用弹性布局 */
  flex-direction: column; /* 垂直排列 */
  align-items: center; /* 水平居中对齐 */
}

.loading-spinner {
  border: 4px solid #f3f3f3; /* 设置边框 */
  border-top: 4px solid #3498db; /* 设置顶部边框 */
  border-radius: 50%; /* 设置圆角 */
  width: 24px; /* 宽度 */
  height: 24px; /* 高度 */
  animation: spin 1s linear infinite; /* 旋转动画 */
}

.video-generation-info{
  font-family: 'Microsoft YaHei', sans-serif; /* 设置字体为微软雅黑 */
  font-size: 24px; /* 设置字体大小 */
  font-weight: bold; /* 设置加粗 */
  color: transparent; /* 设置文字颜色为透明 */
  background-image: linear-gradient(to right, #00CED1, #4682B4); /* 设置背景为蓝绿色渐变 */
  -webkit-background-clip: text; /* 在 WebKit 浏览器中支持文本渐变 */
  background-clip: text; /* 在非 WebKit 浏览器中支持文本渐变 */
  -webkit-text-fill-color: transparent; /* 设置文字颜色为透明 */
  margin-right: 40px; /* 移除右边距 */
  justify-self: flex-end; /* 将自身向右对齐 */
}
.loading-text {
  margin-top: 10px; /* 设置顶部外边距 */
  font-family: "Microsoft YaHei", sans-serif; /* 设置字体为微软雅黑 */
  font-size: 18px; /* 设置字体大小 */
  color: transparent; /* 设置文字颜色为透明 */
  background-image: linear-gradient(
    to right,
    #00ced1,
    #4682b4
  ); /* 设置背景为蓝绿色渐变 */
  -webkit-background-clip: text; /* 在 WebKit 浏览器中支持文本渐变 */
  background-clip: text; /* 在非 WebKit 浏览器中支持文本渐变 */
  -webkit-text-fill-color: transparent; /* 设置文字颜色为透明 */
  justify-self: flex-end; /* 将自身向右对齐 */
}

@keyframes spin {
  0% { transform: rotate(0deg); } /* 起始位置 */
  100% { transform: rotate(360deg); } /* 结束位置 */
}
</style>
