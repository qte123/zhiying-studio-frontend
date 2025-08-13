<!-- src/views/RegisterView.vue -->
<template>
  <n-config-provider>
    <n-message-provider>
      <div class="register-page">
        <div class="auth-bg-overlay"></div>
        <n-card class="auth-card" bordered>
          <div class="auth-header">
            <img src="@/assets/logo.png" alt="Logo" class="auth-logo" />
            <h2>注册智影平台</h2>
            <p>AI 智能驱动，一键生成教学视频</p>
          </div>
          <!-- ★ 将 labelPlacement 改为 left 并设定 labelWidth ★ -->
          <n-form
            ref="registerFormRef"
            :model="formValue"
            :rules="rules"
            labelPlacement="left"
            :labelWidth="90"
            size="medium"
            class="auth-form"
          >
            <n-form-item label="邮箱" path="email" :asterisk="false">
              <div class="input-flex">
                <n-input
                  v-model:value="formValue.email"
                  placeholder="请输入邮箱"
                  clearable
                  suffix-icon="mail"
                />
              </div>
            </n-form-item>
            <n-form-item label="密码" path="password" :asterisk="false">
              <div class="input-flex">
                <n-input
                  type="password"
                  v-model:value="formValue.password"
                  placeholder="请输入密码"
                  clearable
                  suffix-icon="lock"
                />
              </div>
            </n-form-item>
            <n-form-item label="确认密码" path="confirmPassword" :asterisk="false">
              <div class="input-flex">
                <n-input
                  type="password"
                  v-model:value="formValue.confirmPassword"
                  placeholder="请再次输入密码"
                  clearable
                  suffix-icon="lock"
                />
              </div>
            </n-form-item>
            <n-form-item>
              <n-button
                type="primary"
                block
                @click="handleRegister"
                :loading="loading"
              >
                注册
              </n-button>
            </n-form-item>
          </n-form>
          <div class="auth-footer">
            <router-link to="/login">已有账号？立即登录</router-link>
          </div>
        </n-card>
      </div>
    </n-message-provider>
  </n-config-provider>
</template>

<script>
import {
  NConfigProvider,
  NMessageProvider,
  NCard,
  NForm,
  NFormItem,
  NInput,
  NButton,
} from 'naive-ui'
import { http } from '@/api'

export default {
  name: 'RegisterView',
  components: {
    NConfigProvider,
    NMessageProvider,
    NCard,
    NForm,
    NFormItem,
    NInput,
    NButton,
  },
  data() {
    return {
      formValue: {
        email: '',
        password: '',
        confirmPassword: ''
      },
      rules: {
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: ['blur','change'] }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入密码', trigger: 'blur' }
        ]
      },
      loading: false
    }
  },
  methods: {
    async handleRegister() {
      this.$refs.registerFormRef.validate(async errors => {
        if (!errors) {
          if (this.formValue.password !== this.formValue.confirmPassword) {
            this.$message.error('两次输入的密码不一致')
            return
          }
          this.loading = true
          try {
            await http.post('/auth/register', {
              email: this.formValue.email,
              password: this.formValue.password
            })
            this.$message.success('注册成功，请登录')
            this.$router.push('/login')
          } catch (err) {
            this.$message.error(err.response?.data?.message || '注册失败')
          } finally {
            this.loading = false
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.register-page {
  position: relative;
  width: 100%;
  height: 88vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
.auth-bg-overlay {
  position: absolute;
  top: calc(44vh - 260px);
  left: calc(50% - 190px);
  width: 380px;
  height: 540px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 16px;
  z-index: 1;
}
.auth-card {
  position: relative;
  width: 420px; /* 增加一点宽度，给标签留空间 */
  padding: 32px;
  border-radius: 16px;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.5);
  color: #fff;
  z-index: 2;
}
.auth-header {
  text-align: center;
  margin-bottom: 24px;
}
.auth-logo {
  width: 56px;
  height: 56px;
  margin-bottom: 12px;
}
.auth-header h2 {
  margin: 0;
  color: #4fc08d;
  font-size: 22px;
}
.auth-header p {
  margin: 4px 0 0;
  color: #ccc;
  font-size: 14px;
}

/* 标签白色 */
.auth-form ::v-deep .n-form-item-label {
  color: #fff;
    margin-left: -40px;

}
/* 隐藏默认星号 */
.auth-form ::v-deep .n-form-item-label__asterisk {
  display: none;
}
/* 内容区 flex 布局 */
.auth-form ::v-deep .n-form-item-content {
  display: flex;
  align-items: center;
}
/* 让包裹输入框的容器撑满右侧 */
.input-flex {
  flex: 1;
}
/* 输入框同登录页风格 */
.auth-form ::v-deep .n-input {
  background: rgba(255,255,255,0.15);
  border-radius: 8px;
  color: #fff;
}
.auth-form ::v-deep .n-input__input {
  color: #fff;
}
.auth-form ::v-deep .n-input__placeholder {
  color: #bbb;
}
/* 按钮同登录页风格 */
.auth-form ::v-deep .n-button--primary {
  background: linear-gradient(90deg, #4fc08d, #43a768);
  border: none;
  border-radius: 8px;
}
.auth-form ::v-deep .n-button--primary:hover {
  filter: brightness(1.1);
}
.auth-footer {
  text-align: center;
  margin-top: 16px;
}
.auth-footer a {
  color: #4fc08d;
  text-decoration: none;
}
.auth-footer a:hover {
  text-decoration: underline;
}
</style>