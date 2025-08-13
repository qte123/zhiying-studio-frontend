<template>
  <div class="chat-box" v-show="showChatBox">
    <h2 class="artistic-text">视频AI助手</h2>
    <!--暂时不支持代码编辑功能
    <button :class="showEditor ? 'close-btn' : 'open-btn'" @click="toggleEditor">
      {{ showEditor ? '关闭代码编辑器' : '打开代码编辑器' }}
    </button> -->
    
    <!-- 新增单选按钮部分 -->
    <!-- 单选按钮部分，禁用用户点击 -->
    <div class="video-options">
      <label style="
          font-size: 18px;
          color: white;
          margin-right: 10px;
          pointer-events: none;
        ">
        <input type="radio" v-model="videoOption" value="withVideo" />
        视频已加载
      </label>
      <label style="font-size: 18px; color: white; pointer-events: none">
        <input type="radio" v-model="videoOption" value="noVideo" />
        视频未加载
      </label>
    </div>

    <!--视频帧组件-->
    <Frames v-if="videoOption === 'withVideo'" :videoId="currentVideoInfo.id"
      @updateImageList="handleUpdateImageList" />

    <div v-show="showEditor" class="editor-dialog"
      :class="videoOption === 'noVideo' ? 'custom-editor-novideo' : 'custom-editor-withvideo'">
      <!-- 标题栏等 -->
      <CodeEditor :key="modelValue" :modelValue="modelValue" :submitted="submitted"
        @update:modelValue="val => $emit('update:modelValue', val)" @submit="handleSubmit" />
    </div>

    <div v-if="!showEditor" class="history-container">
      <div :class="videoOption === 'withVideo'
        ? 'history-display-withVideo'
        : 'history-display-noVideo'
        ">
        <ul v-if="chatHistory.length">
          <li v-for="record in chatHistory" :key="record.uuid" :class="{
            'assistant-message': record.role === 'assistant',
            'user-message': record.role === 'user',
            'system-message': record.role === 'system',
          }" class="history-item">
            <div class="content-container">
              {{ record.content }}
            </div>
          </li>
        </ul>
        <div v-else class="no-history">暂时没有历史记录</div>
      </div>
      <div v-if="videoOption === 'withVideo'" class="apple-button-container"
        style="display: flex; justify-content: flex-start; align-items: center; margin-left: 10px; margin-bottom: 10px; margin-top: 10px;">
        <span style="margin-right: 20px; color: white;">视频修改</span>
        <label class="switch">
          <input type="checkbox" v-model="isModify" />
          <span class="slider round"></span>
        </label>
      </div>
      <div class="message-input-container">
        <input type="text" v-model="newMessage" placeholder='给"视频AI助手"发送消息' @keydown.enter="sendMessageOnEnter"
          :disabled="isSend" />
        <div class="button-container">
          <button @click="sendMessage">
            <div v-if="!isSend">发送</div>
            <div v-else>停止</div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { chatCompletion, chatWithVideo } from "@/api/chat.api"
import { modifyVideo } from "@/api/video.api"
import Frames from "@/components/Frames.vue"; // 导入 Frames 组件
import CodeEditor from '@/components/CodeEditor.vue';
export default {
  name: "ChatBox",
  props: {
    showChatBox: Boolean,
    currentVideoInfo: Object,
    modelValue: {
      type: String,
      required: true
    },
    submitted: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'submit'],
  data() {
    return {
      chatHistory: [
        {
          uuid: "1",
          role: "system",
          content: "我是视频AI助手，有什么可以帮助您的吗？",
        },
      ],
      newMessage: "", // 新消息输入
      isSend: false, // 是否发送
      controller: null, // 用于取消请求的控制器
      videoOption: "noVideo", // 默认设置为无视频数据
      imageList: [], // 用于存储从 Frames 组件传来的 imageList
      isModify: false, // 默认设置为关闭视频修改
      showEditor: false, // 代码编辑器是否显示
    };
  },
  components: {
    Frames,
    CodeEditor
  },
  watch: {
    // 监听 currentVideoInfo 的变化
    currentVideoInfo: {
      immediate: true, // 在绑定时立即执行一次回调，以便在初始渲染时也应用逻辑
      handler(newValue) {
        if (newValue && Object.keys(newValue).length > 0) {
          this.videoOption = "withVideo"; // 视频已加载
        } else {
          this.videoOption = "noVideo"; // 视频未加载
        }
      },
    },
    // 监听 isModify 的变化
    isModify(newValue) {
      console.log('isModify 状态改变:', newValue);
    }
  },
  methods: {
    // 切换代码编辑器
    toggleEditor() {
      this.showEditor = !this.showEditor;
    },
    // 提交代码
    handleSubmit(code, videoName) {
      // ◀️ 记得接收两个参数
      this.$emit('submit', code, videoName)
    },
    sendMessage() {
      // 确保输入的消息不为空白
      if (this.newMessage.trim() || this.isSend) {
        const description = this.currentVideoInfo.description || "";
        const code = this.currentVideoInfo.code || "";
        const quality = this.currentVideoInfo.quality || "low";
        const oldUserMessage = this.currentVideoInfo.userMessage || "";
        //转成json字符串
        const imageList = JSON.stringify(this.imageList || []);
        // 创建一个新的记录对象
        const umsg = this.newMessage;
        const newRecord = {
          uuid: Date.now().toString(),
          role: "user", // 假设所有新消息都是用户发送的
          content: umsg
        };

        // 将新记录添加到聊天历史中
        this.chatHistory.push(newRecord);
        if (this.isSend) {
          //如果当前状态是发送，再次点击后终止消息发送
          this.stopMessageSent();
          return;
        }
        this.isSend = !this.isSend;
        // 重置输入框
        this.newMessage = "";
        this.chatHistory.push({
          uuid: Date.now().toString(),
          role: "assistant",
          content: "请求正在处理中，请稍等", // 初始状态无点
        });

        let dotCount = 0;

        const intervalID = setInterval(() => {
          dotCount = (dotCount + 1) % 4; // 计算当前需要的点数量
          const dots = ".".repeat(dotCount);

          // 更新最后一条消息的内容
          this.chatHistory[
            this.chatHistory.length - 1
          ].content = `请求正在处理中，请稍等${dots}`;
        }, 300); // 每500毫秒更新一次

        // 创建一个新的AbortController实例
        this.controller = new AbortController();
        // 根据描述和代码的有无决定调用的API
        if (description === "" && code === "") {
          // 创建请求数据对象
          const requestData = {
            prompt: umsg,
          };
          // 描述和代码都为空，调用 chat_completion
          chatCompletion(requestData, this.controller)
            .then((response) => {
              const content = response.data.content;
              clearInterval(intervalID);
              this.chatHistory.pop();
              this.chatHistory.push({
                uuid: Date.now().toString(),
                role: "assistant",
                content: "", // 初始为空字符串
              });

              this.typeWriter(
                content,
                (typedContent) => {
                  // 更新 chatHistory 中最近添加的消息的内容
                  this.chatHistory[this.chatHistory.length - 1].content =
                    typedContent;
                },
                10
              );
              this.isSend = false;

            })
            .catch((error) => {
              clearInterval(intervalID);
              this.chatHistory.pop();
              console.log(error.name);
              if (error.name === "CanceledError") {
                this.chatHistory.pop();
                console.log("请求已取消");
                this.chatHistory.push({
                  uuid: Date.now().toString(),
                  role: "assistant",
                  content: "请求已取消",
                });
              } else {
                console.error(error);
                this.chatHistory.push({
                  uuid: Date.now().toString(),
                  role: "assistant",
                  content: "请求失败，请重试！",
                });
              }
              this.isSend = false;
            });
        } else {
          //没有开启视频修改时，调用 chat_with_video
          if (!this.isModify) {
            // 创建请求数据对象
            const requestData = {
              prompt: umsg,
              description: description,
              code: code,
              quality: quality,
              imagelist: imageList,
            };
            chatWithVideo(requestData, this.controller)
              .then((response) => {
                const content = response.data.content;
                clearInterval(intervalID);
                this.chatHistory.pop();
                this.chatHistory.push({
                  uuid: Date.now().toString(),
                  role: "assistant",
                  content: "", // 初始为空字符串
                });

                this.typeWriter(
                  content,
                  (typedContent) => {
                    // 更新 chatHistory 中最近添加的消息的内容
                    this.chatHistory[this.chatHistory.length - 1].content =
                      typedContent;
                  },
                  10
                );

                //正确返回后，按钮恢复可用状态
                this.isSend = false;

              })
              .catch((error) => {
                clearInterval(intervalID);
                this.chatHistory.pop();
                if (error.name === "CanceledError") {
                  this.chatHistory.pop();
                  console.log("请求已取消");
                  this.chatHistory.push({
                    uuid: Date.now().toString(),
                    role: "assistant",
                    content: "请求已取消",
                  });
                } else {
                  console.error(error);
                  this.chatHistory.push({
                    uuid: Date.now().toString(),
                    role: "assistant",
                    content: "请求失败，请重试！",
                  });
                }
                this.isSend = false;
              });
          } else {
            // 创建请求数据对象
            const requestData = {
              prompt: umsg,
              description: description,
              code: code,
              quality: quality,
              oldprompt: oldUserMessage,
              imagelist: imageList,
            };
            //开启视频修改时，调用 modify_video
            modifyVideo(requestData, this.controller)
              .then((response) => {
                const content = response.data.content;
                const id = response.data.id;
                const description = response.data.description;
                const code = response.data.code;

                //将 code 抛给父组件
                this.$emit('update:modelValue', code)

                //返回修改后视频信息
                clearInterval(intervalID);
                this.chatHistory.pop();
                this.chatHistory.push({
                  uuid: Date.now().toString(),
                  role: "assistant",
                  content: "", // 初始为空字符串
                });

                this.typeWriter(
                  content,
                  (typedContent) => {
                    // 更新 chatHistory 中最近添加的消息的内容
                    this.chatHistory[this.chatHistory.length - 1].content =
                      typedContent;
                  },
                  10
                );
                //将视频信息发送给父组件,更新视频信息
                this.$emit("send-video-info", id, description, code);
                // //删除chatHistory中的最后一个元素，即视频修改中的提示
                // clearInterval(intervalID);
                // this.chatHistory.pop();
                // this.chatHistory.push({
                //   uuid: Date.now().toString(),
                //   role: "assistant",
                //   content: `视频修改成功！`,
                // });


                //正确返回后，按钮恢复可用状态
                this.isSend = false;

              })
              .catch((error) => {
                clearInterval(intervalID);
                this.chatHistory.pop();
                if (error.name === "CanceledError") {
                  this.chatHistory.pop();
                  console.log("请求已取消");
                  this.chatHistory.push({
                    uuid: Date.now().toString(),
                    role: "assistant",
                    content: "请求已取消",
                  });
                } else {
                  console.error(error);
                  this.chatHistory.push({
                    uuid: Date.now().toString(),
                    role: "assistant",
                    content: "请求失败，请重试！",
                  });
                }
                this.isSend = false;
              });
          }
        }
      }
    },
    //终止消息发送
    stopMessageSent() {
      if (this.controller) {
        this.controller.abort(); // 取消请求
      }
      this.isSend = !this.isSend;
    },
    // 按下回车键发送消息方法
    sendMessageOnEnter(event) {
      if (!event.shiftKey) {
        // 检查是否按下 Shift 键
        event.preventDefault(); // 阻止默认的换行行为
        this.sendMessage(); // 调用发送消息的方法
      }
    },
    // 打字机效果
    typeWriter(content, callback, delay = 50) {
      let i = 0;
      let typedContent = "";

      function type() {
        if (i < content.length) {
          typedContent += content.charAt(i);
          i++;
          // 在每次追加字符时调用 callback 更新 chatHistory
          callback(typedContent);
          setTimeout(type, delay);
        } else {
          // 完成后再次调用 callback，确保最终的内容被完整保存
          callback(typedContent);
        }
      }

      type();
    },

    handleUpdateImageList(imageList) {
      // 处理从 Frames 子组件传来的 imageList
      if (imageList.length === 0) {
        // 如果 imageList 为空，说明可能获取失败，设置视频状态为未加载
        this.videoOption = "noVideo"; // 视频未加载
      } else {
        // 正常情况下，接收到有效的 imageList
        this.imageList = imageList;
        this.videoOption = "withVideo"; // 视频已加载
      }

      console.log("从 Frames 组件获取的 imageList:", this.imageList);
    }
  },
};
</script>

<style scoped>
.chat-box {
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
  transform: translateX(100%);
  position: absolute;
  /* 绝对定位 */
  right: 0;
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
.chat-box[showHistory] {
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

.history-display-noVideo {
  margin-top: 10px;
  /* 保持原样或调整 */
  background-color: #1a1a1a;
  /* 保持原样 */
  border-radius: 8px;
  /* 保持原样 */
  padding: 10px;
  /* 调整内边距，可能需要减少底部内边距 */
  height: calc(93% + 205px);
  /* 可能需要增加这个减数来为输入框留更多空间 */
  overflow-y: auto;
}

.history-display-withVideo {
  margin-top: 10px;
  /* 保持原样或调整 */
  background-color: #1a1a1a;
  /* 保持原样 */
  border-radius: 8px;
  /* 保持原样 */
  padding: 10px;
  /* 调整内边距，可能需要减少底部内边距 */
  height: calc(93% - 67px);
  /* 可能需要增加这个减数来为输入框留更多空间 */
  overflow-y: auto;
}

.system-message .content-container {
  background-color: #2c2c2c;
  /* 助手消息的背景颜色 */
  text-align: left;
  margin-left: auto;
  /* 左对齐，右边自动填充空间 */
  margin-right: 10%;
  /* 留出一些右边距 */
}

.assistant-message .content-container {
  background-color: #2c2c2c;
  /* 助手消息的背景颜色 */
  text-align: left;
  margin-left: auto;
  /* 左对齐，右边自动填充空间 */
  margin-right: 10%;
  /* 留出一些右边距 */
}

.user-message .content-container {
  background-color: #333333;
  /* 用户消息的背景颜色 */
  text-align: left;
  margin-right: auto;
  /* 右对齐，左边自动填充空间 */
  margin-left: 10%;
  /* 留出一些左边距 */
}

.history-item {
  overflow: hidden;
  /* 确保内容不超出容器 */
}

.content-container {
  padding: 10px;
  color: #ffffff;
  border-radius: 8px;
  /* 显示框的圆角 */
  padding: 10px;
  /* 显示框内边距 */
  margin-bottom: 10px;
  /* 与下一个历史记录之间的距离 */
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

.message-input-container {
  display: flex;
  flex-direction: row;
  padding: 10px;
  background-color: #1a1a1a;
  /* 与聊天框保持一致的背景色 */
  gap: 10px;
}

.button-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.message-input-container input[type="text"] {
  font-family: "SimHei", Arial, Helvetica, sans-serif;
  margin-right: 0.5rem;
  /* 设置右边距 */
  padding: 0.5rem;
  /* 设置内边距 */
  border: 2px solid #6060607d;
  /* 设置边框 */
  border-radius: 4px;
  /* 设置边框圆角 */
  resize: none;
  /* 禁止调整大小 */
  background-color: #202020;
  color: white;
  font-size: 16px;
  overflow-y: auto;
  /* 当内容溢出时显示滚动条 */
  flex: 1;
  /* 设置为弹性子项，占据剩余空间 */
}

.message-input-container button {
  padding: 8px 16px;
  background-image: linear-gradient(to right,
      #00ced1,
      #4682b4);
  /* 设置渐变背景 */
  color: white;
  /* 设置文字颜色为白色 */
  border: none;
  /* 设置无边框 */
  border-radius: 4px;
  /* 设置边框圆角 */
  cursor: pointer;
  /* 设置鼠标样式为手型 */
}

.message-input-container button:hover {
  background: linear-gradient(to right,
      #4287d9,
      #59a4ff);
  /* 设置鼠标悬停时的渐变背景 */
}

.switch {
  position: relative;
  display: inline-block;
  width: 34px;
  height: 20px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 34px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked+.slider {
  background-color: #2196F3;
}

input:checked+.slider:before {
  transform: translateX(14px);
}

.open-btn,
.close-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  color: #fff;
  cursor: pointer;
  margin-bottom: 8px;
}

.open-btn {
  background-color: #409eff;
}

.close-btn {
  background-color: #f56c6c;
}

/* 视频未加载时留更多空间给编辑区 */
.custom-editor-novideo {
  height: calc(0% + 825px);
}

/* 视频加载时可能要更小一些 */
.custom-editor-withvideo {
  height: calc(0% + 595px);
}

/* 让弹窗内部用 flex 布局，CodeEditor 继承这个高度 */
.editor-dialog {
  display: flex;
  flex-direction: column;
  margin-top: 5px;
}

.history-container {
  height: 60%
}
</style>
