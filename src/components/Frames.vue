<template>
  <!-- 加载中提示 -->
  <div v-if="isLoading" class="loading-text">动画帧列表正在加载中...</div>

  <!-- 动画帧列表 -->
  <div v-else-if="imageList.length > 0 && !isLoading" class="image-list">
    <div style="font-size: 18px; color: white; pointer-events: none">
      动画帧列表
    </div>
    <button class="arrow left-arrow" @click="prevImage">‹</button>
    <div class="image-slider">
      <ul class="image-container" :style="{ transform: `translateX(-${currentIndex * 100}%)` }">
        <li v-for="(image, index) in imageList" :key="index" class="image-item" @click.stop="openImageModal(image.url)">
          <div class="image-background" :style="{ backgroundImage: 'url(' + image.url + ')' }">
            <div class="image-title">第{{ index + 1 }}个动画帧</div>
          </div>
        </li>
      </ul>
    </div>
    <button class="arrow right-arrow" @click="nextImage">›</button>
  </div>

  <!-- 错误信息提示 -->
  <div v-else-if="error" class="error-text">
    加载动画帧列表失败，请稍后重试。
  </div>

  <!-- 图片预览弹窗 -->
  <div v-if="showImageModal" class="image-modal-overlay" @click.self="closeImageModal">
    <div class="image-modal-box">
      <img :src="modalImageUrl" alt="帧图预览" />
      <button class="modal-close" @click="closeImageModal">×</button>
    </div>
  </div>
</template>

<script>
import { getFrames } from "@/api/video.api"; // 导入axios
const MANIM_BACK_URL = process.env.VUE_APP_MANIM_BACK_URL; // 获取后端地址

export default {
  name: "Frames",
  props: {
    videoId: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      currentIndex: 0,
      imageList: [], // 存储帧图像数据
      isLoading: false, // 是否处于加载状态
      error: false, // 请求是否失败的标志
      showImageModal: false,
      modalImageUrl: ''
    };
  },
  mounted() {
    this.fetchFrames(); // 组件挂载时发起请求
  },
  watch: {
    // 监听 videoId 的变化，当 videoId 改变时重新获取帧数据
    videoId(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.fetchFrames(); // 调用方法重新获取帧
      }
    },
  },
  methods: {
    openImageModal(url) {
      this.modalImageUrl = url;
      this.showImageModal = true;
    },
    closeImageModal() {
      this.showImageModal = false;
      this.modalImageUrl = '';
    },
    // 发起请求获取帧数据
    fetchFrames() {
      this.isLoading = true; // 开始请求时显示加载状态
      this.error = false; // 重置错误状态
      this.imageList = []; // 清空 imageList，避免旧数据残留
      getFrames({ id: this.videoId })
        .then((response) => {
          const framesData = JSON.parse(response.data.frames_json); // 解析 frames_json 字段

          // 提取图片路径并存储到 imageList 中
          this.imageList = framesData.map((frame) => ({
            info: frame.info, // 如果你需要显示图片信息，可以使用这个字段
            url: MANIM_BACK_URL + `${frame.image_info.image_path}`, // 拼接完整的图片URL
            section: frame.section_info.section_content, // 如果你需要显示 section 信息，可以使用这个字段
          }));
          this.currentIndex = 0; // 重置索引

          this.$emit("updateImageList", this.imageList); // 发送 imageList 到父组件
        })
        .catch((error) => {
          console.error("获取帧数据失败: ", error);
          this.imageList = []; // 清空 imageList
          this.error = true; // 设置错误标志
        })
        .finally(() => {
          this.isLoading = false; // 请求完成后隐藏加载状态
        });
    },
    prevImage() {
      if (this.currentIndex > 0) this.currentIndex--;
    },
    nextImage() {
      if (this.currentIndex < this.imageList.length - 1) this.currentIndex++;
    },
    navigateToUrl(imageUrl) {
      //是新窗口打开图片
      window.open(imageUrl);
    },
  },
};
</script>

<style scoped>
/* 与之前保持一致的样式 */
.image-list {
  margin-top: 5px;
  text-align: center;
  position: relative;
  cursor: pointer;
}

.image-slider {
  max-width: 100%;
  overflow: hidden;
}

.image-container {
  display: flex;
  transition: transform 0.5s ease-in-out;
  padding: 0;
  margin: 0;
}

.image-item {
  flex: 0 0 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.image-background {
  width: 80%;
  height: 80%;
  background-size: cover;
  background-position: center;
  border-radius: 10px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.image-title {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  width: 100%;
  text-align: center;
  padding: 3px 0;
  font-size: 16px;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
}

.arrow {
  background: none;
  border: none;
  color: white;
  font-size: 36px;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  padding: 5px;
  z-index: 1;
  user-select: none;
}

.left-arrow {
  left: 0px;
}

.right-arrow {
  right: 0px;
}

.arrow:hover {
  color: #00ced1;
}

.loading-text,
.error-text {
  color: white;
  font-size: 18px;
  text-align: center;
  padding: 20px;
  margin-top: 87px;
  margin-bottom: 87px;
}
.image-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  z-index: 2000;
  /* 不需要 flex 布局了 */
}

.image-modal-box {
  position: absolute;
  top: 50%;
  left: -100%;
  transform: translate(-50%, -50%);
  
  /* 删掉任何 width/height/max-xxx，让它根据内容自适应 */
  width: auto;
  height: auto;
  
  padding: 8px;          
  background-color: #333;
  border: 2px solid #555;
  border-radius: 8px;
  box-sizing: border-box;
  
  /* 让它包住图片 */
  display: inline-block;
}

.image-modal-box img {
  display: block;
  max-width: 90vw;     /* 不超出视口宽度 */
  max-height: 80vh;    /* 不超出视口高度 */
  width: auto;         /* 保持等比 */
  height: auto;
  object-fit: contain;
  background-color: #333;
}

.modal-close {
  position: absolute;
  top: 0px;
  right: 0px;
  width: 32px; height: 32px;
  line-height: 32px; text-align: center;
  cursor: pointer;
  background: #fff; border:none; border-radius:50%;
  font-size: 18px;
}
.modal-close:hover {
  background: #eee;
}
</style>