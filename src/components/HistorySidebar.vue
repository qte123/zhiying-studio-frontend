<template>
  <div class="history-sidebar" v-show="showHistory">
    <h2 class="artistic-text">视频历史记录<br />保存期限为三天</h2>
    <div class="history-display">
      <ul v-if="localHistory.length">
        <li v-for="record in localHistory" :key="record.uuid" class="history-item" @click="getHandleCourse(record)">
          <div class="media-container">
            <img v-if="record.media.type === 'image'" :src="record.media.url" :alt="record.content"
              class="history-media" />
            <video v-else-if="record.media.type === 'video'" :src="record.media.url" controls
              class="history-media"></video>
          </div>
          <!-- 文本和删除按钮的容器 -->
          <div class="text-delete-container" :title="`视频编号：${record.uuid} \n剩余过期时间：${record.time}`">
            <div class="content-container">
              {{ record.content }}
            </div>
            <!-- 详情按钮 -->
            <button class="info-button" @click.stop="openDetail(record)">
              详情
            </button>
            <!-- 下载按钮 -->
            <button class="info-button" @click.stop="downVideo(record)">
              下载
            </button>
            <!-- 删除按钮 -->
            <div @click="deleteHistoryItem(record.uuid)" class="delete-button">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-trash-2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19,6 L19,19 C19,20.1045695 18.1045695,21 17,21 L7,21 C5.8954305,21 5,20.1045695 5,19 L5,6">
                </path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
          </div>
        </li>
      </ul>
      <div v-else class="no-history">暂时没有历史记录</div>
    </div>

    <div v-if="showDetailModal" class="modal-overlay" @click.self="closeDetail">
      <div class="modal-box">
        <h3>视频详细信息</h3>
        <p><strong>视频编号:</strong> {{ detailRecord.uuid }}</p>
        <p><strong>描述:</strong> {{ detailRecord.description }}</p>
        <p><strong>视频质量:</strong> {{ getVideoQuality(detailRecord.quality) }}</p>
        <p><strong>用户消息:</strong> {{ detailRecord.content }}</p>
        <p><strong>剩余过期时间:</strong> {{ detailRecord.time }}</p>
        <button class="dialog-close" @click="closeDetail">关闭</button>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserMessage, getDescription, getCode, getVideoFileUrl } from "@/api/video.api"
const MANIM_BACK_URL = process.env.VUE_APP_MANIM_BACK_URL; //获取后端地址
export default {
  name: "HistorySidebar",
  props: {
    showHistory: Boolean,
    history: Array,
  },
  data() {
    return {
      localHistory: [], // 将 history prop 复制到本地变量
      showDetailModal: false,
      detailRecord: null,
    };
  },
  created() {
    // 在组件创建时，将本地存储中的历史记录加载到 localHistory 中
    if (this.showHistory) {
      const tmpHistory = this.getHistoryFromLocalStorage();
      this.getHistoryList(tmpHistory);
    }
  },
  watch: {
    // 监听 history 数组的变化
    history: {
      handler(newVal, oldVal) {
        // 将新的历史记录保存到本地存储
        this.getHistoryList(newVal);
      },
      deep: true, // 深度监听，如果数组中的对象发生变化也会触发
    },
  },
  methods: {
    openDetail(record) {
      this.detailRecord = record;
      this.showDetailModal = true;
    },
    async downVideo(record) {
  const videoUrl = record.media.url;
  if (!videoUrl) {
    alert("视频链接无效，无法下载。");
    return;
  }

  try {
    const response = await fetch(videoUrl, {
      mode: 'cors' // 如果是跨域资源，服务器需支持 CORS
    });

    if (!response.ok) {
      throw new Error('下载失败，状态码：' + response.status);
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `video_${record.uuid}.mp4`; // 设置文件名
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    alert("视频下载失败：" + err.message);
  }
},
    closeDetail() {
      this.showDetailModal = false;
      this.detailRecord = null;
    },
    // 从本地存储中获取历史记录
    getHistoryFromLocalStorage() {
      // 从本地存储中获取历史记录
      const historyString = localStorage.getItem("history");

      // 检查 historyString 是否为空或者为 "undefined" 或 "null"
      if (
        !historyString ||
        historyString === "[]" ||
        historyString === "undefined" ||
        historyString === "null"
      ) {
        return []; // 如果为空或者为 "undefined" 或 "null"，返回一个空数组
      } else {
        const history = JSON.parse(historyString); // 将 JSON 字符串解析为对象
        return history || []; // 返回解析后的对象
      }
    },
    //更新记录保存到本地存储 localHistory->history
    saveHistory(localHistory) {
      const history = [];
      for (let i = 0; i < localHistory.length; i++) {
        const record = localHistory[i];
        const uuid = record.uuid;
        const id = record.id;
        const description = record.description;
        const code = record.code;
        const quality = record.quality;
        const expiry = record.expiry;
        history.push({
          uuid: uuid,
          id: id,
          description: description,
          code: code,
          quality: quality,
          expiry: expiry,
        });
      }
      localStorage.setItem("history", JSON.stringify(history));
    },
    // 获取指定历史记录项的剩余保存时间
    getRemainingTime(item) {
      const now = new Date().getTime();
      if (item.expiry && item.expiry > now) {
        return item.expiry - now;
      } else {
        return 0; // 如果已经过期，返回0
      }
    },
    // 将剩余时间转换为中文格式
    formatRemainingTime(milliseconds) {
      const hours = Math.floor(milliseconds / (1000 * 60 * 60));
      const minutes = Math.floor(
        (milliseconds % (1000 * 60 * 60)) / (1000 * 60)
      );

      return `${hours} 小时 ${String(minutes).padStart(2, "0")} 分钟`;
    },

    // 获取历史记录列表 history->localHistory
    getHistoryList(history) {
      const localHistory = [];
      for (let i = 0; i < history.length; i++) {
        const record = history[i];
        const remainingTime = this.getRemainingTime(record);
        const time = this.formatRemainingTime(remainingTime);
        const uuid = record.uuid;
        const id = record.id;
        const description = record.description;
        const code = record.code;
        const content = "";
        const quality = record.quality;
        const expiry = record.expiry;
        const media = {
          type: "video",
          url: "",
        };
        localHistory.push({
          uuid: uuid,
          id: id,
          description: description,
          code: code,
          content: content,
          media: media,
          time: time,
          quality: quality,
          expiry: expiry,
        });
      }
      localHistory.forEach((item) => {
        const uuid = item.uuid;
        if (uuid) {
          this.getMessageData(uuid, localHistory);
          this.getVideoUrl(uuid, localHistory);
          this.getUserDescription(uuid, localHistory);
          this.getUserCode(uuid, localHistory);
        }
      });

      //剔除id为空的记录
      this.localHistory = localHistory.filter((item) => item.id);
    },
    //获取用户输入的信息
    getMessageData(uuid, localHistory) {
      //获取uuid对应的id
      const id = localHistory.find((item) => item.uuid === uuid).id;
      const requestData = {
        id: id,
      };
      getUserMessage(requestData)
        .then((response) => {
          const message = response.data.message;
          //更新localHistory对应uuid的content 使用findIndex
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].content = message;
        })
        .catch((error) => {
          console.error("视频获取失败:", error);
          const message = "视频获取失败";
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].content = message;

          //如果服务器连接失败
          //质量配置 设为 视频质量获取失败
          this.localHistory[index].quality = "视频质量获取失败";

        });
    },
    // 获取视频数据
    getVideoUrl(uuid, localHistory) {
      //获取uuid对应的id
      const id = localHistory.find((item) => item.uuid === uuid).id;
      const requestData = {
        id: id,
      };

      getVideoFileUrl(requestData)
        .then((response) => {
          const videoUrl = response.data.video_url;
          //更新localHistory对应uuid的media.url 使用findIndex
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].media.url = MANIM_BACK_URL + videoUrl;
        })
        .catch((error) => {
          console.error("视频URL获取失败:", error);
          const videoUrl = "";
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].media.url = videoUrl;
        });
    },
    //获取用户描述
    getUserDescription(uuid, localHistory) {
      //获取uuid对应的id
      const id = localHistory.find((item) => item.uuid === uuid).id;
      const requestData = {
        id: id,
      };
      getDescription(requestData)
        .then((response) => {
          const description = response.data.description;
          //更新localHistory对应uuid的description 使用findIndex
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].description = description;
        })
        .catch((error) => {
          console.error("用户描述获取失败:", error);
          const description = "用户描述获取失败";
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].description = description;
        });
    },
    // 获取用户代码
    getUserCode(uuid, localHistory) {
      //获取uuid对应的id
      const id = localHistory.find((item) => item.uuid === uuid).id;
      const requestData = {
        id: id,
      };
      getCode(requestData)
        .then((response) => {
          const code = response.data.code;
          //更新localHistory对应uuid的code 使用findIndex
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].code = code;
        })
        .catch((error) => {
          console.error("用户代码获取失败:", error);
          const code = "";
          const index = this.localHistory.findIndex(
            (item) => item.uuid === uuid
          );
          this.localHistory[index].code = code;
        });
    },
    getVideoQuality(quality){
      if (quality === "high"){
        return "高";
      }
      else if (quality === "medium"){
        return "中";
      }
      else if (quality === "low"){
        return "低";
      }
      else{
        return "视频质量获取失败";
      }
    },
    // 删除历史记录项
    deleteHistoryItem(uuid) {
      // 确保只删除与传入 uuid 匹配的历史记录项
      const index = this.localHistory.findIndex(item => item.uuid === uuid);
      if (index === -1) {
        return;
      }
      // 删除指定的历史记录项
      this.localHistory.splice(index, 1);

      // 更新本地存储
      this.saveHistory(this.localHistory);
    }, //获取点击的course
    getHandleCourse(record) {
      //将点击的course传递给父组件
      this.$emit("getHandleCourse", record);
    },
  },
};
</script>

<style scoped>
.history-sidebar {
  width: 400px;
  /* 设置侧边栏宽度 */
  margin: auto;
  /* 设置居中 */
  padding: 1%;
  /* 设置内边距 */
  background-color: #202020;
  /* 将背景颜色改为灰色 */
  border-radius: 15px;
  /* 设置圆角 */
  transition: transform 0.3s ease-in-out;
  transform: translateX(-100%);
  /* 默认隐藏 */
  position: absolute;
  /* 绝对定位 */
  left: 0;
  /* 右对齐 */
  top: 0;
  /* 顶部对齐 */
  bottom: 0;
  /* 底部对齐 */
  z-index: 100;
  /* 确保在内容之上 */
  height: 98.5%;
  /* 与主体高度保持一致 */
  border: 2px solid black;
  /* 添加黑色边框 */
}

/* 当 showHistory 为 true 时，显示侧边栏 */
.history-sidebar[showHistory] {
  transform: translateX(0);
}



/* 新增文本和删除按钮的容器样式 */
.text-delete-container {
  display: flex;
  /* 使用 Flexbox 布局 */
  justify-content: space-between;
  /* 内容和按钮之间留出空间 */
  align-items: center;
  /* 垂直居中对齐项目 */
}

/* 新增加的历史记录显示框样式 */
.history-display {
  margin-top: 10px;
  /* 与标题有一定距离 */
  background-color: #1a1a1a;
  /* 显示框的背景颜色 */
  border-radius: 8px;
  /* 显示框的圆角 */
  padding: 10px;
  /* 显示框内边距 */
  height: calc(93% - 60px);
  /* 显示框的高度，减去标题和内边距的高度 */
  overflow-y: auto;
  /* 如果内容超出高度，显示滚动条 */
}

.history-item {
  background-color: #2c2c2c;
  /* 卡片背景颜色 */
  border-radius: 8px;
  /* 卡片边框圆角 */
  margin-bottom: 10px;
  /* 卡片之间的间距 */
  overflow: hidden;
  /* 确保边框圆角修剪内容 */
}

.media-container {
  position: relative;
  /* 用于定位媒体元素 */
  overflow: hidden;
  /* 确保内容被容器修剪 */
}

.history-media {
  width: 100%;
  /* 确保媒体占满容器的全部宽度 */
  display: block;
  /* 去除图片下方的空间 */
}

.content-container {
  padding: 10px;
  color: #ffffff;
  white-space: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-grow: 1;
}

/* 没有历史记录时的提示信息样式 */
.no-history {
  color: #808080;
  /* 提示信息的文字颜色 */
  text-align: center;
  /* 文字居中对齐 */
  margin-top: 20px;
  /* 与标题的距离 */
}

ul {
  display: block;
  /* 这通常不需要改动，因为 <ul> 默认就是块级元素 */
  list-style-type: none;
  /* 这将移除前面的圆点 */
  margin-block-start: 0;
  /* 设置上边距为0 */
  margin-block-end: 0;
  /* 设置下边距为0 */
  margin-inline-start: 0;
  /* 设置左边距为0，对于从左到右的阅读顺序，相当于margin-left */
  margin-inline-end: 0;
  /* 设置右边距为0，对于从左到右的阅读顺序，相当于margin-right */
  padding-inline-start: 0;
  /* 设置内边距为0，对于从左到右的阅读顺序，相当于padding-left */
}

li {
  cursor: pointer;
  /* 设置鼠标悬停时的光标为手型 */
}

.delete-button {
  padding: 5px;
  /* 稍微减少填充，因为 SVG 不需要太多空间 */
  margin: 10px;
  cursor: pointer;
  background-color: transparent;
  /* 使背景透明 */
  border: none;
  /* 移除边框 */
  display: flex;
  /* 使用 Flexbox 以便居中 SVG */
  justify-content: center;
  /* 水平居中 */
  align-items: center;
  /* 垂直居中 */
}

/* SVG 样式 */
.delete-button svg {
  height: 24px;
  /* 设置 SVG 图标的大小 */
  width: 24px;
  color: #ffffff;
  /* 设置 SVG 图标的颜色 */
}

/* 鼠标悬停在删除按钮上时的样式 */
.delete-button:hover svg {
  color: #ff0000;
  /* 鼠标悬停时改变颜色 */
}

/* 按钮在悬停时的样式 */
.delete-button:hover {
  background-color: #2c2c2c;
}

/* 设置艺术字的样式 */
.artistic-text {
  font-family: "Microsoft YaHei", sans-serif;
  /* 设置字体为微软雅黑 */
  font-size: 24px;
  /* 设置字体大小 */
  font-weight: bold;
  /* 设置加粗 */
  color: transparent;
  /* 设置文字颜色为透明 */
  background-image: linear-gradient(to right,
      #00ced1,
      #4682b4);
  /* 设置背景为蓝绿色渐变 */
  -webkit-background-clip: text;
  /* 在 WebKit 浏览器中支持文本渐变 */
  background-clip: text;
  /* 在非 WebKit 浏览器中支持文本渐变 */
  -webkit-text-fill-color: transparent;
  /* 设置文字颜色为透明 */
}

/* 自定义滚动条的整体部分 */
.history-display::-webkit-scrollbar {
  width: 8px;
  /* 滚动条宽度 */
}

/* 滚动条轨道 */
.history-display::-webkit-scrollbar-track {
  background: #2c2c2c;
  /* 轨道颜色 */
  border-radius: 4px;
  /* 设置轨道的圆角 */
}

/* 滚动条滑块 */
.history-display::-webkit-scrollbar-thumb {
  background: #888;
  /* 滑块颜色 */
  border-radius: 3px;
}

/* 滚动条滑块鼠标悬停时 */
.history-display::-webkit-scrollbar-thumb:hover {
  background: #555;
  /* 滑块鼠标悬停时的颜色 */
}

.modal-overlay {
  /* 保留原定位和布局 */
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background-color: #2a2a2a;
  /* 深灰底 */
  color: #f0f0f0;
  /* 浅灰文字 */
  padding: 24px 30px;
  /* 加大内边距 */
  border-radius: 8px;
  /* 圆角 */
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  /* 投影 */
  max-width: 600px;
  width: 90%;
  line-height: 1.6;
  /* 行高 */
}

.modal-box h3 {
  margin-bottom: 16px;
  font-size: 20px;
}

.modal-box p {
  margin: 8px 0;
  font-size: 14px;
}

.code-block {
  background: #1e1e1e;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 12px 0;
}

.modal-actions {
  text-align: right;
  margin-top: 20px;
}

.modal-actions button {
  padding: 6px 16px;
  margin-left: 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.dialog-close {
  background: #444;
  color: #fff;
  cursor: pointer;
  padding: 6px 14px;        /* 恢复内边距 */
  border: none;             /* 去掉默认边框 */
  border-radius: 4px;       /* 圆角 */
  transition: background 0.2s ease;  /* 平滑过渡 */
  margin-left: 8px;         /* 如果你之前有间距的话 */
}

.dialog-close:hover {
  background: #555;
}

.info-button {
  cursor: pointer;
  background-color: transparent;
  color: #fff;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.info-button:hover {
  background-color: #3a3a3a;
}
</style>
