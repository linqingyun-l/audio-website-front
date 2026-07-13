<template>
  <div class="detail-page">
    <div class="detail-container" v-if="audio">

      <!-- ==================== 左侧主内容区 ==================== -->
      <article class="detail-main">

        <!-- 视频信息（播放器上方） -->
        <section class="video-info-section">
          <h1 class="video-title">{{ audio.title }}</h1>
          <div class="video-meta-row">
            <span class="meta-item">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              {{ formatCount(audio.playCount) }} 播放
            </span>
            <span class="meta-item">{{ formatDate(audio.createTime) }}</span>
            <span class="meta-item meta-warning">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
              </svg>
              未经作者授权，禁止转载
            </span>
          </div>
        </section>

        <!-- 播放器区域 -->
        <section class="player-section">
          <div class="player-wrapper">
            <div class="player-screen">
              <!-- 视频播放器 -->
              <video ref="videoRef" @timeupdate="onTimeUpdate" @ended="onEnded"
                @loadedmetadata="onLoaded" preload="metadata" class="player-video"
                v-show="videoUrl" />
              <!-- 封面（视频未加载时显示） -->
              <img v-if="!videoUrl" :src="audio.cover || defaultCover" :alt="audio.title" class="player-poster" />
              <!-- 播放按钮覆盖层 -->
              <div class="player-play-overlay" @click="togglePlay" v-show="!isPlaying">
                <div class="player-play-btn">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
              <!-- 弹幕层 -->
              <VueDanmaku
                v-if="barrageEnabled"
                class="danmaku-layer"
                :danmus="visibleDanmus"
                :channels="0"
                :speeds="140"
                :top="4"
                :right="10"
                :isSuspend="true"
              >
                <template #danmu="{ danmu }">
                  <span :style="{ color: danmu.color || '#fff', opacity: danmu.opacity ?? 1, textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }">{{ danmu.text }}</span>
                </template>
              </VueDanmaku>
              <!-- 底部控制条 -->
              <div class="player-controls">
                <div class="player-progress"
                  ref="progressRef"
                  @mousedown="onProgressMouseDown"
                  @mousemove="onProgressHover"
                  @mouseleave="onProgressLeave">
                  <div class="progress-bar" :style="{ width: progressPercent + '%' }">
                    <div class="progress-thumb"></div>
                  </div>
                  <div class="progress-hover-time" v-show="hoverTimeText" :style="{ left: hoverTimeLeft + 'px' }">{{ hoverTimeText }}</div>
                </div>
                <div class="controls-left">
                  <button class="ctrl-btn" @click="togglePlay">
                    <svg v-if="!isPlaying" viewBox="0 0 24 24" width="20" height="20" fill="white">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="white">
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                    </svg>
                  </button>
                  <span class="time-display">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
                </div>
                <div class="controls-right">
                  <button class="ctrl-btn" @click="toggleFullscreen">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
                      <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 弹幕输入栏 + 操作按钮（合并在播放器下方） -->
        <section class="player-bottom-bar">
          <!-- 弹幕信息 -->
          <div class="danmaku-row">
            <span class="danmaku-info">{{ onlineCount || 1 }}人正在看，已装填 {{ allBarrages.length }} 条弹幕</span>
            <div class="danmaku-input-wrap">
              <input type="text" class="danmaku-input" :placeholder="barrageEnabled ? '发条友善的弹幕见证当下' : '弹幕已关闭'" v-model="barrageInput"
                :disabled="!barrageEnabled" @keyup.enter="submitBarrage" />
              <button class="danmaku-send" @click="submitBarrage" :disabled="!barrageEnabled">发送</button>
              <button class="danmaku-settings-btn" @click.stop="toggleDanmakuSettings" :title="showDanmakuSettings ? '关闭设置' : '弹幕设置'">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                </svg>
              </button>
              <button class="danmaku-toggle" :class="{ off: !barrageEnabled }" @click="toggleBarrage" :title="barrageEnabled ? '关闭弹幕' : '开启弹幕'">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z"/>
                </svg>
              </button>

              <!-- 弹幕设置面板 -->
              <div class="danmaku-settings-panel" v-if="showDanmakuSettings" @click.stop>
                <!-- 字号 -->
                <div class="settings-section">
                  <div class="settings-label">字号</div>
                  <div class="settings-options">
                    <button class="settings-option" :class="{ active: barrageFontSize === 'small' }" @click="barrageFontSize = 'small'">小</button>
                    <button class="settings-option" :class="{ active: barrageFontSize === 'standard' }" @click="barrageFontSize = 'standard'">标准</button>
                  </div>
                </div>

                <!-- 模式 -->
                <div class="settings-section">
                  <div class="settings-label">模式</div>
                  <div class="settings-options mode-options">
                    <button class="settings-option mode-btn" :class="{ active: barrageMode === 'scroll' }" @click="barrageMode = 'scroll'">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <path d="M4 15h16v-2H4v2zm0 4h16v-2H4v2zm0-8h16V9H4v2zm0-6v2h16V5H4z"/>
                      </svg>
                      <span>滚动</span>
                    </button>
                    <button class="settings-option mode-btn" :class="{ active: barrageMode === 'top' }" @click="barrageMode = 'top'">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <path d="M4 4h16v2H4V4zm0 4h16v2H4V8zm0 4h16v2H4v-2z"/>
                      </svg>
                      <span>顶部</span>
                    </button>
                    <button class="settings-option mode-btn" :class="{ active: barrageMode === 'bottom' }" @click="barrageMode = 'bottom'">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <path d="M4 14h16v2H4v-2zm0 4h16v2H4v-2zm0-8h16V8H4v2zm0-6v2h16V4H4z"/>
                      </svg>
                      <span>底部</span>
                    </button>
                  </div>
                </div>

                <!-- 颜色 -->
                <div class="settings-section">
                  <div class="settings-label">颜色</div>
                  <div class="color-picker-area">
                    <div class="color-input-row">
                      <input type="text" class="color-hex-input" v-model="barrageColor" @input="validateColor" placeholder="#FFFFFF" />
                      <div class="color-preview" :style="{ backgroundColor: barrageColor }"></div>
                    </div>
                    <div class="color-presets">
                      <button v-for="color in presetColors" :key="color" class="color-preset-btn" :style="{ backgroundColor: color }" @click="barrageColor = color" :class="{ active: barrageColor === color }"></button>
                    </div>
                  </div>
                </div>

                <!-- 大会员专属颜色 -->
                <div class="settings-section vip-section">
                  <div class="settings-label">大会员专属颜色</div>
                  <div class="color-presets vip-colors">
                    <button class="color-preset-btn vip-btn" :style="{ backgroundColor: '#FB7299' }" @click="barrageColor = '#FB7299'" :class="{ active: barrageColor === '#FB7299' }"></button>
                    <button class="color-preset-btn vip-btn" :style="{ backgroundColor: '#FFD700' }" @click="barrageColor = '#FFD700'" :class="{ active: barrageColor === '#FFD700' }"></button>
                  </div>
                </div>

                <!-- 透明度 -->
                <div class="settings-section">
                  <div class="settings-label">透明度</div>
                  <div class="opacity-slider-wrap">
                    <input type="range" class="opacity-slider" v-model.number="barrageOpacity" min="0" max="1" step="0.1" />
                    <span class="opacity-value">{{ Math.round(barrageOpacity * 100) }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-row">
            <button class="action-item" :class="{ active: isLiked }" @click="handleLike">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path
                  d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
              </svg>
              <span>{{ formatCount(audio.likeCount) }}</span>
            </button>
            <div class="coin-wrapper" @mouseleave="showCoinPopover = false">
              <button class="action-item" :class="{ active: coinCount > 0 }" @click="handleCoinClick">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                <span>{{ formatCount(audio.coinCount || 0) }}</span>
              </button>
              <!-- 投币选择弹窗 -->
              <div class="coin-popover" v-if="showCoinPopover">
                <div class="coin-popover-title">投币</div>
                <div class="coin-popover-options">
                  <button
                    class="coin-option"
                    @click="handleCoinSelect(1)"
                    :disabled="coinCount >= 2"
                    :class="{ disabled: coinCount >= 2 }"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                    <span>投 1 个币</span>
                  </button>
                  <button
                    class="coin-option"
                    @click="handleCoinSelect(2)"
                    :disabled="coinCount >= 1"
                    :class="{ disabled: coinCount >= 1 }"
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                    <span>投 2 个币</span>
                  </button>
                </div>
                <div class="coin-popover-tip">剩余硬币：{{ userStore.userInfo?.currentIconCount || 0 }}</div>
              </div>
            </div>
            <button class="action-item" :class="{ active: isCollected }" @click="handleCollect">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
              <span>{{ formatCount(audio.collectCount) }}</span>
            </button>
            <button class="action-item" @click="handleShare">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path
                  d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
              </svg>
              <span>分享</span>
            </button>
            <div class="action-right">
              <button class="action-more">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path
                    d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        <!-- 标签 -->
        <section class="tags-section" v-if="audio.tags?.length">
          <div class="video-tags">
            <span v-for="tag in audio.tags" :key="tag" class="tag-chip">{{ tag }}</span>
          </div>
        </section>

        <!-- 简介 -->
        <section class="desc-section">
          <div class="desc-header" @click="descExpanded = !descExpanded">
            <span class="desc-label">简介</span>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="desc-arrow"
              :class="{ expanded: descExpanded }">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
            </svg>
          </div>
          <div class="desc-body" v-show="descExpanded">
            <p v-if="audio.description">{{ audio.description }}</p>
            <p v-else class="desc-empty">暂无简介</p>
          </div>
        </section>

        <!-- 评论区 -->
        <section class="comment-section">
          <div class="comment-header">
            <span class="comment-count">评论 {{ audio.commentCount || 0 }}</span>
            <div class="comment-sort">
              <button class="sort-btn" :class="{ active: commentSort === 'hot' }"
                @click="commentSort = 'hot'">最热</button>
              <span class="sort-divider">|</span>
              <button class="sort-btn" :class="{ active: commentSort === 'new' }"
                @click="commentSort = 'new'">最新</button>
            </div>
          </div>

          <!-- 评论输入 -->
          <div class="comment-input-area">
            <div class="comment-input-box">
              <!-- 回复目标提示 -->
              <div v-if="replyTarget" class="reply-hint">
                <span>回复 {{ replyTarget.nickName }}：</span>
                <button class="reply-cancel" @click="cancelReply">取消</button>
              </div>
              <input type="text" class="comment-input"
                :placeholder="!barrageEnabled ? '评论已关闭' : (replyTarget ? `回复 ${replyTarget.nickName}...` : '轻轻敲醒沉睡的心灵，快来发送一条友好的评论吧')"
                v-model="commentText"
                :disabled="!barrageEnabled"
                @keyup.enter="submitComment" />
              <!-- 图片预览 -->
              <div v-if="commentImgPreview" class="comment-img-preview">
                <img :src="commentImgPreview" alt="评论图片" />
                <button class="comment-img-remove" @click="removeCommentImg">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
                <span v-if="commentImgUploading" class="comment-img-loading">上传中...</span>
              </div>
            </div>
            <!-- 评论工具栏 -->
            <div class="comment-toolbar">
              <button class="toolbar-btn" title="图片" @click="triggerCommentImgUpload" :disabled="commentImgUploading || !barrageEnabled">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>
              </button>
              <input ref="commentImgInput" type="file" accept="image/*" style="display:none" @change="onCommentImgSelected" />
              <button class="comment-submit-btn" @click="submitComment" :disabled="commentImgUploading || !barrageEnabled">发布</button>
            </div>
          </div>

          <!-- 评论列表 -->
          <ul class="comment-list">
            <li v-for="comment in comments" :key="comment.commentId" class="comment-item">
              <div class="comment-avatar">
                <img :src="comment.avatar || defaultAvatar" :alt="comment.nickName" />
              </div>
              <div class="comment-body">
                <div class="comment-user-row">
                  <span class="comment-username">{{ comment.nickName }}</span>
                  <span class="comment-badge" v-if="comment.topType === 1">置顶</span>
                  <span class="comment-badge up" v-if="comment.userId === audio.videoUserId">UP</span>
                </div>
                <p class="comment-text">{{ comment.content }}</p>
                <div v-if="comment.imgPath" class="comment-img">
                  <img :src="comment.imgPath" alt="评论图片" @click="previewCommentImg(comment.imgPath)" />
                </div>
                <div class="comment-footer">
                  <span class="comment-time">{{ formatDate(comment.postTime) }}</span>
                  <div class="comment-actions">
                    <button class="comment-act" :class="{ active: comment.isLiked }"
                      @click="toggleCommentLike(comment)">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path
                          d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
                      </svg>
                      <span v-if="comment.likeCount">{{ comment.likeCount }}</span>
                    </button>
                    <button class="comment-act dislike" :class="{ active: comment.isDisliked }"
                      @click="toggleCommentDislike(comment)">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path
                          d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z" />
                      </svg>
                      <span v-if="comment.hateCount">{{ comment.hateCount }}</span>
                    </button>
                    <button class="comment-act" @click="replyToComment(comment)">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                      </svg>
                      回复
                    </button>
                    <!-- 置顶/取消置顶按钮（仅视频UP主可见） -->
                    <button v-if="userStore.isLoggedIn && userStore.userInfo?.userId === audio.videoUserId"
                      class="comment-act top-btn" :class="{ active: comment.topType === 1 }"
                      @click="handleTopComment(comment)" :title="comment.topType === 1 ? '取消置顶' : '置顶评论'">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                      </svg>
                      {{ comment.topType === 1 ? '取消置顶' : '置顶' }}
                    </button>
                  </div>
                </div>

                <!-- 子评论（回复） -->
                <div v-if="comment.children && comment.children.length" class="reply-list">
                  <div v-for="reply in comment.children" :key="reply.commentId" class="reply-item">
                    <div class="reply-avatar">
                      <img :src="reply.avatar || defaultAvatar" :alt="reply.nickName" />
                    </div>
                    <div class="reply-body">
                      <div class="reply-user-row">
                        <span class="reply-username">{{ reply.nickName }}</span>
                        <span class="reply-badge up" v-if="reply.userId === audio.videoUserId">UP</span>
                        <template v-if="reply.replyUserId && reply.replyUserId !== reply.userId">
                          <span class="reply-sep">回复</span>
                          <span class="reply-target-name">{{ findNickNameByUserId(reply.replyUserId) || '该用户' }}</span>
                        </template>
                      </div>
                      <p class="reply-text">{{ formatCommentContent(reply) }}</p>
                      <div v-if="reply.imgPath" class="comment-img">
                        <img :src="reply.imgPath" alt="评论图片" @click="previewCommentImg(reply.imgPath)" />
                      </div>
                      <div class="reply-footer">
                        <span class="reply-time">{{ formatDate(reply.postTime) }}</span>
                        <div class="reply-actions">
                          <button class="comment-act" :class="{ active: reply.isLiked }"
                            @click="toggleCommentLike(reply)">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                              <path
                                d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
                            </svg>
                            <span v-if="reply.likeCount">{{ reply.likeCount }}</span>
                          </button>
                          <button class="comment-act dislike" :class="{ active: reply.isDisliked }"
                            @click="toggleCommentDislike(reply)">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                              <path
                                d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z" />
                            </svg>
                            <span v-if="reply.hateCount">{{ reply.hateCount }}</span>
                          </button>
                          <button class="comment-act" @click="replyToComment(reply)">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                            </svg>
                            回复
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>

          <!-- 空状态 -->
          <div v-if="comments.length === 0" class="comment-empty">
            还没有评论，快来抢沙发吧~
          </div>
        </section>
      </article>

      <!-- ==================== 右侧边栏 ==================== -->
      <aside class="detail-sidebar">

        <!-- UP主信息卡 -->
        <div class="author-card">
          <div class="author-top">
            <div class="author-avatar" @click="goToUser(audio.authorId)">
              <img :src="audio.authorAvatar || defaultAvatar" :alt="audio.author" />
            </div>
            <div class="author-info">
              <span class="author-name" @click="goToUser(audio.authorId)">{{ audio.author }}</span>
              <span class="author-desc">干货资料已备好，来个三连加关注，系统自动给你发哦~</span>
            </div>
          </div>
          <div class="author-stats">
            <span class="author-stat"><strong>{{ authorFocusCount }}</strong> 粉丝</span>
            <span class="author-stat"><strong>{{ upVideoCount }}</strong> 视频</span>
          </div>
          <button class="follow-btn" :class="{ 'follow-btn-active': isFollowed }" @click="handleFollow">
            <!-- 已关注：显示勾 -->
            <svg v-if="isFollowed" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            <!-- 未关注：显示加号 -->
            <svg v-else viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
            {{ isFollowed ? '已关注' : '关注' }}
          </button>
        </div>

        <!-- 分集栏 -->
        <div class="episode-sidebar" v-if="episodeList.length > 1">
          <div class="episode-sidebar-header">
            <span class="episode-sidebar-title">分集列表</span>
            <span class="episode-sidebar-count">{{ episodeList.length }}P</span>
          </div>
          <div class="episode-sidebar-list">
            <div
              v-for="(ep, index) in episodeList"
              :key="ep.fileId"
              class="episode-sidebar-item"
              :class="{ active: ep.fileId === currentFileId }"
              @click="switchEpisode(ep)"
            >
              <span class="episode-sidebar-index">{{ index + 1 }}</span>
              <div class="episode-sidebar-info">
                <span class="episode-sidebar-name">{{ ep.fileName || `P${index + 1}` }}</span>
              </div>
              <span class="episode-sidebar-duration" v-if="ep.duration">{{ formatDuration(ep.duration) }}</span>
            </div>
          </div>
        </div>

        <!-- 相关推荐 -->
        <div class="recommend-section">
          <h3 class="sidebar-title">相关推荐</h3>
          <ul class="recommend-list">
            <li v-for="item in relatedAudios" :key="item.id" class="recommend-item" @click="goToDetail(item.id)">
              <div class="recommend-cover">
                <img :src="item.cover || defaultCover" :alt="item.title" loading="lazy" />
                <span class="recommend-duration">{{ formatDuration(item.duration) }}</span>
              </div>
              <div class="recommend-info">
                <h4 class="recommend-title">{{ item.title }}</h4>
                <span class="recommend-author">{{ item.author }}</span>
                <span class="recommend-plays">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {{ formatCount(item.playCount) }}
                </span>
              </div>
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- 加载状态 -->
    <div v-else-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
        <path
          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
      <p>加载失败，请稍后重试</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { getVideoById, getVideoBatch, getHotVideo, getVideoByCategory, getVideoBarrage, addVideoBarrage, updateVideoInteraction, getApprovedVideoCount } from '@/api/video'
import { getVideoCommentList, addVideoComment, actionComment, topComment, getOnlineCount } from '@/api/comment'
import { getUserAction, addUserAction } from '@/api/userAction'
import { addUserFocus, cancelUserFocus, getUserFocusList } from '@/api/focus'
import { uploadCommentImg } from '@/api/upload'
import { useUserStore } from '@/stores/user'
import VueDanmaku from 'vue-danmaku'
import 'vue-danmaku/style.css'
import mpegts from 'mpegts.js'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const audio = ref(null)
const loading = ref(true)
const isPlaying = ref(false)
const isLiked = ref(false)
const isCollected = ref(false)
const isFollowed = ref(false)
const authorFocusCount = ref(0) // 作者粉丝数
const upVideoCount = ref(0) // UP过审视频总数
const coinCount = ref(0) // 用户投币数量 0/1/2
const showCoinPopover = ref(false) // 投币选择弹窗
const descExpanded = ref(true)
const commentText = ref('')
const commentSort = ref('hot')
const comments = ref([])
const commentTotal = ref(0)
const commentPage = ref(1)
const commentPageSize = 20
const replyTarget = ref(null) // { commentId, nickName } — 回复目标
const commentImgFile = ref(null)      // 待上传的图片文件
const commentImgPreview = ref('')     // 图片预览URL
const commentImgUploading = ref(false) // 图片上传中
const commentImgPath = ref('')        // 上传后返回的图片路径
const commentImgInput = ref(null)     // 文件input引用
const relatedAudios = ref([])
const videoRef = ref(null)
const progressRef = ref(null)
const videoUrl = ref('')
const currentTime = ref(0)
const duration = ref(0)
let player = null

// 分集相关
const episodeList = ref([])
const currentFileId = ref(null)

// 进度条拖拽相关
const isDragging = ref(false)
const hoverTimeText = ref('')
const hoverTimeLeft = ref(0)

const onProgressHover = (e) => {
  if (isDragging.value) return
  const rect = progressRef.value.getBoundingClientRect()
  const pos = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
  const percent = pos / rect.width
  const time = percent * duration.value
  hoverTimeText.value = formatTime(time)
  hoverTimeLeft.value = pos
}

const onProgressLeave = () => {
  if (!isDragging.value) {
    hoverTimeText.value = ''
  }
}

const onProgressMouseDown = (e) => {
  isDragging.value = true
  seekToPosition(e)
  document.addEventListener('mousemove', onDragMove)
  document.addEventListener('mouseup', onDragEnd)
}

const onDragMove = (e) => {
  if (!isDragging.value) return
  seekToPosition(e)
}

const onDragEnd = () => {
  isDragging.value = false
  hoverTimeText.value = ''
  document.removeEventListener('mousemove', onDragMove)
  document.removeEventListener('mouseup', onDragEnd)
}

const seekToPosition = (e) => {
  if (!progressRef.value || !player || !duration.value) return
  const rect = progressRef.value.getBoundingClientRect()
  const pos = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
  const percent = pos / rect.width
  const seekTime = percent * duration.value
  player.currentTime = seekTime
  currentTime.value = seekTime
}

// 在线人数相关
const onlineCount = ref(0)
let onlineTimer = null // 轮询定时器

// 生成或获取设备ID（持久化到 localStorage）
const getDeviceId = () => {
  const key = 'audio_device_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem(key, id)
  }
  return id
}
const deviceId = getDeviceId()

// 弹幕相关
const allBarrages = ref([])       // 所有弹幕数据（按时间排序）
const visibleDanmus = ref([])     // 当前显示的弹幕
const barrageEnabled = ref(true)  // 弹幕开关
const barrageColor = ref('#fff')  // 弹幕颜色
const barrageInput = ref('')      // 弹幕输入内容
const barrageFontSize = ref('standard')  // 弹幕字号
const barrageMode = ref('scroll')  // 弹幕模式
const barrageOpacity = ref(1)  // 弹幕透明度 (0-1)
const showDanmakuSettings = ref(false)  // 弹幕设置面板显示状态
let barrageIndex = 0              // 下一条待显示弹幕的索引

// 预设颜色
const presetColors = ref([
  '#FFFFFF', '#FF0000', '#FF7F00', '#FFFF00', '#00FF00',
  '#00FFFF', '#0000FF', '#9400D3', '#FF1493', '#FF69B4',
  '#8B4513', '#808080', '#000000', '#FFD700', '#FFA500',
  '#32CD32', '#1E90FF', '#9370DB', '#FF6347', '#DC143C'
])

const defaultCover = 'https://picsum.photos/300/300?random='
const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iMjAiIGZpbGw9IiNlZWUiLz48dGV4dCB4PSIyMCIgeT0iMjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5OTkiIGZvbnQtc2l6ZT0iMTQiPkE8L3RleHQ+PC9zdmc+'

const progressPercent = computed(() => {
  if (!duration.value) return 0
  return (currentTime.value / duration.value) * 100
})

const formatCount = (count) => {
  if (!count && count !== 0) return '0'
  if (count >= 10000) return (count / 10000).toFixed(1) + '万'
  return count.toString()
}

const formatTime = (seconds) => {
  if (!seconds) return '00:00'
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

const formatDuration = (seconds) => {
  if (!seconds) return ''
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  const sec = String(d.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}:${sec}`
}

const goToDetail = (id) => router.push(`/audio/${id}`)
const goToUser = (id) => router.push(`/user/${id}`)

const togglePlay = () => {
  if (!player) return
  if (isPlaying.value) {
    player.pause()
  } else {
    player.play()
  }
  isPlaying.value = !isPlaying.value
}

const onTimeUpdate = () => {
  if (videoRef.value) currentTime.value = videoRef.value.currentTime
  onTimeUpdateDanmaku()
}
const onLoaded = () => {
  if (videoRef.value && videoRef.value.duration && isFinite(videoRef.value.duration)) {
    duration.value = videoRef.value.duration
  }
}
const onEnded = () => {
  isPlaying.value = false
  // 视频结束时重置弹幕索引
  barrageIndex = 0
  visibleDanmus.value = []
}

const updateDuration = () => {
  if (videoRef.value && videoRef.value.duration && isFinite(videoRef.value.duration)) {
    duration.value = videoRef.value.duration
  }
}

const toggleFullscreen = () => {
  const el = document.querySelector('.player-screen')
  if (!el) return
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    el.requestFullscreen()
  }
}

// ==================== 在线人数 ====================

const fetchOnlineCount = async (fileId) => {
  try {
    const count = await getOnlineCount(fileId, deviceId)
    onlineCount.value = typeof count === 'number' ? count : 0
  } catch {
    // 静默失败
  }
}

const startOnlinePolling = (fileId) => {
  stopOnlinePolling()
  fetchOnlineCount(fileId)
  onlineTimer = setInterval(() => fetchOnlineCount(fileId), 5000)
}

const stopOnlinePolling = () => {
  if (onlineTimer) {
    clearInterval(onlineTimer)
    onlineTimer = null
  }
}

// ==================== 弹幕相关 ====================

const loadBarrages = async (videoId, fileId) => {
  try {
    const data = await getVideoBarrage(videoId, fileId)
    // 按时间排序（后端已排序，前端兜底）
    const list = (data || []).sort((a, b) => {
      const tA = a.time != null ? Number(a.time) : 0
      const tB = b.time != null ? Number(b.time) : 0
      return tA - tB
    })
    allBarrages.value = list
    barrageIndex = 0
    // 立即根据当前播放时间处理弹幕（视频未播放时 currentTime=0，time<=0 的弹幕会显示）
    onTimeUpdateDanmaku()
  } catch {
    allBarrages.value = []
  }
}

const onTimeUpdateDanmaku = () => {
  if (!barrageEnabled.value || !allBarrages.value.length) return
  const t = currentTime.value

  // 检测是否发生了回退（seek backwards）—— 如果当前时间比上一条弹幕时间还早，重置索引
  if (barrageIndex > 0) {
    const prevTime = Number(allBarrages.value[barrageIndex - 1].time || 0)
    if (t < prevTime) {
      // 回退：重新找到正确的起始位置
      barrageIndex = 0
      visibleDanmus.value = []
    }
  }

  // 将所有时间 <= 当前播放时间且尚未显示的弹幕加入可见列表
  const newDanmus = []
  while (barrageIndex < allBarrages.value.length) {
    const item = allBarrages.value[barrageIndex]
    const itemTime = item.time != null ? Number(item.time) : 0
    if (itemTime <= t) {
      newDanmus.push({
        text: item.text || '',
        color: item.color || '#fff',
        opacity: item.opacity ?? 1
      })
      barrageIndex++
    } else {
      break
    }
  }
  if (newDanmus.length) {
    // 必须用新数组替换，vue-danmaku v2 浅监听 danmus prop，push 不会触发更新
    visibleDanmus.value = [...visibleDanmus.value, ...newDanmus]
  }
}

const submitBarrage = async () => {
  const text = barrageInput.value.trim()
  if (!text) return
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  if (!barrageEnabled.value) {
    message.warning('该视频已关闭弹幕')
    return
  }

  // 根据模式设置mode值：0=滚动，1=顶部，2=底部
  const modeMap = { 'scroll': 0, 'top': 1, 'bottom': 2 }
  const mode = modeMap[barrageMode.value] || 0

  try {
    await addVideoBarrage({
      videoId: audio.value.videoId,
      fileId: audio.value.fileId,
      text,
      mode,
      color: barrageColor.value,
      opacity: barrageOpacity.value,
      time: currentTime.value || 0
    })
    // 立即在屏幕上显示（新数组替换，触发 vue-danmaku 更新）
    visibleDanmus.value = [...visibleDanmus.value, { text, color: barrageColor.value, mode, opacity: barrageOpacity.value }]
    // 同时加入全量列表以便后续重播
    allBarrages.value = [...allBarrages.value, {
      videoId: audio.value.videoId,
      fileId: audio.value.fileId,
      text,
      mode,
      color: barrageColor.value,
      opacity: barrageOpacity.value,
      time: currentTime.value || 0
    }]
    barrageInput.value = ''
    message.success('弹幕发送成功')
  } catch (e) {
    message.error(e.message || '弹幕发送失败')
  }
}

const toggleBarrage = async () => {
  const newValue = !barrageEnabled.value
  try {
    await updateVideoInteraction(audio.value.videoId, newValue ? 1 : 0)
    barrageEnabled.value = newValue
    if (barrageEnabled.value) {
      // 重新开启时，重置索引并清空可见列表，从当前时间重新加载弹幕
      visibleDanmus.value = []
      barrageIndex = 0
      nextTick(() => onTimeUpdateDanmaku())
    } else {
      visibleDanmus.value = []
    }
    message.success(barrageEnabled.value ? '弹幕已开启' : '弹幕已关闭')
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const toggleDanmakuSettings = () => {
  showDanmakuSettings.value = !showDanmakuSettings.value
}

const validateColor = (e) => {
  const value = e.target.value
  // 确保以#开头
  if (!value.startsWith('#')) {
    barrageColor.value = '#' + value.replace(/#/g, '')
  }
}

// 点击外部关闭设置面板
const handleClickOutside = (e) => {
  if (showDanmakuSettings.value && !e.target.closest('.danmaku-settings-panel') && !e.target.closest('.danmaku-settings-btn')) {
    showDanmakuSettings.value = false
  }
}

// 操作后同步：重新获取视频详情（权威计数）+ 用户操作状态
const syncAfterAction = async (videoId) => {
  try {
    // 重新获取视频详情，拿到后端更新后的权威计数
    const freshData = await getVideoById(videoId)
    if (freshData && audio.value) {
      audio.value.likeCount = freshData.likeCount || 0
      audio.value.collectCount = freshData.collectCount || 0
      audio.value.coinCount = freshData.coinCount || 0
    }
  } catch {
    // 获取失败，保持当前值
  }
  if (!userStore.isLoggedIn) return
  try {
    const data = await getUserAction(videoId)
    if (data) {
      isLiked.value = data.isLiked || false
      isCollected.value = data.isCollected || false
      coinCount.value = data.coinCount || 0
    }
  } catch {
    // 获取失败，保持当前值
  }
}

const handleLike = async () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  try {
    // 后端处理：有记录则切换/取消，无记录则新增
    // 前端只需发送 userId + videoId + actionType，不需要 actionCount
    await addUserAction({
      userId: userStore.userInfo?.userId,
      videoId: audio.value.videoId,
      actionType: 2 // 2=点赞
    })
    // 从后端重新获取操作状态，确保与后端一致
    await syncAfterAction(audio.value.videoId)
    message.success(isLiked.value ? '已点赞' : '取消点赞')
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const handleCollect = async () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  try {
    // 后端处理：有记录则切换/取消，无记录则新增
    await addUserAction({
      userId: userStore.userInfo?.userId,
      videoId: audio.value.videoId,
      actionType: 3 // 3=收藏
    })
    await syncAfterAction(audio.value.videoId)
    message.success(isCollected.value ? '已收藏' : '取消收藏')
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const handleCoinClick = () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  // 已投2个币，不再弹出
  if (coinCount.value >= 2) {
    message.info('已经投过2个币了')
    return
  }
  // 切换投币弹窗
  showCoinPopover.value = !showCoinPopover.value
}

const handleCoinSelect = async (count) => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  showCoinPopover.value = false

  // 后端校验：不能给自己投币、不能重复投币、余额是否充足
  try {
    await addUserAction({
      userId: userStore.userInfo?.userId,
      videoId: audio.value.videoId,
      actionType: 4, // 4=投币
      actionCount: count
    })
    await syncAfterAction(audio.value.videoId)
    message.success(`投币成功，已投 ${coinCount.value} 个币`)
  } catch (e) {
    message.error(e.message || '投币失败')
  }
}

const handleShare = () => message.info('分享功能开发中')

const submitComment = async () => {
  const text = commentText.value.trim()
  if (!text && !commentImgPath.value) return
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value) return
  if (!barrageEnabled.value) {
    message.warning('该视频已关闭评论')
    return
  }
  if (text.length > 500) {
    message.warning('评论内容不能超过500字')
    return
  }
  if (commentImgUploading.value) {
    message.warning('图片上传中，请稍候')
    return
  }
  try {
    await addVideoComment({
      videoId: audio.value.videoId,
      context: text,
      replayCommentId: replyTarget.value?.commentId || null,
      imgPath: commentImgPath.value || undefined
    })
    commentText.value = ''
    replyTarget.value = null
    removeCommentImg()
    message.success('评论成功')
    // 本地更新评论计数
    if (audio.value) {
      audio.value.commentCount = (audio.value.commentCount || 0) + 1
    }
    // 重新加载评论列表
    await loadComments()
  } catch (e) {
    message.error(e.message || '评论失败')
  }
}

const toggleCommentLike = async (comment) => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  try {
    // actionType: 0=点赞，后端为 toggle 逻辑
    await actionComment(comment.commentId, 0)
    await loadComments()
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const toggleCommentDislike = async (comment) => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  try {
    // actionType: 1=踩，后端为 toggle 逻辑
    await actionComment(comment.commentId, 1)
    await loadComments()
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const handleTopComment = async (comment) => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  try {
    await topComment(comment.commentId)
    message.success(comment.topType === 1 ? '已取消置顶' : '已置顶')
    await loadComments()
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

const replyToComment = (comment) => {
  replyTarget.value = { commentId: comment.commentId, nickName: comment.nickName }
  commentText.value = `@${comment.nickName} `
}

const cancelReply = () => {
  replyTarget.value = null
  commentText.value = ''
  removeCommentImg()
}

// ==================== 评论相关 ====================

// 评论图片上传
const triggerCommentImgUpload = () => {
  commentImgInput.value?.click()
}

const onCommentImgSelected = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  // 校验文件类型
  if (!file.type.startsWith('image/')) {
    message.warning('请选择图片文件')
    return
  }
  // 校验文件大小（最大5MB）
  if (file.size > 5 * 1024 * 1024) {
    message.warning('图片大小不能超过5MB')
    return
  }
  commentImgFile.value = file
  commentImgPreview.value = URL.createObjectURL(file)
  // 上传到服务器
  commentImgUploading.value = true
  try {
    const res = await uploadCommentImg(file)
    commentImgPath.value = res
  } catch (err) {
    message.error(err.message || '图片上传失败')
    removeCommentImg()
  } finally {
    commentImgUploading.value = false
    // 清空input，允许重复选择同一文件
    if (commentImgInput.value) commentImgInput.value.value = ''
  }
}

const removeCommentImg = () => {
  if (commentImgPreview.value) {
    URL.revokeObjectURL(commentImgPreview.value)
  }
  commentImgFile.value = null
  commentImgPreview.value = ''
  commentImgPath.value = ''
}

// 预览评论图片（新窗口打开）
const previewCommentImg = (imgPath) => {
  window.open(imgPath, '_blank')
}

// 根据userId查找评论者昵称（用于显示"回复 @xxx"）
const findNickNameByUserId = (userId) => {
  for (const c of comments.value) {
    if (c.userId === userId) return c.nickName
    if (c.children) {
      for (const child of c.children) {
        if (child.userId === userId) return child.nickName
      }
    }
  }
  return null
}

// 格式化评论内容：将 "@null" 替换为父评论的真实昵称
const formatCommentContent = (comment) => {
  if (!comment.content) return ''
  // 匹配 @null 后面跟着空格的情况（历史脏数据）
  if (comment.content.startsWith('@null ') && comment.pcommentId) {
    const parentNickName = findNickNameByUserId(
      comments.value.find(c => c.commentId === comment.pcommentId)?.userId
    )
    if (parentNickName) {
      return '@' + parentNickName + comment.content.slice(5) // 替换 "@null" 为 "@真实昵称"
    }
  }
  return comment.content
}

const loadComments = async () => {
  if (!audio.value) return
  try {
    const data = await getVideoCommentList({
      videoId: audio.value.videoId,
      orderType: commentSort.value === 'hot' ? 1 : 0,
      pageNum: commentPage.value,
      pageSize: commentPageSize
    })
    comments.value = data || []
  } catch {
    comments.value = []
  }
}

// 加载当前用户对视频的操作状态（点赞、投币、收藏）
const loadUserAction = async (videoId) => {
  if (!userStore.isLoggedIn) return
  try {
    const data = await getUserAction(videoId)
    if (data) {
      isLiked.value = data.isLiked || false
      isCollected.value = data.isCollected || false
      coinCount.value = data.coinCount || 0
    }
  } catch {
    // 未登录或获取失败，保持默认值
  }
}

// 检查当前用户是否已关注该作者
const checkFollowStatus = async (authorId) => {
  if (!userStore.isLoggedIn || !authorId) return
  try {
    const focusList = await getUserFocusList(userStore.userInfo.userId)
    if (Array.isArray(focusList)) {
      isFollowed.value = focusList.some(u => String(u.userId) === String(authorId))
    }
  } catch {
    // 获取失败，保持默认值
  }
}

// 关注/取消关注作者
const handleFollow = async () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    return
  }
  if (!audio.value || !audio.value.authorId) return
  // 不能关注自己
  if (String(userStore.userInfo.userId) === String(audio.value.authorId)) {
    message.warning('不能关注自己')
    return
  }
  try {
    const userId = userStore.userInfo.userId
    const focusUserId = audio.value.authorId
    if (isFollowed.value) {
      await cancelUserFocus(userId, focusUserId)
      authorFocusCount.value = Math.max(0, authorFocusCount.value - 1)
      message.success('已取消关注')
    } else {
      await addUserFocus(userId, focusUserId)
      authorFocusCount.value++
      message.success('关注成功')
    }
    isFollowed.value = !isFollowed.value
  } catch (e) {
    message.error(e.message || '操作失败')
  }
}

// 初始化播放器
const initPlayer = async (videoId, fileId) => {
  const tsUrl = `/api/video/getVideoTs?videoID=${String(videoId)}&fileId=${String(fileId)}`

  // 加载弹幕数据
  await loadBarrages(videoId, fileId)

  // 开始轮询在线人数
  startOnlinePolling(fileId)

  // 销毁旧播放器
  if (player) {
    player.destroy()
    player = null
  }

  // 等待 DOM 更新后初始化 mpegts.js
  videoUrl.value = 'init'
  await new Promise(r => setTimeout(r, 0))

  if (mpegts.isSupported()) {
    player = mpegts.createPlayer({
      type: 'mpegts',
      url: tsUrl,
      cors: true,
      hasAudio: true,
      hasVideo: true
    })
    player.attachMediaElement(videoRef.value)
    player.load()
    // 多种方式尝试获取时长
    player.on(mpegts.Events.MEDIA_INFO, (info) => {
      if (info.duration) duration.value = info.duration
    })
    player.on(mpegts.Events.STATISTICS_INFO, () => {
      updateDuration()
    })
    player.on(mpegts.Events.ERROR, (errorType, errorDetail) => {
      console.error('mpegts.js 错误:', errorType, errorDetail)
      message.warning('视频加载失败')
    })
    // native canplay 事件也尝试更新
    videoRef.value.addEventListener('canplay', updateDuration)
    videoRef.value.addEventListener('loadedmetadata', updateDuration)
    videoRef.value.addEventListener('durationchange', updateDuration)
  } else {
    message.warning('当前浏览器不支持视频播放')
  }
}

// 切换分集
const switchEpisode = async (episode) => {
  if (episode.fileId === currentFileId.value) return
  currentFileId.value = episode.fileId
  isPlaying.value = false
  currentTime.value = 0
  duration.value = 0
  barrageIndex = 0
  visibleDanmus.value = []
  await initPlayer(episode.videoId, episode.fileId)
}

const loadData = async () => {
  loading.value = true
  const id = route.params.id
  try {
    // 调用 GET /video/getVideoById 获取视频详情
    const data = await getVideoById(id)
    audio.value = {
      id: data.videoId || id,
      title: data.videoName || `音频标题 ${id}`,
      author: data.user?.nickName || '未知作者',
      authorId: data.user?.userId || data.userId,
      authorAvatar: data.user?.avatar || '',
      cover: data.videoCover || `${defaultCover}${id}`,
      description: data.introduction || '',
      tags: data.tags ? (typeof data.tags === 'string' ? data.tags.split(',') : data.tags) : [],
      likeCount: data.likeCount || 0,
      playCount: data.playCount || 0,
      collectCount: data.collectCount || 0,
      coinCount: data.coinCount || 0,
      danmuCount: data.danmuCount || 0,
      commentCount: data.commentCount || 0,
      duration: data.duration || 0,
      createTime: data.createTime || '',
      fileId: data.fileId || null,
      videoId: data.videoId || id,
      categoryId: data.categoryId || null
    }

    // 设置当前 fileId
    currentFileId.value = data.fileId || null

    // 初始化弹幕开关状态（interaction: 1=开启弹幕, 0=关闭弹幕）
    barrageEnabled.value = data.interaction !== 0

    // 加载分集列表
    try {
      const batchData = await getVideoBatch(data.videoId || id)
      episodeList.value = batchData || []
    } catch (e) {
      episodeList.value = []
    }

    // 加载当前用户对视频的操作状态
    await loadUserAction(data.videoId || id)

    // 作者粉丝数
    authorFocusCount.value = data.user?.focusCount || 0

    // UP过审视频总数
    try {
      upVideoCount.value = await getApprovedVideoCount(audio.value.authorId)
    } catch {
      upVideoCount.value = 0
    }

    // 检查关注状态
    await checkFollowStatus(audio.value.authorId)

    // 加载评论列表
    await loadComments()

    // 通过 getVideoTs 获取视频流（使用 mpegts.js 播放 TS 流）
    if (data.fileId && data.videoId) {
      await initPlayer(data.videoId, data.fileId)
    }

    // 加载相关推荐（优先同分类视频，不足时用热门视频补充）
    try {
      let recommendList = []
      if (audio.value.categoryId) {
        const categoryRes = await getVideoByCategory({ categoryId: audio.value.categoryId, pageNum: 1, pageSize: 10 })
        recommendList = (categoryRes?.records || [])
          .filter(v => String(v.videoId || v.id) !== String(id))
      }
      // 同分类不足6条时用热门视频补充
      if (recommendList.length < 6) {
        const hotRes = await getHotVideo({ pageNum: 1, pageSize: 10 })
        const hotList = (hotRes?.records || [])
          .filter(v => String(v.videoId || v.id) !== String(id))
          .filter(v => !recommendList.some(r => String(r.videoId) === String(v.videoId)))
        recommendList = [...recommendList, ...hotList]
      }
      relatedAudios.value = recommendList
        .slice(0, 6)
        .map(v => ({
          id: v.videoId,
          title: v.videoName || '',
          author: v.upInfo?.nickName || '',
          cover: v.videoCover || `${defaultCover}${v.videoId}`,
          playCount: v.playCount || 0,
          duration: v.duration || 0
        }))
    } catch {
      relatedAudios.value = []
    }
  } catch {
    audio.value = null
    relatedAudios.value = []
    comments.value = []
  }
  loading.value = false
}

// 切换评论排序时重新加载
watch(commentSort, () => {
  commentPage.value = 1
  loadComments()
})

// 监听路由参数变化，切换视频时重新加载数据
watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      loadData()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)

onMounted(() => {
  loadData()
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  stopOnlinePolling()
  if (player) {
    player.destroy()
    player = null
  }
  if (videoRef.value) {
    videoRef.value.removeEventListener('canplay', updateDuration)
    videoRef.value.removeEventListener('loadedmetadata', updateDuration)
    videoRef.value.removeEventListener('durationchange', updateDuration)
  }
  videoUrl.value = ''
  allBarrages.value = []
  visibleDanmus.value = []
  barrageIndex = 0
})
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: var(--bg-primary);
}

.detail-container {
  display: flex;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px 80px;
}

/* ==========================================================================
   左侧主内容区
   ========================================================================== */

.detail-main {
  flex: 1;
  min-width: 0;
}

/* ---------- 播放器 ---------- */
.player-section {
  margin-bottom: 0;
}

.player-wrapper {
  width: 100%;
}

.player-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: var(--radius-md);
  overflow: hidden;
  max-height: 520px;
}

/* 弹幕层 */
.danmaku-layer {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}

.player-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.player-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
}

.player-play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.player-play-btn {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.player-play-overlay:hover .player-play-btn {
  background: var(--color-primary);
  transform: scale(1.1);
}

.player-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
}

.player-progress {
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.2);
  cursor: pointer;
  position: relative;
  transition: height 0.15s ease;
}

.player-progress:hover {
  height: 6px;
}

.progress-bar {
  height: 100%;
  background: var(--color-primary);
  position: relative;
  transition: none;
}

.progress-thumb {
  position: absolute;
  right: -6px;
  top: 50%;
  transform: translateY(-50%) scale(0);
  width: 12px;
  height: 12px;
  background: var(--color-primary);
  border-radius: 50%;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
  transition: transform 0.15s ease;
}

.player-progress:hover .progress-thumb {
  transform: translateY(-50%) scale(1);
}

.progress-hover-time {
  position: absolute;
  bottom: 16px;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
}

.controls-left {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
}

.controls-right {
  position: absolute;
  right: 14px;
  bottom: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.ctrl-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  padding: 0;
}

.time-display {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  font-variant-numeric: tabular-nums;
}

/* ---------- 分集栏（右侧边栏） ---------- */
.episode-sidebar {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.episode-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
}

.episode-sidebar-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.episode-sidebar-count {
  font-size: 13px;
  color: var(--text-placeholder);
}

.episode-sidebar-list {
  max-height: 320px;
  overflow-y: auto;
}

.episode-sidebar-list::-webkit-scrollbar {
  width: 4px;
}

.episode-sidebar-list::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 2px;
}

.episode-sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
  border-left: 3px solid transparent;
}

.episode-sidebar-item:hover {
  background: var(--bg-hover);
}

.episode-sidebar-item.active {
  background: var(--color-primary-muted);
  border-left-color: var(--color-primary);
}

.episode-sidebar-index {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.episode-sidebar-item.active .episode-sidebar-index {
  background: var(--color-primary);
  color: white;
}

.episode-sidebar-info {
  flex: 1;
  min-width: 0;
}

.episode-sidebar-name {
  font-size: 13px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}

.episode-sidebar-item.active .episode-sidebar-name {
  color: var(--color-primary);
  font-weight: 500;
}

.episode-sidebar-duration {
  font-size: 12px;
  color: var(--text-placeholder);
  flex-shrink: 0;
}

/* ---------- 播放器下方栏（弹幕+操作按钮） ---------- */
.player-bottom-bar {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 16px;
}

.danmaku-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.danmaku-info {
  font-size: 13px;
  color: var(--text-secondary);
}

.danmaku-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
}

.danmaku-label {
  font-size: 12px;
  color: var(--text-disabled);
  white-space: nowrap;
}

.danmaku-input {
  width: 280px;
  padding: 6px 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
  font-size: 13px;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
}

.danmaku-input:focus {
  border-color: var(--color-primary);
}

.danmaku-send {
  padding: 6px 18px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.danmaku-send:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
}

.danmaku-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  color: var(--color-primary);
  cursor: pointer;
  transition: all 0.2s;
}

.danmaku-toggle:hover {
  border-color: var(--color-primary);
}

.danmaku-toggle.off {
  color: var(--text-disabled);
}

.danmaku-settings-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.danmaku-settings-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.danmaku-settings-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: rgba(0, 0, 0, 0.85);
  border-radius: var(--radius-md);
  padding: 16px;
  width: 280px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  z-index: 100;
  color: #fff;
}

.settings-section {
  margin-bottom: 16px;
}

.settings-section:last-child {
  margin-bottom: 0;
}

.settings-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}

.settings-options {
  display: flex;
  gap: 8px;
}

.settings-option {
  flex: 1;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-sm);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.settings-option:hover {
  border-color: var(--color-primary);
  color: #fff;
}

.settings-option.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.mode-options {
  display: flex;
  gap: 8px;
}

.mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
}

.color-picker-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.color-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-hex-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.1);
  font-size: 13px;
  color: #fff;
  font-family: monospace;
}

.color-preview {
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: var(--radius-sm);
}

.color-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.color-preset-btn {
  width: 24px;
  height: 24px;
  border: 2px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.color-preset-btn:hover {
  transform: scale(1.1);
}

.color-preset-btn.active {
  border-color: var(--text-primary);
  box-shadow: 0 0 0 2px var(--bg-primary);
}

.vip-section {
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.vip-colors {
  display: flex;
  gap: 8px;
}

.vip-btn {
  width: 28px;
  height: 28px;
}

.opacity-slider-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.opacity-slider {
  flex: 1;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  outline: none;
}

.opacity-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.opacity-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  border: none;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.opacity-value {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  min-width: 36px;
  text-align: right;
}

/* 操作按钮行 */
.action-row {
  display: flex;
  align-items: center;
  gap: 2px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 16px;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
}

.action-item span {
  font-size: 12px;
  color: var(--text-secondary);
}

.action-item svg {
  fill: var(--text-secondary);
}

.action-item:hover {
  background: var(--bg-hover);
}

.action-item:hover svg {
  fill: var(--color-primary);
}

.action-item:hover span {
  color: var(--color-primary);
}

.action-item.active svg {
  fill: var(--color-primary);
}

.action-item.active span {
  color: var(--color-primary);
}

.action-right {
  margin-left: auto;
}

.action-more {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.action-more:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

/* 投币选择弹窗 */
.coin-wrapper {
  position: relative;
}

.coin-popover {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 12px;
  min-width: 180px;
  box-shadow: var(--shadow-lg);
  z-index: 100;
}

.coin-popover::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: var(--bg-card);
}

.coin-popover-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  text-align: center;
}

.coin-popover-options {
  display: flex;
  gap: 8px;
}

.coin-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-primary);
  font-size: 12px;
}

.coin-option:hover:not(.disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: rgba(251, 114, 153, 0.05);
}

.coin-option.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.coin-option svg {
  fill: currentColor;
}

.coin-popover-tip {
  margin-top: 8px;
  font-size: 11px;
  color: var(--text-disabled);
  text-align: center;
}

/* ---------- 视频信息（播放器上方） ---------- */
.video-info-section {
  padding: 0 0 14px;
}

.video-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.4;
  margin-bottom: 8px;
}

.video-meta-row {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-warning {
  color: var(--text-disabled);
}

.video-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  padding: 4px 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  font-size: 12px;
  color: var(--text-secondary);
  transition: all 0.2s;
  cursor: pointer;
}

.tag-chip:hover {
  color: var(--color-primary);
  background: rgba(251, 114, 153, 0.1);
}

/* ---------- 简介 ---------- */
.desc-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
  overflow: hidden;
}

.desc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
}

.desc-header:hover {
  background: var(--bg-hover);
}

.desc-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.desc-arrow {
  color: var(--text-secondary);
  transition: transform 0.2s;
}

.desc-arrow.expanded {
  transform: rotate(180deg);
}

.desc-body {
  padding: 14px 16px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.desc-empty {
  color: var(--text-disabled);
}

/* ---------- 评论区 ---------- */
.comment-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 16px;
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.comment-count {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.comment-sort {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.sort-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 13px;
}

.sort-btn.active {
  color: var(--color-primary);
}

.sort-divider {
  color: var(--border-color);
}

/* 评论输入 */
.comment-input-area {
  margin-bottom: 20px;
}

.comment-input-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.comment-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
  font-size: 13px;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
}

.comment-input:focus {
  border-color: var(--color-primary);
}

/* 评论图片预览 */
.comment-img-preview {
  position: relative;
  display: inline-block;
  max-width: 200px;
}

.comment-img-preview img {
  max-width: 100%;
  max-height: 120px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  object-fit: cover;
}

.comment-img-remove {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  line-height: 1;
}

.comment-img-remove:hover {
  background: rgba(0, 0, 0, 0.8);
}

.comment-img-loading {
  font-size: 12px;
  color: var(--text-secondary);
}

/* 评论工具栏 */
.comment-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.toolbar-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.toolbar-btn:hover {
  color: var(--color-primary);
}

.toolbar-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.comment-submit-btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  padding: 6px 20px;
  font-size: 13px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.comment-submit-btn:hover {
  opacity: 0.85;
}

.comment-submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 评论中的图片 */
.comment-img {
  margin-top: 8px;
}

.comment-img img {
  max-width: 240px;
  max-height: 180px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  object-fit: cover;
  cursor: pointer;
  transition: opacity 0.2s;
}

.comment-img img:hover {
  opacity: 0.85;
}

/* 评论列表 */
.comment-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-avatar {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.comment-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-user-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.comment-username {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.comment-badge {
  padding: 1px 6px;
  font-size: 10px;
  border-radius: 3px;
  background: var(--bg-secondary);
  color: var(--text-disabled);
}

.comment-badge.up {
  background: var(--color-primary);
  color: white;
}

.comment-text {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
  margin: 0 0 6px;
  word-break: break-word;
}

.comment-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comment-time {
  font-size: 12px;
  color: var(--text-disabled);
}

.comment-actions {
  display: flex;
  gap: 16px;
}

.comment-act {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s;
}

.comment-act:hover,
.comment-act.active {
  color: var(--color-primary);
}

.comment-act.dislike.active {
  color: #999;
}

.comment-act.top-btn {
  color: var(--text-tertiary);
}

.comment-act.top-btn:hover,
.comment-act.top-btn.active {
  color: #ff9800;
}

.comment-empty {
  text-align: center;
  padding: 30px;
  color: var(--text-disabled);
  font-size: 13px;
}

/* 回复目标提示 */
.reply-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.reply-cancel {
  background: none;
  border: none;
  color: var(--color-primary);
  cursor: pointer;
  font-size: 12px;
}

/* 子评论列表 */
.reply-list {
  margin-top: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
}

.reply-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
}

.reply-item + .reply-item {
  border-top: 1px solid var(--border-color);
}

.reply-avatar {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
}

.reply-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.reply-body {
  flex: 1;
  min-width: 0;
}

.reply-user-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
}

.reply-username {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.reply-badge {
  padding: 0 4px;
  font-size: 10px;
  border-radius: 2px;
  background: var(--bg-secondary);
  color: var(--text-disabled);
}

.reply-badge.up {
  background: var(--color-primary);
  color: white;
}

.reply-sep {
  font-size: 12px;
  color: var(--text-disabled);
}

.reply-target-name {
  font-size: 12px;
  color: var(--text-secondary);
}

.reply-text {
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-primary);
  margin: 0 0 4px;
  word-break: break-word;
}

.reply-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reply-time {
  font-size: 11px;
  color: var(--text-disabled);
}

.reply-actions {
  display: flex;
  gap: 12px;
}

/* ==========================================================================
   右侧边栏
   ========================================================================== */

.detail-sidebar {
  width: 320px;
  flex-shrink: 0;
  position: sticky;
  top: 84px;
  align-self: flex-start;
}

/* UP主信息卡 */
.author-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 20px;
  margin-bottom: 16px;
}

.author-top {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.author-avatar {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  cursor: pointer;
}

.author-name:hover {
  color: var(--color-primary);
}

.author-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.author-stats {
  display: flex;
  gap: 20px;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 14px;
}

.author-stat strong {
  color: var(--text-primary);
  font-weight: 600;
}

.follow-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 0;
  background: var(--color-primary);
  border: none;
  border-radius: var(--radius-md);
  color: white;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;
}

.follow-btn:hover {
  opacity: 0.9;
}

.follow-btn-active {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

.follow-btn-active:hover {
  opacity: 0.8;
}

/* 相关推荐 */
.recommend-section {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 16px;
}

.sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.recommend-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recommend-item {
  display: flex;
  gap: 10px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: background 0.2s;
}

.recommend-item:hover {
  background: var(--bg-hover);
}

.recommend-cover {
  position: relative;
  flex-shrink: 0;
  width: 112px;
  height: 70px;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.recommend-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommend-duration {
  position: absolute;
  bottom: 4px;
  right: 4px;
  padding: 1px 5px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 11px;
  border-radius: 3px;
}

.recommend-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.recommend-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

.recommend-author {
  font-size: 12px;
  color: var(--text-secondary);
}

.recommend-plays {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-disabled);
}

/* ==========================================================================
   加载状态
   ========================================================================== */

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 12px;
  color: var(--text-secondary);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 16px;
  color: var(--text-disabled);
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-color);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ==========================================================================
   响应式
   ========================================================================== */

@media (max-width: 1024px) {
  .detail-container {
    flex-direction: column;
  }

  .detail-sidebar {
    width: 100%;
    position: static;
  }

  .recommend-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .detail-container {
    padding: 12px 16px 60px;
  }

  .danmaku-row {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .danmaku-input {
    width: 160px;
  }

  .action-row {
    flex-wrap: wrap;
  }

  .recommend-list {
    grid-template-columns: 1fr;
  }
}
</style>
