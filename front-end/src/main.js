import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import router from './router'
import App from './App.vue'
import 'ant-design-vue/dist/reset.css'
import './assets/styles/main.css'

// 初始化主题
if (localStorage.getItem('theme') === 'pink') {
  document.documentElement.classList.add('theme-pink')
}

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

app.mount('#app')