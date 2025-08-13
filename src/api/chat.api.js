// src/api/chat.api.js
import { chatRequest } from "./axios";

/**
 * 普通对话，生成脚本
 * @param {Object} requestData - { prompt: string }
 * @param {AbortSignal} controller.signal
 */
export function chatCompletion(requestData, controller) {
  return chatRequest.post("/chat_completion", requestData, {
    signal: controller.signal,
  });
}

/**
 * 基于视频信息的对话
 * @param {Object} requestData - { video_id: string, prompt: string }
 * @param {AbortSignal} controller.signal
 */
export function chatWithVideo(requestData, controller) {
  return chatRequest.post("/chat_with_video", requestData, {
    signal: controller.signal,
  });
}