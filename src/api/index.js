// src/api/index.js
import http from './axios'       // ← 导入默认通用请求实例

// 导出通用请求实例
export { http }

// 导出各模块接口
export * from './auth.api'
export * from './chat.api'
export * from './video.api'

// 默认导出 http，以兼容 import axios from '@/api'
export default http