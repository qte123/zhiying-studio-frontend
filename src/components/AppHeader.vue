<!-- src/components/AppHeader.vue -->
<template>
  <n-layout-header class="app-header">
    <!-- 左侧 Logo 区域 -->
    <div class="logo-container" @click="go('/')">
      <img src="@/assets/logo.png" class="logo" alt="Logo" />
      <span class="app-title">智影平台</span>
    </div>

    <!-- 右侧导航菜单 -->
    <n-space class="nav-space">
      <!-- 首页 -->
      <router-link
        to="/"
        class="nav-link"
        :class="{ active: isActive('/') }"
      >
        首页
      </router-link>

      <!-- 智影工坊 下拉：脚本编辑 + 视频助手 -->
      <n-dropdown
        trigger="hover"
        :options="workshopOptions"
        @select="go"
      >
        <span class="nav-link dropdown-trigger"
              :class="{ active: isActive('/editor') || isActive('/chat') }">
          智影工坊 <i class="arrow">▼</i>
        </span>
      </n-dropdown>

      <!-- 视频管理 -->
      <router-link
        to="/history"
        class="nav-link"
        :class="{ active: isActive('/history') }"
      >
        视频管理
      </router-link>

      <!-- 通知中心 -->
      <router-link
        to="/notifications"
        class="nav-link"
        :class="{ active: isActive('/notifications') }"
      >
        通知中心
      </router-link>

      <!-- 管理员专属 用户管理 -->
      <router-link
        v-if="userRole === 'admin'"
        to="/admin/users"
        class="nav-link"
        :class="{ active: isActive('/admin/users') }"
      >
        用户管理
      </router-link>

      <!-- 登录 / 个人账户 -->
      <template v-if="isLoggedIn">
        <n-dropdown
          :options="accountOptions"
          trigger="click"
          @select="onAccountSelect"
        >
          <span class="account-btn dropdown-trigger">
            个人账户 <i class="arrow">▼</i>
          </span>
        </n-dropdown>
      </template>
      <template v-else>
        <router-link to="/login" class="nav-link">登录</router-link>
      </template>
    </n-space>
  </n-layout-header>
</template>

<script>
import { useRouter, useRoute } from 'vue-router'
import { NLayoutHeader, NSpace, NDropdown } from 'naive-ui'

export default {
  name: 'AppHeader',
  components: { NLayoutHeader, NSpace, NDropdown },
  data() {
    return {
      // 智影工坊的二级菜单：脚本编辑 + 视频助手
      workshopOptions: [
        { label: '脚本编辑', key: '/editor' },
        { label: '视频助手', key: '/chat' }
      ],
      // 个人账户下拉菜单
      accountOptions: [
        { label: '个人资料', key: '/profile' },
        { label: '修改密码', key: '/change-password' },
        { label: '退出登录', key: 'logout' }
      ]
    }
  },
  computed: {
    // 判断是否登录
    isLoggedIn() {
      return !!localStorage.getItem('token')
    },
    // 判断用户角色
    userRole() {
      return localStorage.getItem('role') || 'user'
    }
  },
  setup() {
    const router = useRouter()
    const route  = useRoute()
    return { router, route }
  },
  methods: {
    go(path) {
      this.router.push(path)
    },
    isActive(path) {
      return this.route.path === path
    },
    onAccountSelect(key) {
      if (key === 'logout') {
        localStorage.removeItem('token')
        this.router.push('/login')
      } else {
        this.router.push(key)
      }
    }
  }
}
</script>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  backdrop-filter: blur(20px);
  background: rgba(0,0,0,0.4);
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  z-index: 10;
}

.logo-container {
  display: flex;
  align-items: center;
  cursor: pointer;
}
.logo {
  height: 36px;
}
.app-title {
  color: #4fc08d;
  font-size: 20px;
  margin-left: 8px;
  white-space: nowrap;
}

.nav-space {
  margin-left: auto;
  display: flex;
  align-items: center;
}
.nav-link,
.account-btn {
  position: relative;
  margin: 0 12px;
  padding: 8px 12px;
  color: #fff;
  font-size: 14px;
  text-decoration: none;
  border-radius: 4px;
  transition: background 0.2s, color 0.2s;
}
.nav-link:hover,
.nav-link.active,
.account-btn:hover,
.account-btn.active {
  background: #fff;
  color: #4fc08d;
}

.dropdown-trigger {
  cursor: pointer;
}
.dropdown-trigger .arrow {
  font-size: 10px;
  margin-left: 4px;
}
</style>