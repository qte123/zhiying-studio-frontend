// src/main.js
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';   // 已新增

const app = createApp(App);

// 🔑 一定要在 mount 之前注册 router
app.use(router);

app.mount('#app');

// 在挂载之后动态修改 HTML 标签的样式
document.documentElement.style.backgroundColor = 'black';
document.documentElement.style.color = 'white';