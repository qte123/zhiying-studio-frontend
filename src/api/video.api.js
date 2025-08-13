// src/api/video.js
import { videoRequest } from "@/api/axios";


// 生成动画 post 请求
export function generateAnimation(requestData,controller) {
  return videoRequest.post("/generate_animation",  requestData, {
    signal: controller.signal, // 传递信号以支持取消请求
  });
}

// 获取视频文件的 url post 请求
export function getVideoFileUrl(requestData) {
  return videoRequest.post("/get_video_file_url", requestData);
}

// 获取预设视频内容 post 请求
export function getVideoContent(requestData) {
  return videoRequest.post("/get_video_content", requestData);
}

// 通过视频编码获取视频信息
export function getVideoByCode(requestData) {
  return videoRequest.post("/get_video_by_code", requestData);
}


// 获取用户消息 post 请求
export function getUserMessage(requestData) {
  return videoRequest.post("/get_user_message", requestData);
}

//获取描述 post 请求
export function getDescription(requestData) {
  return videoRequest.post("/get_description", requestData);
}

//获取代码 post 请求
export function getCode(requestData) {
  return videoRequest.post("/get_code", requestData);
}

//获取视频帧 post 请求
export function getFrames(requestData) {
  return videoRequest.post("/get_frames", requestData);
}

//修改视频 post 请求
export function modifyVideo(requestData, controller) {
    return videoRequest.post("/modify_video", requestData, {
      signal: controller.signal, // 传递信号以支持取消请求
    });
  }