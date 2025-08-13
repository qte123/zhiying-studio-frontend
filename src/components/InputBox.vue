<template>
  <!--输入框容器 -->
  <div class="input-box-container">
    <!-- 输入容器 -->
    <div class="input-container">
      <!-- 输入框 -->
      <div class="input-box">
        <!-- 消息输入框
        v-model 指令绑定数据，当输入框内容发生变化时，数据也会跟着变化
        placeholder 属性设置输入框的占位符
        class 属性设置输入框的样式
        @keydown.enter 监听键盘按下事件，当按下回车键时调用 sendMessageOnEnter 方法
         -->
        <textarea v-model="newMessage" :placeholder="formattedPlaceholder" class="message-input"
          @keydown.enter="sendMessageOnEnter" :disabled="isSend"></textarea>
        <button class="mcirophone" @click="sendVoice">
          <svg v-if="!isMicrophone" xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 256 256">
            <g fill="#ffffff">
              <path d="M168 64v64a40 40 0 0 1-40 40a40 40 0 0 1-40-40V64a40 40 0 0 1 40-40a40 40 0 0 1 40 40"
                opacity=".2" />
              <path
                d="M128 176a48.05 48.05 0 0 0 48-48V64a48 48 0 0 0-96 0v64a48.05 48.05 0 0 0 48 48M96 64a32 32 0 0 1 64 0v64a32 32 0 0 1-64 0Zm40 143.6V240a8 8 0 0 1-16 0v-32.4A80.11 80.11 0 0 1 48 128a8 8 0 0 1 16 0a64 64 0 0 0 128 0a8 8 0 0 1 16 0a80.11 80.11 0 0 1-72 79.6" />
            </g>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 256 256">
            <path fill="#ffffff"
              d="M80 128V64a48 48 0 0 1 96 0v64a48 48 0 0 1-96 0m128 0a8 8 0 0 0-16 0a64 64 0 0 1-128 0a8 8 0 0 0-16 0a80.11 80.11 0 0 0 72 79.6V240a8 8 0 0 0 16 0v-32.4a80.11 80.11 0 0 0 72-79.6" />
          </svg>
        </button>
        <!-- <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 256 256"><path fill="#ffffff" d="M80 128V64a48 48 0 0 1 96 0v64a48 48 0 0 1-96 0m128 0a8 8 0 0 0-16 0a64 64 0 0 1-128 0a8 8 0 0 0-16 0a80.11 80.11 0 0 0 72 79.6V240a8 8 0 0 0 16 0v-32.4a80.11 80.11 0 0 0 72-79.6"/></svg> -->
      </div>

      <!-- 配置框 -->
      <div class="config-box">
        <!-- 画质选择标签 -->
        <label for="message-quality" class="quality-label">视频画质：</label>

        <!-- 画质选择下拉菜单 -->
        <select v-model="messageQuality" class="message-quality">
          <!-- 使用 v-model 绑定数据 -->
          <option value="high">高</option>
          <!-- 设置高画质选项 -->
          <option value="medium">中</option>
          <!-- 设置中等画质选项 -->
          <option value="low">低</option>
          <!-- 设置低画质选项 -->
        </select>
      </div>
    </div>

    <!-- 发送按钮 -->
    <button @click="sendMessage" class="send-button" :disabled="isCool">
      <div v-if="isCool">冷却中，请等待 {{ times }} 秒</div>
      <div v-else>
        <div v-if="!isSend">生成视频</div>
        <div v-else>停止</div>
      </div>
    </button>
    <!-- 监听点击事件，当点击按钮时调用 sendMessage 方法 -->
  </div>
</template>

<script>
export default {
  //设置组件名称
  name: "InputBox",
  props: {
    isMicrophone: Boolean,
    isSend: Boolean,
    isCool: Boolean,
    times: Number,
    modelValue: {               // 用 v-model 绑定 quality
      type: String,
      default: 'low'
    }
  },
  emits: ['update:modelValue', 'message-sent', 'voice-sent'],
  data() {
    return {
      newMessage: "", // 新消息
      placeholder:
        "请输入您要生成的视频描述，描述越详细，生成的视频效果越好！\n描述长度至少为七个字符！",
    };
  },
  computed: {
    formattedPlaceholder() {
      return this.placeholder;
    },
    messageQuality: {
      get() { return this.modelValue },
      set(v) {
        this.$emit('update:modelValue', v) }
    }
  },
  methods: {
    // 发送消息方法
    sendMessage() {
      if (this.newMessage.trim()) {
        // 检查消息是否为空
        // 输入的信息长度至少为七个字符，则发送
        if (this.newMessage.length >= 7) {
          this.$emit("message-sent", this.newMessage, this.messageQuality); // 发送消息事件
          // this.newMessage = ""; // 清空输入
          this.placeholder =
            "请输入您要生成的视频描述，描述越详细，生成的视频效果越好！\n描述长度至少为七个字符！";
        } else {
          // 否则提示用户重新输入
          this.newMessage = "";
          this.placeholder = "描述长度不够，请重新描述！";
        }
        // this.$emit("message-sent", this.newMessage, this.messageQuality); // 发送消息事件
        // this.newMessage = ""; // 清空输入
      }
    },
    // 按下回车键发送消息方法
    sendMessageOnEnter(event) {
      if (!event.shiftKey) {
        // 检查是否按下 Shift 键
        event.preventDefault(); // 阻止默认的换行行为
        this.sendMessage(); // 调用发送消息的方法
      }
    },
    //语音输入
    sendVoice() {
      this.$emit("voice-sent", this.messageQuality);
    },
  },
};
</script>

<style scoped>
/* 设置输入容器的样式 */
.input-container {
  display: flex;
  /* 使用弹性布局显示为水平排列 */
  margin-top: 20px;
  /* 设置顶部边距为 20px */
}

/* 设置输入框的样式 */
.input-box {
  flex: 1;
  /* 设置为弹性子项，占据剩余空间 */
  display: flex;
  /* 使用弹性布局显示为垂直排列 */
  margin-right: 10px;
  /* 添加右边距，与配置框分隔开 */
}

/* 设置消息输入框的样式 */
.message-input {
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
  font-size: large;
  overflow-y: auto;
  /* 当内容溢出时显示滚动条 */
  flex: 1;
  /* 设置为弹性子项，占据剩余空间 */
}

/* 设置语音识别按钮的样式 */
.mcirophone {
  padding: 0.5rem 1rem;
  /* 设置内边距 */
  border: 2px solid #6060607d;
  /* 设置边框 */
  border-radius: 4px;
  /* 设置边框圆角 */
  background-color: #202020;
  /* 设置背景色 */
  color: white;
  /* 设置字体颜色 */
  font-size: large;
  /* 设置字体大小 */
  cursor: pointer;
  /* 设置鼠标样式为手型 */
}

/* 设置配置框的样式 */
.config-box {
  flex-shrink: 0;
  /* 设置为不可缩小，保持固定宽度 */
}

/* 设置消息质量选择下拉菜单的样式 */
.message-quality {
  font-family: "SimHei", Arial, Helvetica, sans-serif;
  margin-bottom: 0.5rem;
  /* 设置底部边距 */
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
}

.quality-label {
  color: white;
  /* 设置文字颜色为白色 */
}

/* 设置发送按钮的样式 */
.send-button {
  width: 100%;
  /* 设置按钮宽度为自动 */
  padding: 1rem 1rem;
  /* 设置内边距 */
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
  margin-top: 5px;
  /* 设置顶部边距为 5px */
  font-size: large;
}

/* 设置发送按钮悬停时的样式 */
.send-button:hover {
  background: linear-gradient(to right,
      #4287d9,
      #59a4ff);
  /* 设置鼠标悬停时的渐变背景 */
}

/* 自定义滚动条的整体部分 */
.message-input::-webkit-scrollbar {
  width: 8px;
  /* 滚动条宽度 */
}

/* 滚动条轨道 */
.message-input::-webkit-scrollbar-track {
  background: #2c2c2c;
  /* 轨道颜色 */
  border-radius: 4px;
  /* 设置轨道的圆角 */
}

/* 滚动条滑块 */
.message-input::-webkit-scrollbar-thumb {
  background: #555;
  /* 滑块颜色 */
  border-radius: 3px;
  /* 设置滑块的圆角 */
}

/* 滚动条滑块鼠标悬停时 */
.message-input::-webkit-scrollbar-thumb:hover {
  background: #555;
  /* 滑块鼠标悬停时的颜色 */
}
</style>
