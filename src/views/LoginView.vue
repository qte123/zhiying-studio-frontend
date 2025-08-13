<template>
  <n-config-provider>
    <n-message-provider>
      <div class="login-page">
        <!-- 背景遮罩层 -->
        <div class="login-bg-overlay"></div>
        <!-- 登录卡片 -->
        <n-card class="login-card" bordered>
          <div class="login-header">
            <img src="@/assets/logo.png" alt="Logo" class="login-logo" />
            <h2>欢迎使用智影平台</h2>
            <p>AI 智能驱动，一键生成教学视频</p>
          </div>
          <n-form
            ref="loginFormRef"
            :model="formValue"
            :rules="rules"
            labelPlacement="left"
            :labelWidth="90"
            size="medium"
            class="login-form"
          >
            <n-form-item label="账号: " path="email" :asterisk="false">
              <div class="input-flex">
                <n-input
                  v-model:value="formValue.email"
                  placeholder="请输入账号"
                  clearable
                  suffix-icon="mail"
                  style="width: 100%;"
                />
              </div>
            </n-form-item>

            <n-form-item label="密码: " path="password" :asterisk="false">
              <div class="input-flex">
                <n-input
                  type="password"
                  v-model:value="formValue.password"
                  placeholder="请输入密码"
                  clearable
                  suffix-icon="lock"
                  style="width: 100%;"
                />
              </div>
            </n-form-item>

            <n-form-item>
              <n-button type="primary" block @click="handleLogin" :loading="loading">
                登录
              </n-button>
            </n-form-item>
          </n-form>
          <div class="login-footer">
            <router-link to="/register">还没有账号？立即注册</router-link>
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
  NButton
} from 'naive-ui'
import { http } from '@/api'

export default {
  name: 'LoginView',
  components: {
    NConfigProvider,
    NMessageProvider,
    NCard,
    NForm,
    NFormItem,
    NInput,
    NButton
  },
  data() {
    return {
      formValue: { email: '', password: '' },
      rules: {
        email: [
          { required: true, message: '请输入账号', trigger: 'blur' },
        ],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      loading: false
    }
  },
  methods: {
    async handleLogin() {
      this.$refs.loginFormRef.validate(async errors => {
        if (!errors) {
          this.loading = true
          try {
            const res = await http.post('/auth/login', this.formValue)
            localStorage.setItem('token', res.token)
            this.$message.success('登录成功')
            this.$router.push('/')
          } catch (err) {
            this.$message.error(err.response?.data?.message || '登录失败')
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
.login-page {
  position: relative;
  width: 100%;
  height: 88vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
.login-bg-overlay {
  position: absolute;
  top: calc(44vh - 240px);
  left: calc(50% - 190px);
  width: 380px;
  height: 480px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 16px;
  z-index: 1;
}
.login-card {
  position: relative;
  width: 420px;
  padding: 32px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  color: #fff;
  z-index: 2;
}
.login-header {
  text-align: center;
  margin-bottom: 24px;
}
.login-logo {
  width: 56px;
  height: 56px;
  margin-bottom: 12px;
}
.login-header h2 {
  margin: 0;
  color: #4fc08d;
  font-size: 22px;
}
.login-header p {
  margin: 4px 0 0;
  color: #ccc;
}
.login-form ::v-deep .n-form-item-label {
  color: #fff;
  margin-left: -40px;
}
.login-form ::v-deep .n-input {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  color: #fff;
  
}
.login-form ::v-deep .n-input__input {
  color: #fff;
}
.login-form ::v-deep .n-input__placeholder {
  color: #bbb;
}
.login-form ::v-deep .n-button--primary {
  background: linear-gradient(90deg, #4fc08d, #43a768);
  border: none;
  border-radius: 8px;
}
.login-form ::v-deep .n-button--primary:hover {
  filter: brightness(1.1);
}
.login-footer {
  text-align: center;
  margin-top: 16px;
}
.login-footer a {
  color: #4fc08d;
  text-decoration: none;
}
.login-footer a:hover {
  text-decoration: underline;
}
/* 使表单项内容区 flex 布局 */
.login-form ::v-deep .n-form-item-content {
  display: flex;
  align-items: center;
}
/* 输入框父容器撑满 */
.input-flex {
  flex: 1;

}
.login-form ::v-deep .n-form-item-label__asterisk {
  display: none;
}
</style>