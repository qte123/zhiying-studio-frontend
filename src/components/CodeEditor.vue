<template>
  <div class="code-editor-wrapper">
    <!-- 美化后的视频名称输入框 -->
    <label for="videoName" class="video-name-label">视频名称</label>
    <input
      type="text"
      v-model="videoName"
      placeholder="请输入视频名称"
      class="video-name-input"
    />    <!-- 工具栏：重置、清空和提交按钮，并显示行数 -->
    <div class="editor-toolbar">
      <span class="line-count">代码行数：{{ lineCount }}</span>
      <button class="reset-btn" @click="handleReset":disabled="submitted">重置</button>
      <button class="clear-btn" @click="handleClear":disabled="submitted">清空</button>
      <button class="submit-btn" @click="openSubmitDialog" :disabled="submitted">
        提交代码生成视频
      </button>
    </div>
    <!-- 编辑器主体，占满剩余空间 -->
    <div class="editor-content">
      <MonacoEditor v-model:value="editingCode" height="100%" language="python" theme="vs-dark"
        :options="{ automaticLayout: true, wordWrap: 'off', scrollBeyondLastLine: false }" />
    </div>

    <!-- 提交确认框 -->
    <div v-if="showSubmitDialog" class="dialog-overlay">
      <div class="dialog-box">
        <p>确定要提交当前代码吗？</p>
        <p>提交后代码将不可撤销，确认提交吗？</p>
        <div class="dialog-actions">
          <button class="dialog-confirm" @click="confirmSubmit">确认</button>
          <button class="dialog-cancel" @click="cancelSubmit">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MonacoEditor from 'monaco-editor-vue3';

export default {
  name: 'CodeEditor',
  components: { MonacoEditor },
  props: {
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
      // 本地编辑内容，初始化为父组件传入的值
      editingCode: this.modelValue,
      // 初始副本，用于重置，初始化后不再变化
      initialCode: this.modelValue,
      // 控制提交确认框显示
      showSubmitDialog: false,
      // 视频名称
      videoName: '',
    };
  },
  watch: {
    // 当父组件重新提供新的 modelValue 时，同步更新编辑内容和初始副本
    modelValue(newVal) {
      this.editingCode = newVal;
      this.initialCode = newVal;
    }
  },
  computed: {
    lineCount() {
      return this.editingCode
        ? this.editingCode.split('\n').length
        : 0;
    }
  },
  methods: {
    // 点击提交，显示确认对话框
    openSubmitDialog() {
      this.showSubmitDialog = true;
    },
    // 确认提交：触发更新和提交事件
    confirmSubmit() {
      this.$emit('update:modelValue', this.editingCode);
      this.$emit('submit', this.editingCode, this.videoName);
      //this.videoName = '';
      this.showSubmitDialog = false;
    },
    // 取消提交：关闭确认对话框
    cancelSubmit() {
      this.showSubmitDialog = false;
    },
    // 清空本地编辑内容，不修改初始副本
    handleClear() {
      this.editingCode = '';
    },
    // 重置到初始副本，每次都弹出确认框
    handleReset() {
      const ok = window.confirm('确定要重置到初始代码吗？');
      if (ok) {
        this.editingCode = this.initialCode;
      }
    }
  }
};
</script>

<style scoped>
.code-editor-wrapper {
  border: 1px solid #444;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: inherit;
}

.editor-toolbar {
  background-color: #2d2d2d;
  padding: 4px 8px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.line-count {
  color: #eee;
  font-size: 12px;
  margin-right: 16px;
}

.reset-btn,
.clear-btn,
.submit-btn {
  padding: 4px 12px;
  margin-left: 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: #fff;
}

.reset-btn {
  background-color: #999;
}

.reset-btn:hover {
  background-color: #bbb;
}

.clear-btn {
  background-color: #f56c6c;
}

.clear-btn:hover {
  background-color: #f78989;
}

.submit-btn {
  background-color: #409eff;
}

.submit-btn:hover {
  background-color: #66b1ff;
}

.editor-content {
  flex: 1;
  overflow: auto;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-box {
  background: #fff;
  padding: 20px;
  border-radius: 6px;
  text-align: center;
  min-width: 240px;
}

.dialog-box p {
  margin-bottom: 16px;
  color: #333;
}

.dialog-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 8px;
}

.dialog-confirm,
.dialog-cancel {
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: #fff;
}

.dialog-confirm {
  background-color: #409eff;
}

.dialog-confirm:hover {
  background-color: #66b1ff;
}

.dialog-cancel {
  background-color: #f56c6c;
}

.dialog-cancel:hover {
  background-color: #f78989;
}
.submit-btn:disabled,
.reset-btn:disabled,
.clear-btn:disabled {
  background-color: #777;
  cursor: not-allowed;
}
.video-name-input {
  width: 90%;
  padding: 8px 12px;
  margin-left: 6px;
  margin-bottom: 12px;
  font-size: 16px;
  color: #eee;
  background: linear-gradient(135deg, #2a2a2a, #202020);
  border: 1px solid #555;
  border-radius: 6px;
  outline: none;
  transition: 
    background 0.3s ease, 
    border-color 0.3s ease, 
    box-shadow 0.3s ease;
}

.video-name-input::placeholder {
  color: #888;
}

.video-name-input:focus {
  background: linear-gradient(135deg, #333, #2a2a2a);
  border-color: #409eff;
  box-shadow: 0 0 6px rgba(64, 158, 255, 0.6);
}

.video-name-label {
  color: #eee;
  font-size: 14px;
  margin-bottom: 8px;
  display: block;
}
</style>
