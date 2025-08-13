<template>
  <!-- 主页容器 -->
  <div class="home">
    <!-- 头部组件 -->
    <Header />

    <!-- 课程列表组件 -->
    <CourseList @course-selected="handleCourseSelected" />

    <!-- 视频播放器组件 -->
    <VideoPlayer :key="videoUrl" :loading="isLoading" :videoUrl="videoUrl" />

    <!-- 输入框组件 -->
    <InputBox ref="inputBox" v-model="currentQuality" @message-sent="handleMessageSent" @voice-sent="handleVoiceSent"
      :is-microphone="isMicrophone" :isSend="isSend" :isCool="isCool" :times="countdownSeconds" />

    <!-- 历史提示框 -->
    <div v-if="showTooltip" class="tooltip">
      <p>点击上方按钮查看历史记录</p>
      <button @click="closeTooltip">我知道了</button>
    </div>

    <!-- 显示/隐藏侧边栏的按钮 -->
    <button @click="toggleHistorySidebar" class="history-button" :class="{ active: showHistory }">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M16 19V5l-11 7z" />
      </svg>
    </button>

    <!-- 侧边栏组件 -->
    <HistorySidebar :showHistory="showHistory" :history="history" :key="history.length"
      @getHandleCourse="handleCourseClick" />

    <!-- 聊天提示框 -->
    <div v-if="showChatTip" class="chatTip">
      <p>点击上方按钮使用视频AI助手</p>
      <button @click="closeChatTip">我知道了</button>
    </div>

    <!-- 显示/隐藏聊天框的按钮 -->
    <button @click="toggleChatBox" class="chat-button" :class="{ active: showChatBox }">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M16 19V5l-11 7z" />
      </svg>
    </button>

    <!-- 聊天框组件 暂时隐藏-->
    <ChatBox :showChatBox="showChatBox" :currentVideoInfo="currentVideoInfo" v-model="codeContent"
      :submitted="submitted"
      @send-video-info="getModifyVideo" @submit="onSubmit" />
  </div>
</template>

<script>
import Header from "@/components/Header.vue"; // 导入头部组件
import CourseList from "@/components/CourseList.vue"; // 导入课程列表组件
import VideoPlayer from "@/components/VideoPlayer.vue"; // 导入视频播放器组件
import InputBox from "@/components/InputBox.vue"; // 导入输入框组件
import { generateAnimation, getVideoFileUrl, getVideoContent, getVideoByCode } from "@/api/video.api"; // 导入视频生成接口
import HistorySidebar from "@/components/HistorySidebar.vue"; //导入历史侧边栏组件
import ChatBox from "@/components/ChatBox.vue"; //导入聊天框组件

import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk"; // 导入语音 SDK
const MANIM_BACK_URL = process.env.VUE_APP_MANIM_BACK_URL; //获取后端地址
const TOKEN_API_URL = process.env.VUE_APP_TOKEN_API_URL; //获取token地址
const { v4: uuidv4 } = require("uuid");

export default {
  name: "Home", // 组件名称
  components: {
    Header,
    CourseList,
    VideoPlayer,
    InputBox,
    ChatBox,
    HistorySidebar,
  },
  data() {
    return {
      videoUrl: "", // 视频URL
      isLoading: false, // 是否显示加载动画
      showHistory: false, // 控制侧边栏显示的布尔值,
      showChatBox: false, // 控制聊天框显示的布尔值
      showTooltip: false, // 控制历史记录提示框显示的布尔值
      showChatTip: false, // 控制聊天提示框显示的布尔值
      history: [], // 历史记录数组
      isMicrophone: false, // 是否使用麦克风
      recognizer: null, // 语音识别器
      isSend: false, // 是否发送消息
      isCool: false, // 是否冷却
      cooldownTime: 10, // 倒计时时间，单位为秒
      countdownSeconds: 0, // 用于显示倒计时秒数
      currentVideoInfo: {}, // 当前视频信息
      currentQuality: "low", //当前画面质量
      userMessage: "", // 用户消息
      controller: null, // 用于取消请求的控制器
      codeContent: "", // 代码编辑器中的内容
      submitted: false, // 代码提交状态
    };
  },
  watch: {
    //监控视频质量
    currentQuality(newQ, oldQ) {
      this.currentQuality = newQ;
    }
  },
  mounted() {
    // 检查localStorage中是否有标记
    if (!localStorage.getItem("tooltipShown")) {
      // 如果没有标记，显示提示框
      this.showTooltip = true;
    }
    // 检查localStorage中是否有标记
    if (!localStorage.getItem("chatTipShown")) {
      // 如果没有标记，显示提示框
      this.showChatTip = true;
    }
  },
  methods: {
    // 处理代码提交事件
    onSubmit(newCode, videoName) {
      console.log('Home 收到提交:', newCode, videoName);
      if (!videoName) {
        alert("请输入视频名称");
        return;
      }
      if (!newCode) {
        alert("请输入代码");
        return;
      }
      //this.setInputBoxMessage("");

      this.isLoading = true; // 显示加载动画
      this.videoUrl = ""; // 清空视频 URL
      this.isSend = true; // 更新状态
      this.submitted = true; // 更新提交状态

      const requestData = {
        code: newCode,
        video_name: videoName,
        quality: this.currentQuality,
      };
      getVideoByCode(requestData)
        .then(async (response) => {
          //this.userMessage = course.name;
          const id = response.data.id;
          const description = response.data.description;
          const code = response.data.code;

          this.codeContent = code;

          console.log("获取视频数据成功:", response.data);

          const videoUrl = await this.getVideoUrl(id);
          // this.videoUrl = videoUrl;
          this.isSend = false; // 更新状态
          this.submitted = false; // 重置提交状态
          this.isLoading = false; // 隐藏加载动画
          this.saveHistoryToLocalStorage(id, description, code);
          this.history = this.getHistoryFromLocalStorage();
          console.log("历史记录:", this.history);
          this.showHistory = true; // 显示侧边栏
        })
        .catch((error) => {
          // 处理错误
          console.error("获取视频数据失败:", error);
          alert("获取视频数据失败，请重试！");
          this.isLoading = false;
          this.isSend = false; // 更新状态
          this.submitted = false; // 重置提交状态
        });
    },
    // 关闭提示框
    closeTooltip() {
      this.showTooltip = false;
      localStorage.setItem("tooltipShown", "true");
    },
    // 关闭提示框
    closeChatTip() {
      this.showChatTip = false;
      localStorage.setItem("chatTipShown", "true");
    },
    // 处理消息发送方法
    handleMessageSent(message, quality) {
      this.isLoading = true; // 显示加载动画
      this.videoUrl = ""; // 清空视频 URL
      //锁住输入框
      if (this.isSend) {
        //如果当前状态是发送，再次点击后终止消息发送
        this.stopMessageSent();
        return;
      }
      this.isSend = !this.isSend; // 更新状态
      // 创建一个新的AbortController实例
      this.controller = new AbortController();
      this.getVideoData(message, quality); // 调用获取用户ID的方法
    },
    //终止消息发送
    stopMessageSent() {
      if (this.controller) {
        this.controller.abort(); // 取消请求
      }
      this.isLoading = false; // 显示加载动画
      this.videoUrl = ""; // 清空视频 URL
      this.isSend = !this.isSend; // 更新状态
    },
    // 处理语音发送方法
    async handleVoiceSent(quality) {
      try {
        this.isLoading = false; // 显示加载动画
        this.videoUrl = ""; // 清空视频 URL
        this.isMicrophone = !this.isMicrophone; // 更新状态
        const { accessToken, region } = await this.getToken();
        const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(
          accessToken,
          region
        );
        speechConfig.speechRecognitionLanguage = "zh-CN";
        const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
        const recognizer = new SpeechSDK.SpeechRecognizer(
          speechConfig,
          audioConfig
        );
        //如果存在原先的
        if (this.recognizer) {
          this.recognizer.close();
          this.recognizer = null;
        }
        //判断如果isMicrophone为false，则停止识别
        if (!this.isMicrophone) {
          recognizer.close();
          console.log("停止识别");
          this.isSend = false;
          return;
        }
        this.recognizer = recognizer;
        recognizer.recognizeOnceAsync(
          (result) => {
            // 识别成功，将识别结果设置为输入框的值 去掉尾部的句号
            this.$refs.inputBox.newMessage = result.text.replace(/。$/, "");

            //手动触发发送按钮的功能
            this.handleMessageSent(result.text, quality);
            // 识别成功，更新状态
            this.isMicrophone = false;
          },
          (err) => {
            const errorMessage = {
              code: "",
              message: err,
            };
            // 识别出错，更新状态
            this.isMicrophone = false;
          }
        );
      } catch (error) {
        console.error("Error fetching access token and region:", error);
        this.isMicrophone = false; // 出现异常，更新状态
      }
    },
    async getToken() {
      const response = await fetch(TOKEN_API_URL + "/api/getToken"); // 替换为你的 PHP 服务的 URL
      const data = await response.json();
      return data; // 返回访问令牌和区域
    },
    //获取视频数据
    getVideoData(message, quality) {
      try {
        this.isLoading = true; // 显示加载动画
        this.getUserID(message, quality);
      } catch (error) {
        console.error("Error getting video data:", error);
        this.isLoading = false;
      }
    },
    //获取用户ID
    getUserID(message, quality) {
      const requestData = {
        prompt: message,
        quality: quality,
      };

      this.isLoading = true; // 显示加载动画

      generateAnimation(requestData, this.controller)
        .then((response) => {
          // 检查后端返回的状态
          if (response.data.status === "failure") {
            console.error("后端返回错误:", response.data.message);
            alert(response.data.message); // 向用户展示后端返回的错误信息
            this.isLoading = false; // 隐藏加载动画
            this.isSend = false; // 更新状态
            return; // 不继续执行后续逻辑
          }

          // 如果成功，继续处理成功的逻辑
          this.currentQuality = quality;
          this.userMessage = message;
          const id = response.data.id;
          const description = response.data.description;
          const code = response.data.code;
          //console.log(code)
          this.codeContent = code;
          this.getVideoUrl(id);
          this.isLoading = false; // 隐藏加载动画
          this.saveHistoryToLocalStorage(id, description, code);
          this.history = this.getHistoryFromLocalStorage();
          this.showHistory = true; // 显示侧边栏
          this.isSend = false; // 更新状态
          this.isCool = true; // 更新状态
          this.countdownSeconds = this.cooldownTime; // 设置初始倒计时秒数为 cooldownTime

          // 启动定时器，每秒更新倒计时秒数
          let timer = setInterval(() => {
            this.countdownSeconds--;

            // 如果倒计时结束，清除定时器并重置冷却状态
            if (this.countdownSeconds <= 0) {
              clearInterval(timer);
              this.isCool = false;
            }
          }, 1000); // 每秒执行一次
        })
        .catch((error) => {
          // 仅处理网络请求等导致的真正错误
          console.error("请求失败:", error.request);
          this.isLoading = false; // 隐藏加载动画
          alert("请求失败，请稍后重试！");
          this.isSend = false; // 更新状态
        });
    },
    // 获取视频 URL
    getVideoUrl(id) {
      const requestData = {
        id: id,
      };

      if (!id) {
        return;
      }

      getVideoFileUrl(requestData)
        .then((response) => {
          let videoUrl = response.data.video_url;
          this.videoUrl = MANIM_BACK_URL + videoUrl;
        })
        .catch((error) => {
          console.error("获取视频数据失败:", error);
          alert("获取视频数据失败，请重试！");
        });
    },
    // 清除输入框消息
    clearInputBoxMessage() {
      this.$refs.InputBox.newMessage = ""; // 清空输入框消息
    },
    // 设置输入框消息
    setInputBoxMessage(message) {
      this.$refs.inputBox.newMessage = message; // 设置输入框消息
    },
    // 处理选定的课程
    handleCourseSelected(course) {
      this.isLoading = true; // 显示加载动画
      this.videoUrl = ""; // 清空视频 URL
      const requestData = {
        name: course.name,
        title: course.title,
        description: course.description,
        quality: "low",
      };
      getVideoContent(requestData)
        .then(async (response) => {
          this.currentQuality = "low";
          this.userMessage = course.name;
          const id = response.data.id;
          const description = response.data.description;
          const code = response.data.code;

          this.codeContent = code;

          console.log("获取视频数据成功:", response.data);

          const videoUrl = await this.getVideoUrl(id);
          // this.videoUrl = videoUrl;
          this.isLoading = false; // 隐藏加载动画
          this.saveHistoryToLocalStorage(id, description, code);
          this.history = this.getHistoryFromLocalStorage();
          this.showHistory = true; // 显示侧边栏
        })
        .catch((error) => {
          // 处理错误
          console.error("获取视频数据失败:", error);
          alert("获取视频数据失败，请重试！");
          this.isLoading = false;
          this.isSend = false; // 更新状态
        });
    },
    // 切换历史侧边栏的显示和隐藏
    toggleHistorySidebar() {
      this.showHistory = !this.showHistory; // 切换侧边栏的显示状态
      if (this.showHistory) {
        // 如果侧边栏显示，则更新历史记录
        this.history = this.getHistoryFromLocalStorage();
      }
    },
    // 保存历史记录到本地存储
    saveHistoryToLocalStorage(id, description, code) {
      try {
        const ttl = 3 * 24 * 60 * 60 * 1000; // 3天的毫秒数
        const now = new Date();
        const historyItem = {
          uuid: uuidv4(), //uuid
          id: id,
          description: description,
          code: code,
          quality: this.currentQuality,
          expiry: now.getTime() + ttl, // 设置过期时间
        };
        console.log(historyItem);
        this.currentVideoInfo = {
          uuid: historyItem.uuid,
          id: historyItem.id,
          description: historyItem.description,
          code: historyItem.code,
          quality: historyItem.quality,
        };
        const history = this.getHistoryFromLocalStorage();
        history.unshift(historyItem);
        // 将历史记录进行加密
        localStorage.setItem("history", JSON.stringify(history));
        this.history = history; // 更新本地历史记录
      } catch (error) {
        alert("保存视频到本地存储时出错！");
        console.error("保存视频到本地存储时出错:", error);
        this.isLoading = false;
      }
    },
    // 从本地存储中获取视频历史记录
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
        // 将json字符串历史记录转换为数组
        const history = JSON.parse(historyString);
        const now = new Date();
        // 剔除id为空、expiry不存在或过期的记录，以及没有uuid的记录
        for (let k = 0; k < history.length; k++) {
          if (
            !history[k].id ||
            !history[k].uuid ||
            !history[k].expiry ||
            !history[k].quality ||
            now.getTime() > history[k].expiry
          ) {
            history.splice(k, 1);
            k--;
          }
        }
        // 将有效的历史记录保存到本地存储
        localStorage.setItem("history", JSON.stringify(history));
        return history || []; // 如果解析失败，返回一个空数组
      }
    },
    // 处理选定的课程
    handleCourseClick(record) {
      // 使用接收到的课程数据进行一些操作
      const content = record.content;
      const code = record.code;
      this.codeContent = code;
      //this.setInputBoxMessage(content);
      this.currentVideoInfo = {
        uuid: record.uuid,
        id: record.id,
        description: record.description,
        code: record.code,
        quality: this.currentQuality,
      };

    },
    // 切换聊天框的显示和隐藏
    toggleChatBox() {
      this.showChatBox = !this.showChatBox; // 切换侧边栏的显示状态
      // if (this.showHistory) {
      //   // 如果侧边栏显示，则更新历史记录
      //   this.history = this.getHistoryFromLocalStorage();
      // }
    },
    //获取修改视频
    getModifyVideo(id, description, code) {
      this.getVideoUrl(id);
      this.isLoading = false; // 隐藏加载动画
      this.saveHistoryToLocalStorage(id, description, code);
      this.history = this.getHistoryFromLocalStorage();
      this.showHistory = true; // 显示侧边栏
      this.isSend = false; // 更新状态
      this.isCool = true; // 更新状态
      this.countdownSeconds = this.cooldownTime; // 设置初始倒计时秒数为 cooldownTime
      // 启动定时器，每秒更新倒计时秒数
      let timer = setInterval(() => {
        this.countdownSeconds--;

        // 如果倒计时结束，清除定时器并重置冷却状态
        if (this.countdownSeconds <= 0) {
          clearInterval(timer);
          this.isCool = false;
        }
      }, 1000); // 每秒执行一次
    },
  },
};
</script>

<style scoped>
/* 设置主页样式 */
.home {
  max-width: 800px;
  /* 设置最大宽度 */
  margin: auto;
  /* 设置居中 */
  padding: 1%;
  /*设置内边距 */
  background-color: #202020;
  /* 将背景颜色改为灰色 */
  border-radius: 15px;
  /* 设置圆角 */
  position: relative;
  /* 添加定位属性 */
}

.history-button {
  position: fixed;
  /* 固定位置，不随页面滚动 */
  left: 1px;
  /* 距离页面右侧边缘10像素 */
  top: 50%;
  /* 距离页面顶部50%的位置 */
  transform: translateY(-50%);
  /* 垂直居中 */
  z-index: 101;
  /* 确保按钮位于侧边栏之上 */
  padding: 8px;
  /* 按钮内边距，可以根据需要调整 */
  background-color: transparent;
  /* 透明背景 */
  border: none;
  /* 去除边框 */
  cursor: pointer;
  /* 鼠标悬停时显示指针 */
  outline: none;
  /* 去除轮廓 */
  color: #3498db;
}

/* SVG图标样式 */
.history-button svg {
  /*旋转180度*/
  transform: rotate(180deg);
  fill: white;
  /* SVG图标填充颜色 */
  width: 24px;
  /* SVG图标宽度 */
  height: 24px;
  /* SVG图标高度 */
  transition: fill 0.3s ease;
  /* 过渡效果，颜色变化平滑 */
}

.history-button.active svg {
  fill: white;
  /* 当按钮处于激活状态时的颜色 */
  transform: rotate(360deg);
  /* 旋转360度 */
}

.chat-button {
  position: fixed;
  /* 固定位置，不随页面滚动 */
  right: 1px;
  /* 距离页面右侧边缘10像素 */
  top: 50%;
  /* 距离页面顶部50%的位置 */
  transform: translateY(-50%);
  /* 垂直居中 */
  z-index: 101;
  /* 确保按钮位于侧边栏之上 */
  padding: 8px;
  /* 按钮内边距，可以根据需要调整 */
  background-color: transparent;
  /* 透明背景 */
  border: none;
  /* 去除边框 */
  cursor: pointer;
  /* 鼠标悬停时显示指针 */
  outline: none;
  /* 去除轮廓 */
  color: #3498db;
}

/* SVG图标样式 */
.chat-button svg {
  fill: white;
  /* SVG图标填充颜色 */
  width: 24px;
  /* SVG图标宽度 */
  height: 24px;
  /* SVG图标高度 */
  transition: fill 0.3s ease;
  /* 过渡效果，颜色变化平滑 */
}

.chat-button.active svg {
  fill: white;
  /* 当按钮处于激活状态时的颜色 */
  transform: rotate(180deg);
  /* 旋转360度 */
}

.tooltip {
  position: fixed;
  /* 固定定位 */
  top: 52%;
  /* 距离顶部的距离 */
  left: 1px;
  /* 距离右侧的距离 */
  padding: 10px;
  background-color: #fff;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  z-index: 102;
  /* 确保提示框在其他元素之上 */
}

.tooltip p {
  margin: 0;
  color: #333;
}

.tooltip button {
  margin-top: 10px;
  padding: 5px 10px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.chatTip {
  position: fixed;
  /* 固定定位 */
  top: 52%;
  /* 距离顶部的距离 */
  right: 1px;
  /* 距离右侧的距离 */
  padding: 10px;
  background-color: #fff;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  z-index: 102;
  /* 确保提示框在其他元素之上 */
}

.chatTip p {
  margin: 0;
  color: #333;
}

.chatTip button {
  margin-top: 10px;
  padding: 5px 10px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}
</style>
