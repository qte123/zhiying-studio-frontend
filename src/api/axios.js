// src/api/axios.js
import axios from "axios";

// 环境变量读取后端地址
const MANIM_BACK_URL = process.env.VUE_APP_MANIM_BACK_URL;

// 通用请求实例
const generalRequest = axios.create({
  baseURL: `${MANIM_BACK_URL}/api`,
  timeout: 0,
});

// 视频相关子模块请求
export const videoRequest = axios.create({
  baseURL: `${MANIM_BACK_URL}/api/video`,
  timeout: 0,
});

// 聊天相关子模块请求
export const chatRequest = axios.create({
  baseURL: `${MANIM_BACK_URL}/api/chat`,
  timeout: 0,
});

export default generalRequest;