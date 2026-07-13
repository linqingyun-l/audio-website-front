<template>
  <div class="live-detail">
    <!-- 左侧：视频播放区 -->
    <div class="player-section">
      <!-- 房间顶部信息栏 -->
      <div class="room-header">
        <div class="room-header-left">
          <div class="room-avatar-wrap">
            <img
              :src="room.avatar || 'https://static.hdslb.com/images/akari.jpg'"
              alt="主播头像"
              class="room-avatar-img"
            />
          </div>
          <div class="room-header-info">
            <h1 class="room-title">{{ room.title || '直播间' }}</h1>
            <div class="room-subtitle">
              <span class="host-label">发起者：</span>
              <span class="host-name">{{ room.nickName || '主播' }}</span>
              <span class="status-tag" :class="room.status === 1 ? 'tag-live' : 'tag-offline'">
                <span v-if="room.status === 1" class="tag-dot"></span>
                {{ room.status === 1 ? '直播中' : '未开播' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 视频播放器 -->
      <div class="video-wrapper" ref="videoWrapperRef">
        <video
          ref="videoRef"
          class="video-player"
          autoplay
          muted
          playsinline
        ></video>

        <!-- 未开播遮罩 — 匹配 B站参考设计 -->
        <div v-if="room.status !== 1 && !streamEnded" class="player-overlay offline-overlay">
          <div class="offline-content">
            <div class="offline-icon-wrap">
              <svg class="offline-camera" viewBox="0 0 64 64" width="80" height="80">
                <defs>
                  <linearGradient id="camGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#555;stop-opacity:0.6" />
                    <stop offset="100%" style="stop-color:#333;stop-opacity:0.4" />
                  </linearGradient>
                </defs>
                <rect x="6" y="16" width="38" height="28" rx="4" fill="url(#camGrad)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"/>
                <path d="M44 24 L58 16 V44 L44 36 Z" fill="url(#camGrad)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" stroke-linejoin="round"/>
                <!-- 信号波纹 -->
                <path d="M50 8 Q56 12 50 16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M54 5 Q62 10 54 18" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <p class="offline-text">房间暂未开播，先来聊几句</p>
          </div>
        </div>

        <!-- 主播已下播遮罩（直播中断开时显示） -->
        <div v-if="streamEnded" class="player-overlay stream-ended">
          <div class="overlay-content">
            <svg viewBox="0 0 24 24" width="56" height="56" fill="rgba(255,255,255,0.5)">
              <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/>
            </svg>
            <p class="ended-text">主播已下播</p>
            <p class="ended-sub">直播流已断开</p>
          </div>
        </div>

        <!-- 弹幕层 -->
        <div class="danmaku-layer" v-if="room.status === 1">
          <div
            v-for="(danmaku, index) in visibleDanmaku"
            :key="index"
            class="danmaku-item"
            :style="{
              top: danmaku.top + 'px',
              animationDuration: danmaku.speed + 's',
              color: danmaku.color || '#fff'
            }"
          >
            {{ danmaku.text }}
          </div>
        </div>

        <!-- 播放器控制栏 -->
        <div class="player-controls" v-if="room.status === 1">
          <div class="controls-left">
            <button class="ctrl-btn" @click="toggleMute">
              <svg v-if="isMuted" viewBox="0 0 24 24" width="20" height="20" fill="white">
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="white">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
              </svg>
            </button>
            <input
              type="range"
              class="volume-slider"
              min="0"
              max="100"
              v-model="volume"
            />
          </div>
          <div class="controls-right">
            <span class="live-label">
              <span class="live-dot"></span>
              LIVE
            </span>
            <button class="ctrl-btn" @click="toggleFullscreen">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 推流信息面板（仅房主可见，未开播时显示） -->
      <div v-if="isOwner && room.status === 0" class="stream-setup-panel">
        <div class="stream-setup-header">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--color-primary)">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
          </svg>
          <span>推流设置 — 在 OBS 中填写以下信息后开始推流</span>
        </div>
        <div class="stream-setup-fields">
          <div class="stream-setup-item">
            <label>推流地址</label>
            <div class="stream-copy-row">
              <code>{{ room.streamUrl }}</code>
              <button class="copy-btn-sm" @click="copyText(room.streamUrl)">复制</button>
            </div>
          </div>
          <div class="stream-setup-item">
            <label>推流密钥</label>
            <div class="stream-copy-row">
              <code>{{ room.streamKey }}</code>
              <button class="copy-btn-sm" @click="copyText(room.streamKey)">复制</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 房间信息 -->
      <div class="room-info">
        <div class="room-info-left">
          <div class="room-info-avatar">
            <img
              :src="room.avatar || 'https://static.hdslb.com/images/akari.jpg'"
              alt="主播头像"
            />
          </div>
          <div class="room-meta">
            <h2 class="room-info-title">{{ room.title || '直播间' }}</h2>
            <div class="room-author">
              <span class="author-name">{{ room.nickName || '主播' }}</span>
              <span class="room-id">房间号: {{ room.id }}</span>
            </div>
          </div>
        </div>
        <div class="room-info-right">
          <div class="room-stats">
            <div class="stat-item">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="var(--text-secondary)">
                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
              </svg>
              <span>{{ formatCount(room.viewCount) }}人看过</span>
            </div>
            <div class="stat-item">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="var(--color-primary)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              <span>{{ formatCount(room.likeCount) }}</span>
            </div>
          </div>
          <button
            class="btn-follow"
            :class="{ followed: isFollowed }"
            @click="toggleFollow"
          >
            {{ isFollowed ? '已关注' : '+ 关注' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 右侧：聊天面板 -->
    <div class="chat-section">
      <div class="chat-header">
        <div class="chat-tabs">
          <button
            class="chat-tab active"
          >
            聊天区
          </button>
        </div>
      </div>

      <!-- 系统提示 -->
      <div class="system-notice">
        <p>系统提示：直播间互动内容须严格遵守直播规范，严禁传播违法违规、低俗血暴、吸烟酗酒、造谣诈骗等不良有害信息。如有违规，平台将进行封禁直至永久封停账号。</p>
      </div>

      <!-- 聊天消息列表 -->
      <div class="chat-messages" ref="chatListRef">
        <div
          v-for="(msg, index) in chatMessages"
          :key="index"
          class="chat-msg"
        >
          <span class="msg-badge" v-if="msg.badge">{{ msg.badge }}</span>
          <span class="msg-name" :style="{ color: msg.nameColor || '#FB7299' }">{{ msg.name }}</span>
          <span class="msg-text">{{ msg.text }}</span>
        </div>
        <div v-if="chatMessages.length === 0" class="chat-empty">
          <svg viewBox="0 0 24 24" width="40" height="40" fill="var(--text-placeholder)" style="opacity: 0.4;">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
          <p>暂无弹幕消息</p>
          <span>快来发送第一条弹幕吧</span>
        </div>
      </div>

      <!-- 弹幕输入框 -->
      <div class="chat-input-area">
        <div class="danmaku-toggle">
          <label class="toggle-label">
            <input type="checkbox" v-model="sendAsDanmaku" class="toggle-input" />
            <span class="toggle-switch"></span>
            <span>弹幕</span>
          </label>
        </div>
        <div class="chat-input-wrapper">
          <input
            v-model="chatInput"
            type="text"
            class="chat-input"
            :placeholder="room.status === 1 ? '发个弹幕呗~' : '主播未开播，先聊几句'"
            @keyup.enter="sendChat"
          />
          <button
            class="chat-send-btn"
            @click="sendChat"
            :disabled="!chatInput.trim()"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import { getLiveRoom, getStreamUrl } from '@/api/liveRoom'
import mpegts from 'mpegts.js'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 房间数据
const room = ref({
  id: null,
  title: '',
  coverUrl: '',
  userId: null,
  streamKey: '',
  streamUrl: '',
  status: 0,
  viewCount: 0,
  likeCount: 0,
  startTime: null,
  endTime: null,
  createdAt: null,
  updatedAt: null
})

// 播放器
const videoRef = ref(null)
const videoWrapperRef = ref(null)
let player = null
const volume = ref(80)
const isMuted = ref(false)
const isFollowed = ref(false)
const streamEnded = ref(false)

// 是否是房主
const isOwner = computed(() => {
  if (!userStore.isLoggedIn || !userStore.userInfo) return false
  return String(userStore.userInfo.userId) === String(room.value.userId)
})

// 聊天
const chatMessages = ref([])
const chatInput = ref('')
const chatListRef = ref(null)
const sendAsDanmaku = ref(true)

// 弹幕
const visibleDanmaku = ref([])
let danmakuId = 0
const MAX_FLOATING_DANMAKU = 15

// WebSocket
let stompClient = null
const historyReceived = ref(false)

const formatCount = (count) => {
  if (!count) return '0'
  if (count >= 10000) return (count / 10000).toFixed(1) + '万'
  return String(count)
}

// 播放器初始化
const initPlayer = async (flvUrl) => {
  if (!videoRef.value) return

  // 清理旧播放器
  if (player) {
    player.pause()
    player.unload()
    player.detachMediaElement()
    player.destroy()
    player = null
  }

  await nextTick()

  if (mpegts.isSupported()) {
    player = mpegts.createPlayer({
      type: 'flv',
      url: flvUrl,
      cors: true,
      isLive: true,
      hasAudio: true,
      hasVideo: true
    }, {
      enableWorker: true,
      enableStashBuffer: false,
      stashInitialSize: 128,
      lazyLoadMaxDuration: 3 * 60,
      seekType: 'range'
    })

    player.attachMediaElement(videoRef.value)
    player.load()

    player.on(mpegts.Events.ERROR, (errorType, errorDetail) => {
      if (errorType === mpegts.ErrorTypes.NETWORK_ERROR) {
        console.log('直播流已断开（主播下播）')
        handleStreamEnded()
      } else {
        console.error('FLV 播放错误:', errorType, errorDetail)
        message.warning('直播流加载异常')
      }
    })

    player.on(mpegts.Events.LOADING_COMPLETE, () => {
      console.log('直播流加载完毕（主播下播）')
      handleStreamEnded()
    })

    videoRef.value.volume = volume.value / 100
  } else {
    message.error('您的浏览器不支持直播播放')
  }
}

// 停止播放器
const destroyPlayer = () => {
  if (player) {
    player.pause()
    player.unload()
    player.detachMediaElement()
    player.destroy()
    player = null
  }
}

// 直播流断开处理（主播下播）
const handleStreamEnded = () => {
  if (streamEnded.value) return
  streamEnded.value = true
  room.value.status = 2
  destroyPlayer()
}

// 音量控制
watch(volume, (val) => {
  if (videoRef.value) {
    videoRef.value.volume = val / 100
  }
})

const toggleMute = () => {
  isMuted.value = !isMuted.value
  if (videoRef.value) {
    videoRef.value.muted = isMuted.value
  }
}

// 全屏
const toggleFullscreen = () => {
  if (!videoWrapperRef.value) return
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    videoWrapperRef.value.requestFullscreen()
  }
}

// 关注
const toggleFollow = () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  isFollowed.value = !isFollowed.value
  message.success(isFollowed.value ? '已关注' : '已取消关注')
}

const copyText = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    message.success('已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败，请手动复制')
  })
}

// 添加弹幕到播放器覆盖层
const addDanmaku = (text, color = '#fff') => {
  while (visibleDanmaku.value.length >= MAX_FLOATING_DANMAKU) {
    visibleDanmaku.value.shift()
  }
  const danmaku = {
    id: danmakuId++,
    text,
    color,
    top: Math.random() * 260 + 20,
    speed: Math.random() * 3 + 5
  }
  visibleDanmaku.value.push(danmaku)
  setTimeout(() => {
    const idx = visibleDanmaku.value.findIndex(d => d.id === danmaku.id)
    if (idx !== -1) visibleDanmaku.value.splice(idx, 1)
  }, 8000)
}

// 显示聊天消息
const displayChatMessage = (msg) => {
  chatMessages.value.push({
    name: msg.nickName || '匿名',
    text: msg.text,
    badge: null,
    nameColor: '#FB7299'
  })
  if (chatMessages.value.length > 200) {
    chatMessages.value.splice(0, chatMessages.value.length - 200)
  }
  nextTick(() => {
    if (chatListRef.value) {
      chatListRef.value.scrollTop = chatListRef.value.scrollHeight
    }
  })
}

// 处理后端推送的弹幕消息
const handleBarrageMessage = (payload) => {
  if (payload.type === 'history') {
    if (payload.messages && Array.isArray(payload.messages)) {
      payload.messages.forEach(msg => displayChatMessage(msg))
    }
  } else if (payload.type === 'barrage') {
    displayChatMessage(payload)
    addDanmaku(payload.text, payload.color)
  }
}

// 建立 WebSocket 连接
const connectWebSocket = (roomId) => {
  if (stompClient && stompClient.active) return

  stompClient = new Client({
    webSocketFactory: () => new SockJS('http://localhost:8123/ws'),
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    onConnect: () => {
      console.log('WebSocket 已连接')
      stompClient.subscribe(`/topic/live.barrage.${roomId}`, (message) => {
        try {
          const payload = JSON.parse(message.body)
          handleBarrageMessage(payload)
        } catch (e) {
          console.error('解析弹幕消息失败', e)
        }
      })
      stompClient.publish({
        destination: '/app/live.join',
        body: JSON.stringify({ roomId })
      })
    },
    onStompError: (frame) => {
      console.error('WebSocket 错误:', frame.headers['message'])
    }
  })

  stompClient.activate()
}

// 断开 WebSocket 连接
const disconnectWebSocket = () => {
  if (stompClient) {
    stompClient.deactivate()
    stompClient = null
  }
}

// 发送聊天/弹幕
const sendChat = () => {
  if (!chatInput.value.trim()) return
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (room.value.status !== 1) {
    message.info('主播还未开播，弹幕将在开播后显示')
    // 仍然允许发送到聊天面板（本地显示）
    const text = chatInput.value.trim()
    chatInput.value = ''
    displayChatMessage({
      nickName: userStore.userInfo?.nickName || '匿名',
      text: text
    })
    return
  }
  if (!stompClient || !stompClient.active) {
    message.warning('连接已断开，请刷新页面')
    return
  }

  const text = chatInput.value.trim()
  chatInput.value = ''

  const userInfo = userStore.userInfo
  stompClient.publish({
    destination: '/app/live.barrage',
    body: JSON.stringify({
      roomId: room.value.id,
      text,
      color: '#FFFFFF',
      nickName: userInfo?.nickName || '匿名',
      avatar: userInfo?.avatar || ''
    })
  })
}

// 获取房间信息并初始化
const initRoom = async () => {
  const roomId = route.params.id
  if (!roomId) {
    message.error('直播间不存在')
    router.push('/live')
    return
  }

  try {
    const res = await getLiveRoom(roomId)
    room.value = { ...room.value, ...res }

    // 如果正在直播，获取拉流地址
    if (room.value.status === 1) {
      try {
        const streamRes = await getStreamUrl(roomId)
        if (streamRes?.flv) {
          await initPlayer(streamRes.flv)
        }
      } catch (e) {
        console.error('获取拉流地址失败', e)
      }

      connectWebSocket(roomId)
    } else {
      // 未开播时也建立 WebSocket 连接，让观众可以聊天
      connectWebSocket(roomId)
    }

  } catch (e) {
    console.error('获取直播间信息失败', e)
    message.error('直播间不存在')
    router.push('/live')
  }
}

onMounted(() => {
  initRoom()
})

onBeforeUnmount(() => {
  destroyPlayer()
  disconnectWebSocket()
})
</script>

<style scoped>
.live-detail {
  display: flex;
  gap: var(--space-4);
  max-width: 1400px;
  margin: 0 auto;
  height: calc(100vh - var(--navbar-height) - 48px);
}

/* ===== 播放器区域 ===== */
.player-section {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* 房间顶部信息栏 */
.room-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
}

.room-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.room-avatar-wrap {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid var(--color-primary);
  box-shadow: 0 2px 8px rgba(251, 114, 153, 0.2);
}

.room-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.room-header-info {
  min-width: 0;
}

.room-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.room-subtitle {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.host-label {
  font-size: 12px;
  color: var(--text-placeholder);
}

.host-name {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.tag-live {
  background: rgba(251, 114, 153, 0.12);
  color: #fb7299;
}

.tag-live .tag-dot {
  width: 5px;
  height: 5px;
  background: #fb7299;
  border-radius: 50%;
  animation: tagPulse 1.5s ease-in-out infinite;
}

.tag-offline {
  background: var(--bg-hover);
  color: var(--text-placeholder);
}

@keyframes tagPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* 播放器容器 */
.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #0a0a0f;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* ===== 未开播遮罩 — 匹配 B站风格 ===== */
.offline-overlay {
  background: #0d0d14;
}

.offline-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.offline-icon-wrap {
  position: relative;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.offline-icon-wrap::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%);
}

.offline-camera {
  opacity: 0.7;
  filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
}

.offline-text {
  color: rgba(255, 255, 255, 0.45);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0.5px;
}

/* 已下播遮罩 */
.stream-ended {
  background: #0a0a0f;
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.ended-text {
  font-size: 22px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
}

.ended-sub {
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.35);
}

/* 弹幕层 */
.danmaku-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.danmaku-item {
  position: absolute;
  right: -300px;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 500;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  animation: danmakuScroll linear forwards;
  will-change: transform;
}

@keyframes danmakuScroll {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100vw - 300px)); }
}

/* 播放器控制栏 */
.player-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}

.controls-left,
.controls-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ctrl-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: var(--radius-full);
  transition: background 0.2s ease;
}

.ctrl-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.volume-slider {
  width: 80px;
  height: 3px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-full);
  outline: none;
  cursor: pointer;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
}

.live-label {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: var(--color-primary);
  color: white;
  font-size: var(--font-size-xs);
  font-weight: 700;
  border-radius: var(--radius-sm);
  letter-spacing: 0.5px;
}

.live-dot {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  animation: livePulse 1.5s ease-in-out infinite;
}

@keyframes livePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* 推流设置面板 */
.stream-setup-panel {
  margin-top: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFF0F3 100%);
  border: 1px solid rgba(251, 114, 153, 0.2);
  border-radius: var(--radius-lg);
}

.stream-setup-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-primary);
}

.stream-setup-fields {
  display: flex;
  gap: 16px;
}

.stream-setup-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stream-setup-item label {
  font-size: var(--font-size-xs);
  font-weight: 500;
  color: var(--text-secondary);
}

.stream-copy-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stream-copy-row code {
  flex: 1;
  padding: 8px 12px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
  color: var(--text-primary);
  font-family: 'Consolas', 'Monaco', monospace;
  word-break: break-all;
  line-height: 1.4;
  min-width: 0;
}

.copy-btn-sm {
  padding: 8px 12px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
  color: var(--color-primary);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.25s ease;
}

.copy-btn-sm:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-muted);
}

/* 房间信息 */
.room-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
}

.room-info-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.room-info-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid var(--color-primary);
}

.room-info-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.room-meta {
  min-width: 0;
}

.room-info-title {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.room-author {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
}

.author-name {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-weight: 500;
}

.room-id {
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
}

.room-info-right {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
}

.room-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.btn-follow {
  padding: 8px 24px;
  border: 1px solid var(--color-primary);
  background: transparent;
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.25s ease;
}

.btn-follow:hover {
  background: var(--color-primary-muted);
}

.btn-follow.followed {
  background: var(--bg-hover);
  border-color: var(--border-color);
  color: var(--text-secondary);
}

/* ===== 聊天面板 ===== */
.chat-section {
  width: 340px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.chat-header {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
}

.chat-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.chat-tab {
  padding: 6px 16px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.25s ease;
}

.chat-tab.active {
  background: var(--color-primary-muted);
  color: var(--color-primary);
}

/* 系统提示 */
.system-notice {
  padding: 10px 16px;
  background: rgba(251, 114, 153, 0.04);
  border-bottom: 1px solid var(--border-color);
}

.system-notice p {
  font-size: 11px;
  color: var(--color-primary);
  line-height: 1.6;
  margin: 0;
  opacity: 0.8;
}

/* 聊天消息 */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
}

.chat-msg {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 4px 0;
  font-size: var(--font-size-sm);
  line-height: 1.6;
  word-break: break-all;
}

.msg-badge {
  padding: 1px 6px;
  background: var(--color-primary);
  color: white;
  font-size: 10px;
  font-weight: 600;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.msg-name {
  font-weight: 500;
  flex-shrink: 0;
}

.msg-text {
  color: var(--text-primary);
}

.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  gap: 8px;
}

.chat-empty p {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.chat-empty span {
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
}

/* 弹幕输入区 */
.chat-input-area {
  padding: 12px 16px;
  border-top: 1px solid var(--border-color);
}

.danmaku-toggle {
  margin-bottom: 8px;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  cursor: pointer;
}

.toggle-input {
  display: none;
}

.toggle-switch {
  position: relative;
  width: 32px;
  height: 18px;
  background: var(--border-color);
  border-radius: var(--radius-full);
  transition: background 0.25s ease;
}

.toggle-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  background: white;
  border-radius: 50%;
  transition: transform 0.25s ease;
}

.toggle-input:checked + .toggle-switch {
  background: var(--color-primary);
}

.toggle-input:checked + .toggle-switch::after {
  transform: translateX(14px);
}

.chat-input-wrapper {
  display: flex;
  gap: 8px;
}

.chat-input {
  flex: 1;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  background: var(--bg-secondary);
  outline: none;
  transition: border-color 0.25s ease;
}

.chat-input:focus {
  border-color: var(--color-primary);
}

.chat-send-btn {
  padding: 0 16px;
  height: 36px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  transition: background 0.25s ease;
}

.chat-send-btn:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.chat-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ===== 响应式 ===== */
@media (max-width: 1024px) {
  .live-detail {
    flex-direction: column;
    height: auto;
  }

  .chat-section {
    width: 100%;
    max-height: 400px;
  }
}

@media (max-width: 768px) {
  .room-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .room-info-right {
    width: 100%;
    justify-content: space-between;
  }

  .stream-setup-fields {
    flex-direction: column;
  }

  .room-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .settings-btn {
    align-self: flex-end;
  }
}
</style>
