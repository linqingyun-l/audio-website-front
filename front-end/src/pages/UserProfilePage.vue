<template>
  <div class="user-profile-page">
    <!-- Banner Header -->
    <header class="profile-banner">
      <div class="banner-bg" :style="{ backgroundImage: `url(/static/个人主页顶部栏背景.jpg)` }"></div>
      <div class="banner-overlay"></div>

      <!-- User Info (overlapping banner) -->
      <div class="banner-user-info">
        <div class="avatar-wrapper">
          <a-avatar :src="userInfo?.avatar || defaultAvatar" :size="84" class="user-avatar">
            <template #icon>
              <UserOutlined />
            </template>
          </a-avatar>
          <div v-if="isOwnProfile" class="avatar-edit-badge" @click="showEditModal">
            <CameraOutlined />
          </div>
        </div>

        <div class="user-details">
          <div class="username-row">
            <span class="username">{{ userInfo?.nickName || '游客用户' }}</span>
          </div>
          <p class="user-signature" v-if="isOwnProfile" @click="showEditModal">
            {{ userInfo?.personIntroduction || '编辑个性签名' }}
          </p>
          <p class="user-signature" v-else>{{ userInfo?.personIntroduction || '这个用户很懒，什么都没有留下' }}</p>
          <p class="user-join-time" v-if="userInfo?.joinTime">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
            </svg>
            {{ formatDate(userInfo.joinTime) }} 加入
          </p>
        </div>

        <div class="banner-actions" v-if="!isOwnProfile">
          <a-button :type="isFollowing ? 'default' : 'primary'" class="follow-btn" @click="handleFollow">
            {{ isFollowing ? '已关注' : '+ 关注' }}
          </a-button>
          <a-button class="message-btn">
            <MessageOutlined />
          </a-button>
        </div>
      </div>
    </header>

    <!-- Tab Navigation Bar -->
    <nav class="profile-tabs-bar">
      <div class="tabs-container">
        <div class="tabs-left">
          <span v-for="tab in tabs" :key="tab.key" class="tab-item" :class="{ active: activeTab === tab.key }"
            @click="switchTab(tab.key)">
            <component :is="tab.icon" v-if="tab.icon" />
            {{ tab.label }}
            <span v-if="tab.count !== undefined" class="tab-count">{{ tab.count }}</span>
          </span>
        </div>

        <div class="tabs-right">
          <div class="tab-search">
            <a-input v-model:value="searchKeyword" placeholder="搜索视频、动态" class="tab-search-input"
              @pressEnter="handleSearch">
              <template #prefix>
                <SearchOutlined />
              </template>
            </a-input>
          </div>

          <div class="tab-stats">
            <div class="stat-item">
              <span class="stat-label">关注数</span>
              <span class="stat-value">{{ focusList.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">粉丝数</span>
              <span class="stat-value">{{ formatNumber(userInfo?.focusCount || 0) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">获赞数</span>
              <span class="stat-value">0</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">播放数</span>
              <span class="stat-value">0</span>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content Area -->
    <main class="profile-main">
      <div class="main-container">
        <!-- Left Sidebar: Focus Categories -->
        <aside class="content-sidebar focus-sidebar" v-if="activeTab === 'focus'">
          <div class="focus-sidebar-title">我的关注</div>
          <div class="focus-group-list">
            <div v-for="group in focusGroups" :key="group.key" class="focus-group-item"
              :class="{ active: activeFocusGroup === group.key }" @click="activeFocusGroup = group.key">
              <span class="focus-group-icon">
                <UserSwitchOutlined />
              </span>
              <span class="focus-group-label">{{ group.label }}</span>
              <span class="focus-group-count">{{ group.count }}</span>
            </div>
          </div>
          <div class="focus-divider"></div>
          <div class="focus-sidebar-title">我的粉丝</div>
          <div class="focus-group-list">
            <div class="focus-group-item">
              <span class="focus-group-icon">
                <UserOutlined />
              </span>
              <span class="focus-group-label">我的粉丝</span>
              <span class="focus-group-count">{{ formatNumber(userInfo?.focusCount || 0) }}</span>
            </div>
          </div>
        </aside>

        <!-- Left Sidebar: Content Type Filter -->
        <aside class="content-sidebar" v-else-if="activeTab === 'dynamic'">
          <div v-for="filter in contentFilters" :key="filter.key" class="filter-item"
            :class="{ active: activeFilter === filter.key }" @click="activeFilter = filter.key">
            <span class="filter-label">{{ filter.label }}</span>
            <span class="filter-count">{{ filter.count }}</span>
          </div>
        </aside>

        <!-- Right Content Area -->
        <section class="content-area">
          <!-- Loading State (for non-dynamic tabs) -->
          <div v-if="loading && activeTab !== 'dynamic' && activeTab !== 'focus'" class="content-loading">
            <a-spin size="large" />
          </div>

          <!-- 动态内容（用户上传的视频合集） -->
          <div v-if="activeTab === 'dynamic'" class="dynamic-content">
            <div class="dynamic-feed">
              <!-- 加载状态 -->
              <div v-if="dynamicLoading" class="content-loading">
                <a-spin size="large" />
              </div>

              <!-- 视频卡片列表 -->
              <div v-for="item in dynamics" :key="item.videoId" class="video-card" @click="goToDetail(item.videoId)">
                <div class="video-card-cover">
                  <img :src="item.videoCover || defaultCover" :alt="item.videoName" loading="lazy" />
                  <div class="cover-play-overlay">
                    <PlayCircleOutlined class="play-icon" />
                  </div>
                  <span class="cover-duration">{{ formatDuration(item.duration) }}</span>
                </div>
                <div class="video-card-info">
                  <h3 class="video-card-title">{{ item.videoName }}</h3>
                  <p class="video-card-intro">{{ item.introduction || '暂无简介' }}</p>
                  <div class="video-card-meta">
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                      </svg>
                      {{ formatNumber(item.playCount || 0) }}
                    </span>
                    <span class="meta-item">
                      <LikeOutlined /> {{ formatNumber(item.likeCount || 0) }}
                    </span>
                    <span class="meta-item" v-if="item.createTime">
                      <ClockCircleOutlined /> {{ formatDate(item.createTime) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 空状态 -->
              <div v-if="!dynamicLoading && !dynamics.length" class="dynamic-empty">
                <div class="empty-illustration">
                  <img src="/static/投稿.jpg" alt="暂无视频" class="empty-img" />
                </div>
                <p class="empty-hint">还没有发布视频</p>
              </div>
            </div>

            <!-- 右侧边栏 -->
            <aside class="dynamic-sidebar">
              <!-- 创作中心 -->
              <div class="sidebar-card">
                <div class="sidebar-card-header">
                  <span class="sidebar-card-title">创作中心</span>
                </div>
                <div class="sidebar-card-actions">
                  <a-button type="primary" block @click="goToUpload">
                    <VideoCameraOutlined /> 视频投稿
                  </a-button>
                  <a-button block class="mt-2">
                    <FileTextOutlined /> 稿件管理
                  </a-button>
                </div>
              </div>

              <!-- 公告 -->
              <div class="sidebar-card">
                <div class="sidebar-card-header">
                  <span class="sidebar-card-title">公告</span>
                </div>
                <div class="sidebar-card-content">
                  <div class="announcement-item">
                    <span class="announcement-title">编辑我的公告</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          <!-- 关注列表内容 -->
          <div v-else-if="activeTab === 'focus'" class="focus-content">
            <div class="focus-header">
              <h2 class="focus-title">全部关注</h2>
              <div class="focus-header-actions">
                <div class="focus-filter-tabs">
                  <span class="focus-filter-tab active">最近关注</span>
                  <span class="focus-filter-tab">最常访问</span>
                </div>
                <a-input v-model:value="focusSearchKeyword" placeholder="输入关键词" class="focus-search-input">
                  <template #suffix>
                    <SearchOutlined />
                  </template>
                </a-input>
              </div>
            </div>

            <!-- 关注用户列表 -->
            <div v-if="focusLoading" class="content-loading">
              <a-spin size="large" />
            </div>
            <div v-else-if="filteredFocusList.length" class="focus-user-grid">
              <div v-for="user in filteredFocusList" :key="user.userId" class="focus-user-card"
                @click="goToUser(user.userId)">
                <div class="focus-user-avatar">
                  <img :src="user.avatar || defaultAvatar" :alt="user.nickName" />
                  <div class="focus-user-level">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="#FB7299">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                  </div>
                </div>
                <div class="focus-user-info">
                  <span class="focus-user-name">{{ user.nickName || '未知用户' }}</span>
                  <p class="focus-user-desc">{{ user.personIntroduction || '这个人很懒，什么都没写' }}</p>
                </div>
                <button class="focus-user-btn" @click.stop="handleUnfollow(user.userId)">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
                  </svg>
                  取消关注
                </button>
              </div>
            </div>
            <div v-else class="focus-empty">
              <div class="empty-illustration">
                <img src="/static/投稿.jpg" alt="暂无关注" class="empty-img" />
              </div>
              <p class="empty-hint">还没有关注任何人</p>
            </div>
          </div>

          <!-- 收藏列表内容 -->
          <div v-else-if="activeTab === 'favorites'" class="collect-layout">
            <!-- 左侧收藏夹侧边栏 -->
            <aside class="collect-sidebar">
              <div class="collect-sidebar-section">
                <div class="collect-sidebar-header">
                  <span class="collect-sidebar-title">我创建的收藏夹</span>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="collapse-icon">
                    <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
                  </svg>
                </div>
                <div class="collect-folder-add">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                  </svg>
                  新建收藏夹
                </div>
                <div class="collect-folder-list">
                  <div class="collect-folder-item" :class="{ active: activeCollectFolder === 'default' }"
                    @click="activeCollectFolder = 'default'">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                      <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                    </svg>
                    <span class="folder-name">默认收藏夹</span>
                    <span class="folder-count">{{ collectList.length }}</span>
                  </div>
                </div>
              </div>
            </aside>

            <!-- 右侧主内容 -->
            <div class="collect-main">
              <!-- 收藏夹信息头部 -->
              <div class="collect-folder-header">
                <div class="collect-folder-cover">
                  <img :src="collectList[0]?.videoCover || defaultCover" alt="收藏夹封面" />
                </div>
                <div class="collect-folder-info">
                  <h2 class="collect-folder-name">默认收藏夹</h2>
                  <p class="collect-folder-meta">隐私 · 视频数: {{ collectList.length }}</p>
                  <div class="collect-folder-actions">
                    <a-button type="primary" class="collect-action-btn play-all-btn">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      播放全部
                    </a-button>
                    <a-button class="collect-action-btn">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
                      </svg>
                      点赞
                    </a-button>
                    <a-button class="collect-action-btn">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                        <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
                      </svg>
                      转发
                    </a-button>
                  </div>
                </div>
                <a-button class="collect-batch-btn">批量操作</a-button>
              </div>

              <!-- 筛选与搜索栏 -->
              <div class="collect-filter-bar">
                <div class="collect-filter-tabs">
                  <span class="collect-filter-tab" :class="{ active: collectSort === 'recent' }"
                    @click="collectSort = 'recent'">最近收藏</span>
                  <span class="collect-filter-tab" :class="{ active: collectSort === 'plays' }"
                    @click="collectSort = 'plays'">最多播放</span>
                  <span class="collect-filter-tab" :class="{ active: collectSort === 'newest' }"
                    @click="collectSort = 'newest'">最近投稿</span>
                </div>
                <div class="collect-filter-right">
                  <span class="collect-sort-label">当前</span>
                  <a-input v-model:value="collectSearchKeyword" placeholder="请输入关键词" class="collect-search-input">
                    <template #suffix>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                      </svg>
                    </template>
                  </a-input>
                </div>
              </div>

              <!-- 视频网格 -->
              <div v-if="collectLoading" class="content-loading">
                <a-spin size="large" />
              </div>
              <div v-else-if="filteredCollectList.length" class="collect-video-grid">
                <div v-for="item in filteredCollectList" :key="item.videoId" class="collect-video-card"
                  @click="goToDetail(item.videoId)">
                  <div class="collect-video-cover">
                    <img :src="item.videoCover || defaultCover" :alt="item.videoName" loading="lazy" />
                    <div class="cover-play-overlay">
                      <PlayCircleOutlined class="play-icon" />
                    </div>
                    <span class="cover-duration">{{ formatDuration(item.duration) }}</span>
                    <div class="collect-video-stats">
                      <span class="stat">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                        </svg>
                        {{ formatNumber(item.playCount || 0) }}
                      </span>
                      <span class="stat">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                          <path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z" />
                        </svg>
                        {{ formatNumber(item.commentCount || 0) }}
                      </span>
                    </div>
                  </div>
                  <div class="collect-video-info">
                    <h3 class="collect-video-title">{{ item.videoName }}</h3>
                    <p class="collect-video-meta">
                      <span class="collect-video-author" v-if="item.user?.nickName">{{ item.user.nickName }}</span>
                      <span class="collect-video-date" v-if="item.createTime">收藏于 {{ formatDate(item.createTime) }}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div v-else class="focus-empty">
                <div class="empty-illustration">
                  <img src="/static/投稿.jpg" alt="暂无收藏" class="empty-img" />
                </div>
                <p class="empty-hint">还没有收藏视频</p>
              </div>
            </div>
          </div>

          <!-- Submission List (table style) -->
          <div v-else-if="activeTab !== 'dynamic' && filteredSubmissions.length" class="submission-list">
            <div v-for="item in filteredSubmissions" :key="item.videoId" class="submission-item">
              <div class="submission-cover" @click="goToDetail(item.videoId)">
                <img :src="item.videoCover || defaultCover" :alt="item.videoName" loading="lazy" />
                <div class="cover-play-overlay">
                  <PlayCircleOutlined class="play-icon" />
                </div>
                <span class="cover-duration">{{ formatDuration(item.duration) }}</span>
              </div>
              <div class="submission-info">
                <h3 class="submission-title" @click="goToDetail(item.videoId)">{{ item.videoName }}</h3>
                <p class="submission-intro">{{ item.introduction || '暂无简介' }}</p>
                <div class="submission-meta">
                  <span class="meta-item">
                    <ClockCircleOutlined /> {{ formatDate(item.createTime) }}
                  </span>
                  <span class="meta-item" v-if="item.tags">
                    <TagOutlined /> {{ item.tags }}
                  </span>
                </div>
              </div>
              <div class="submission-status">
                <a-tag :color="statusColor(item.status)">{{ statusText(item.status) }}</a-tag>
              </div>
              <div class="submission-actions">
                <a-popconfirm
                  title="确定要删除这个投稿吗？"
                  ok-text="确定"
                  cancel-text="取消"
                  @confirm="handleDelete(item.videoId)"
                >
                  <a-button type="text" danger size="small" :disabled="item.status !== 2">
                    <DeleteOutlined /> 删除
                  </a-button>
                </a-popconfirm>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else-if="activeTab !== 'dynamic'" class="empty-state">
            <div class="empty-illustration">
              <img src="/static/投稿.jpg" alt="暂无投稿" class="empty-img" />
            </div>
            <p class="empty-hint">还没有投稿，快来上传第一个作品吧！</p>
            <a-button type="primary" size="large" class="upload-btn" @click="goToUpload">
              <PlusOutlined /> 上传视频
            </a-button>
          </div>
        </section>
      </div>
    </main>

    <!-- Edit Profile Modal -->
    <a-modal v-model:open="editModalVisible" title="编辑资料" :width="520" :footer="null" class="edit-profile-modal">
      <div class="edit-form">
        <div class="form-item">
          <label class="form-label">头像</label>
          <div class="avatar-upload-section">
            <div class="avatar-preview">
              <img :src="editForm.avatar || userInfo?.avatar || defaultAvatar" alt="头像预览" />
            </div>
            <div class="upload-actions">
              <a-upload :before-upload="beforeAvatarUpload" :show-upload-list="false" accept="image/*">
                <a-button>
                  <UploadOutlined /> 更换头像
                </a-button>
              </a-upload>
              <p class="upload-hint">支持 JPG、PNG 格式，文件小于 2MB</p>
            </div>
          </div>
        </div>

        <a-form :model="editForm" layout="vertical" class="edit-form-fields">
          <a-form-item label="昵称" name="nickName">
            <a-input v-model:value="editForm.nickName" placeholder="请输入昵称" :maxlength="20" show-count />
          </a-form-item>

          <a-form-item label="个人简介" name="personIntroduction">
            <a-textarea v-model:value="editForm.personIntroduction" placeholder="介绍一下自己吧" :rows="3" :maxlength="150" show-count />
          </a-form-item>

          <a-form-item label="性别" name="sex">
            <a-radio-group v-model:value="editForm.sex">
              <a-radio :value="1">男</a-radio>
              <a-radio :value="0">女</a-radio>
              <a-radio :value="2">保密</a-radio>
            </a-radio-group>
          </a-form-item>

          <a-form-item label="生日" name="birthday">
            <a-date-picker v-model:value="editForm.birthday" class="birthday-picker" placeholder="选择生日" />
          </a-form-item>
        </a-form>

        <div class="form-actions">
          <a-button @click="editModalVisible = false">取消</a-button>
          <a-button type="primary" @click="saveProfile" :loading="saving">保存</a-button>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import { getUserInfo, getUserInfoById, updateUserInfo } from '@/api/user'
import { getUserSubmissions, deleteSubmission, uploadAvatar } from '@/api/upload'
import { getVideoByUserId } from '@/api/video'
import { getUserFocusList, addUserFocus, cancelUserFocus } from '@/api/focus'
import { getUserCollectVideoList } from '@/api/userAction'
import {
  UserOutlined,
  CameraOutlined,
  SearchOutlined,
  MessageOutlined,
  PlayCircleOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  UploadOutlined,
  HomeOutlined,
  ThunderboltOutlined,
  FolderOpenOutlined,
  StarOutlined,
  PlaySquareOutlined,
  UserSwitchOutlined,
  TagOutlined,
  DeleteOutlined,
  LikeOutlined,
  VideoCameraOutlined,
  FileTextOutlined
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// ==================== Data ====================
const userInfo = ref(null)
const currentUserId = computed(() => userStore.userInfo?.userId)
const isOwnProfile = computed(() => {
  return !route.params.id || route.params.id === String(currentUserId.value)
})

// Tabs
const activeTab = ref('submissions')
const searchKeyword = ref('')

const tabs = computed(() => [
  { key: 'home', label: '主页', icon: HomeOutlined },
  { key: 'dynamic', label: '动态', count: dynamics.value.length, icon: ThunderboltOutlined },
  { key: 'submissions', label: '投稿', count: allSubmissions.value.length, icon: PlaySquareOutlined },
  { key: 'focus', label: '关注', count: focusList.value.length, icon: FolderOpenOutlined },
  { key: 'favorites', label: '收藏', count: collectList.length, icon: StarOutlined }
])

// Content filters (left sidebar)
const activeFilter = ref('all')
const contentFilters = computed(() => {
  if (activeTab.value === 'dynamic') {
    return [
      { key: 'all', label: '全部', count: dynamics.value.length },
      { key: 'video', label: '视频', count: dynamics.value.length }
    ]
  }
  return [
    { key: 'all', label: '全部', count: allSubmissions.value.length },
    { key: 'transcoding', label: '转码中', count: allSubmissions.value.filter(i => i.status === 0).length },
    { key: 'transcode-failed', label: '转码失败', count: allSubmissions.value.filter(i => i.status === 1).length },
    { key: 'pending', label: '待审核', count: allSubmissions.value.filter(i => i.status === 2).length },
    { key: 'approved', label: '审核成功', count: allSubmissions.value.filter(i => i.status === 3).length },
    { key: 'rejected', label: '审核失败', count: allSubmissions.value.filter(i => i.status === 4).length }
  ]
})

// Content data
const allSubmissions = ref([])
const loading = ref(false)
const isFollowing = ref(false)

// 动态数据（用户上传的视频合集）
const dynamics = ref([])
const dynamicLoading = ref(false)

// 关注列表数据
const focusList = ref([])
const focusLoading = ref(false)
const focusSearchKeyword = ref('')
const activeFocusGroup = ref('all')
const focusGroups = computed(() => [
  { key: 'all', label: '全部关注', count: focusList.value.length }
])

const filteredFocusList = computed(() => {
  if (!focusSearchKeyword.value.trim()) return focusList.value
  const kw = focusSearchKeyword.value.toLowerCase()
  return focusList.value.filter(u =>
    (u.nickName && u.nickName.toLowerCase().includes(kw)) ||
    (u.personIntroduction && u.personIntroduction.toLowerCase().includes(kw))
  )
})

// Edit modal
const editModalVisible = ref(false)
const saving = ref(false)
const editForm = ref({
  userId: null,
  email: '',
  nickName: '',
  personIntroduction: '',
  avatar: '',
  sex: 2,
  birthday: null
})

// Defaults
const defaultCover = 'https://picsum.photos/1920/280?random=cover'
const defaultAvatar = 'https://picsum.photos/140/140?random=avatar'

// ==================== Computed ====================
const filteredSubmissions = computed(() => {
  if (activeFilter.value === 'all') return allSubmissions.value
  if (activeFilter.value === 'transcoding') return allSubmissions.value.filter(i => i.status === 0)
  if (activeFilter.value === 'transcode-failed') return allSubmissions.value.filter(i => i.status === 1)
  if (activeFilter.value === 'pending') return allSubmissions.value.filter(i => i.status === 2)
  if (activeFilter.value === 'approved') return allSubmissions.value.filter(i => i.status === 3)
  if (activeFilter.value === 'rejected') return allSubmissions.value.filter(i => i.status === 4)
  return allSubmissions.value
})

// ==================== Methods ====================
const formatNumber = (num) => {
  if (!num && num !== 0) return '0'
  if (num >= 10000) return (num / 10000).toFixed(1) + '万'
  return num.toString()
}

const switchTab = (key) => {
  activeTab.value = key
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({ path: '/search', query: { q: searchKeyword.value } })
  }
}

const goToDetail = (id) => {
  router.push(`/audio/${id}`)
}

const goToUpload = () => {
  router.push('/upload')
}

const handleFollow = async () => {
  if (!userStore.isLoggedIn) {
    message.warning('请先登录')
    router.push('/login')
    return
  }
  const targetUserId = route.params.id
  if (!targetUserId) return
  try {
    if (isFollowing.value) {
      await cancelUserFocus(currentUserId.value, targetUserId)
      isFollowing.value = false
      message.success('已取消关注')
    } else {
      await addUserFocus(currentUserId.value, targetUserId)
      isFollowing.value = true
      message.success('已关注')
    }
  } catch (e) {
    console.error('操作失败', e)
  }
}

// 检查是否已关注该用户
const checkFollowStatus = async () => {
  if (!currentUserId.value || !route.params.id) return
  if (String(currentUserId.value) === String(route.params.id)) return
  try {
    const list = await getUserFocusList(currentUserId.value)
    isFollowing.value = (list || []).some(u => String(u.userId) === String(route.params.id))
  } catch (e) {
    // 忽略
  }
}

// 关注列表中取消关注
const handleUnfollow = async (targetUserId) => {
  if (!userStore.isLoggedIn) return
  try {
    await cancelUserFocus(currentUserId.value, targetUserId)
    // 从列表中移除
    focusList.value = focusList.value.filter(u => String(u.userId) !== String(targetUserId))
    message.success('已取消关注')
  } catch (e) {
    console.error('取消关注失败', e)
  }
}

const showEditModal = () => {
  editForm.value = {
    userId: userInfo.value?.userId,
    email: userInfo.value?.email || '',
    nickName: userInfo.value?.nickName || '',
    personIntroduction: userInfo.value?.personIntroduction || '',
    avatar: userInfo.value?.avatar || '',
    sex: userInfo.value?.sex ?? 2,
    birthday: userInfo.value?.birthday ? dayjs(userInfo.value.birthday) : null
  }
  editModalVisible.value = true
}

const avatarUploading = ref(false)

const beforeAvatarUpload = async (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    message.error('只能上传图片文件！')
    return false
  }
  if (!isLt2M) {
    message.error('图片大小不能超过 2MB！')
    return false
  }

  avatarUploading.value = true
  try {
    const res = await uploadAvatar(file)
    editForm.value.avatar = res
    message.success('头像上传成功')
  } catch (e) {
    message.error('头像上传失败')
  } finally {
    avatarUploading.value = false
  }

  return false
}

const saveProfile = async () => {
  if (!editForm.value.nickName?.trim()) {
    message.error('请输入昵称')
    return
  }

  saving.value = true
  try {
    // 将 Dayjs 对象转为字符串，后端接收 Date 类型
    const payload = { ...editForm.value }
    if (payload.birthday && typeof payload.birthday.format === 'function') {
      payload.birthday = payload.birthday.format('YYYY-MM-DDT00:00:00.000Z')
    }
    const res = await updateUserInfo(payload)
    userInfo.value = res || userInfo.value
    message.success('保存成功')
    editModalVisible.value = false
  } catch (e) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getUserSubmissions()
    allSubmissions.value = res || []
  } catch (e) {
    allSubmissions.value = []
  } finally {
    loading.value = false
  }
}

const loadDynamics = async (userId) => {
  dynamicLoading.value = true
  try {
    const res = await getVideoByUserId({ userId, pageNum: 1, pageSize: 50 })
    dynamics.value = res?.records || []
  } catch (e) {
    dynamics.value = []
  } finally {
    dynamicLoading.value = false
  }
}

const loadFocusList = async (userId) => {
  focusLoading.value = true
  try {
    const res = await getUserFocusList(userId)
    focusList.value = Array.isArray(res) ? res : []
  } catch (e) {
    focusList.value = []
  } finally {
    focusLoading.value = false
  }
}

// 收藏列表数据
const collectList = ref([])
const collectLoading = ref(false)
const activeCollectFolder = ref('default')
const collectSort = ref('recent')
const collectSearchKeyword = ref('')

const filteredCollectList = computed(() => {
  let list = [...collectList.value]
  // 搜索过滤
  if (collectSearchKeyword.value.trim()) {
    const kw = collectSearchKeyword.value.toLowerCase()
    list = list.filter(v =>
      (v.videoName && v.videoName.toLowerCase().includes(kw)) ||
      (v.user?.nickName && v.user.nickName.toLowerCase().includes(kw))
    )
  }
  // 排序
  if (collectSort.value === 'plays') {
    list.sort((a, b) => (b.playCount || 0) - (a.playCount || 0))
  } else if (collectSort.value === 'newest') {
    list.sort((a, b) => new Date(b.createTime || 0) - new Date(a.createTime || 0))
  }
  // 'recent' 保持后端返回顺序（最近收藏）
  return list
})

const loadCollectList = async (userId) => {
  collectLoading.value = true
  try {
    const res = await getUserCollectVideoList(userId)
    collectList.value = Array.isArray(res) ? res : []
  } catch (e) {
    collectList.value = []
  } finally {
    collectLoading.value = false
  }
}

// Status helpers
const statusText = (status) => {
  const map = { 0: '转码中', 1: '转码失败', 2: '待审核', 3: '审核成功', 4: '审核失败' }
  return map[status] || '未知'
}

const statusColor = (status) => {
  const map = { 0: 'processing', 1: 'error', 2: 'warning', 3: 'success', 4: 'error' }
  return map[status] || 'default'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const formatDuration = (seconds) => {
  if (!seconds) return '00:00'
  const min = Math.floor(seconds / 60)
  const sec = Math.floor(seconds % 60)
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

const handleDelete = async (videoId) => {
  try {
    await deleteSubmission(videoId)
    message.success('删除成功')
    allSubmissions.value = allSubmissions.value.filter(i => i.videoId !== videoId)
  } catch (e) {
    message.error('删除失败，仅待审核状态可删除')
  }
}

const fetchUserInfo = async () => {
  try {
    // 如果是查看他人主页，加载对方信息
    if (route.params.id && userStore.isLoggedIn && String(route.params.id) !== String(currentUserId.value)) {
      const info = await getUserInfoById(route.params.id)
      userInfo.value = info
    } else {
      const info = await getUserInfo()
      userInfo.value = info
    }
  } catch (e) {
    userInfo.value = null
  }
}

// ==================== Lifecycle ====================
onMounted(async () => {
  await userStore.checkLoginStatus()
  await fetchUserInfo()
  loadData()
  if (userInfo.value?.userId) {
    loadDynamics(userInfo.value.userId)
    loadFocusList(userInfo.value.userId)
    loadCollectList(userInfo.value.userId)
  }
  checkFollowStatus()
})
</script>

<style scoped>
.user-profile-page {
  min-height: 100vh;
  background: var(--bg-secondary);
}

/* ==========================================================================
   Banner Header
   ========================================================================== */

.profile-banner {
  position: relative;
  height: 280px;
  overflow: visible;
}

.banner-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg,
      rgba(0, 0, 0, 0.1) 0%,
      rgba(0, 0, 0, 0.3) 100%);
}

.banner-user-info {
  position: absolute;
  bottom: -40px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: var(--content-max-width);
  padding: 0 24px;
  display: flex;
  align-items: flex-end;
  gap: 20px;
  z-index: 2;
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.user-avatar {
  border: 4px solid white;
  border-radius: 50%;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.avatar-edit-badge {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 28px;
  height: 28px;
  background: var(--color-primary);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(251, 114, 153, 0.4);
  transition: transform var(--duration-fast) var(--ease-out);
}

.avatar-edit-badge:hover {
  transform: scale(1.1);
}

.user-details {
  flex: 1;
  padding-bottom: 4px;
}

.username-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.username {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.level-badge {
  font-size: 12px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #FFA500, #FF6B35);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.vip-tag {
  font-size: 12px;
  color: #FFA500;
  background: rgba(255, 165, 0, 0.1);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  gap: 4px;
}

.medal-tag {
  font-size: 12px;
  color: var(--color-secondary);
  background: rgba(99, 197, 218, 0.1);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  gap: 4px;
}

.user-signature {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
  cursor: pointer;
}

.user-signature:hover {
  color: var(--color-primary);
}

.user-join-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-placeholder);
  margin: 4px 0 0;
}

.banner-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
  padding-bottom: 4px;
}

.follow-btn {
  min-width: 80px;
}

.message-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ==========================================================================
   Tab Navigation Bar
   ========================================================================== */

.profile-tabs-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  margin-top: 48px;
}

.tabs-container {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
}

.tabs-left {
  display: flex;
  align-items: center;
  gap: 0;
  height: 100%;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0 16px;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  position: relative;
  transition: color var(--duration-fast) var(--ease-out);
  white-space: nowrap;
}

.tab-item:hover {
  color: var(--text-primary);
}

.tab-item.active {
  color: var(--color-primary);
  font-weight: 600;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 16px;
  right: 16px;
  height: 3px;
  background: var(--color-primary);
  border-radius: 3px 3px 0 0;
}

.tab-count {
  font-size: 12px;
  color: var(--text-placeholder);
  font-weight: 400;
}

.tab-item.active .tab-count {
  color: var(--color-primary);
}

.tabs-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.tab-search-input {
  width: 200px;
  border-radius: var(--radius-full);
}

.tab-stats {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-placeholder);
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

/* ==========================================================================
   Main Content Area
   ========================================================================== */

.profile-main {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 24px;
}

.main-container {
  display: flex;
  gap: 24px;
  min-height: 500px;
}

/* Left Sidebar */
.content-sidebar {
  width: 160px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 8px 0;
  height: fit-content;
}

.filter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
  font-size: 14px;
  color: var(--text-secondary);
}

.filter-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.filter-item.active {
  background: var(--color-primary);
  color: white;
  font-weight: 600;
  border-radius: var(--radius-md);
  margin: 0 8px;
  padding: 12px 12px;
}

.filter-count {
  font-size: 13px;
  opacity: 0.8;
}

/* Right Content Area */
.content-area {
  flex: 1;
  min-width: 0;
}

.content-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

/* 动态内容（视频合集） */
.dynamic-content {
  display: flex;
  gap: 20px;
}

.dynamic-feed {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 视频卡片 */
.video-card {
  display: flex;
  gap: 16px;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
}

.video-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.video-card-cover {
  position: relative;
  width: 200px;
  height: 120px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.video-card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.video-card:hover .video-card-cover img {
  transform: scale(1.05);
}

.video-card-cover .cover-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.video-card:hover .video-card-cover .cover-play-overlay {
  opacity: 1;
}

.video-card-cover .cover-play-overlay .play-icon {
  font-size: 36px;
  color: white;
}

.video-card-cover .cover-duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 1px 5px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: white;
}

.video-card-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.video-card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.video-card:hover .video-card-title {
  color: var(--color-primary);
}

.video-card-intro {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.5;
}

.video-card-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.video-card-meta .meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dynamic-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
}

/* 右侧边栏 */
.dynamic-sidebar {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sidebar-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.sidebar-card-header {
  margin-bottom: 12px;
}

.sidebar-card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.sidebar-card-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0;
}

.sidebar-card-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.announcement-item {
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius-sm);
}

.announcement-title {
  font-size: 13px;
  color: var(--text-primary);
}

.create-video-btn {
  background: linear-gradient(135deg, var(--color-primary) 0%, #ff9a9e 100%);
  border: none;
  font-weight: 600;
}

.mt-2 {
  margin-top: 8px;
}

/* ==========================================================================
   Collect / Favorites Page
   ========================================================================== */

.collect-layout {
  display: flex;
  gap: 20px;
}

/* 左侧收藏夹侧边栏 */
.collect-sidebar {
  width: 200px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 12px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  height: fit-content;
}

.collect-sidebar-section {
  padding: 0 12px;
}

.collect-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 8px;
  cursor: pointer;
}

.collect-sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.collapse-icon {
  color: var(--text-placeholder);
  transition: transform var(--duration-fast) var(--ease-out);
}

.collect-folder-add {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  margin: 4px 0;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: var(--radius-md);
  transition: all var(--duration-fast) var(--ease-out);
}

.collect-folder-add:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.collect-folder-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.collect-folder-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  transition: all var(--duration-fast) var(--ease-out);
}

.collect-folder-item:hover {
  background: var(--bg-hover);
}

.collect-folder-item.active {
  background: var(--color-primary);
  color: white;
  font-weight: 500;
}

.folder-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.folder-count {
  font-size: 12px;
  opacity: 0.8;
}

.collect-sidebar-divider {
  height: 1px;
  background: var(--border-color);
  margin: 8px 20px;
}

/* 右侧主内容 */
.collect-main {
  flex: 1;
  min-width: 0;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* 收藏夹信息头部 */
.collect-folder-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 16px;
}

.collect-folder-cover {
  width: 120px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  flex-shrink: 0;
}

.collect-folder-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.collect-folder-info {
  flex: 1;
  min-width: 0;
}

.collect-folder-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 4px;
}

.collect-folder-meta {
  font-size: 12px;
  color: var(--text-placeholder);
  margin: 0 0 10px;
}

.collect-folder-actions {
  display: flex;
  gap: 8px;
}

.collect-action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  border-radius: var(--radius-md);
}

.play-all-btn {
  background: var(--color-primary);
  border-color: var(--color-primary);
}

.collect-batch-btn {
  flex-shrink: 0;
  border-radius: var(--radius-md);
}

/* 筛选与搜索栏 */
.collect-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.collect-filter-tabs {
  display: flex;
  gap: 4px;
}

.collect-filter-tab {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}

.collect-filter-tab:hover {
  background: var(--bg-hover);
}

.collect-filter-tab.active {
  background: var(--color-primary);
  color: white;
  font-weight: 500;
}

.collect-filter-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.collect-sort-label {
  font-size: 13px;
  color: var(--text-placeholder);
}

.collect-search-input {
  width: 180px;
  border-radius: var(--radius-full);
}

/* 视频网格 */
.collect-video-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.collect-video-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}

.collect-video-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.collect-video-cover {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
}

.collect-video-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.collect-video-card:hover .collect-video-cover img {
  transform: scale(1.05);
}

.collect-video-cover .cover-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.collect-video-card:hover .collect-video-cover .cover-play-overlay {
  opacity: 1;
}

.collect-video-cover .cover-play-overlay .play-icon {
  font-size: 36px;
  color: white;
}

.collect-video-cover .cover-duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 1px 5px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: white;
}

.collect-video-stats {
  position: absolute;
  bottom: 6px;
  left: 6px;
  display: flex;
  gap: 8px;
}

.collect-video-stats .stat {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.collect-video-info {
  padding: 10px 12px;
}

.collect-video-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.collect-video-card:hover .collect-video-title {
  color: var(--color-primary);
}

.collect-video-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  font-size: 12px;
  color: var(--text-placeholder);
}

.collect-video-author {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collect-video-date {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Submission List */
.submission-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.submission-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--bg-card);
  transition: background var(--duration-fast) var(--ease-out);
}

.submission-item:hover {
  background: var(--bg-hover);
}

.submission-cover {
  position: relative;
  width: 160px;
  height: 100px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
}

.submission-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.submission-cover:hover img {
  transform: scale(1.05);
}

.submission-cover .cover-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.submission-cover:hover .cover-play-overlay {
  opacity: 1;
}

.submission-cover .cover-play-overlay .play-icon {
  font-size: 32px;
  color: white;
}

.submission-cover .cover-duration {
  position: absolute;
  bottom: 6px;
  right: 6px;
  padding: 1px 5px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: white;
}

.submission-info {
  flex: 1;
  min-width: 0;
}

.submission-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 6px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.submission-title:hover {
  color: var(--color-primary);
}

.submission-intro {
  font-size: 12px;
  color: var(--text-placeholder);
  margin: 0 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.submission-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.submission-meta .meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.submission-status {
  flex-shrink: 0;
}

.submission-actions {
  flex-shrink: 0;
}

.card-cover {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-normal) var(--ease-out);
}

.audio-card:hover .card-cover img {
  transform: scale(1.08);
}

.cover-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.audio-card:hover .cover-play-overlay {
  opacity: 1;
}

.cover-play-overlay .play-icon {
  font-size: 40px;
  color: white;
}

.cover-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  padding: 2px 6px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: white;
}

.card-info {
  padding: 12px;
}

.card-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.card-title:hover {
  color: var(--color-primary);
}

.card-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.card-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* ==========================================================================
   Empty State
   ========================================================================== */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-illustration {
  width: 240px;
  margin-bottom: 24px;
}

.empty-img {
  width: 100%;
  height: auto;
  border-radius: var(--radius-lg);
}

.empty-hint {
  font-size: 16px;
  color: var(--text-primary);
  margin: 0 0 8px;
  font-weight: 500;
}

.empty-sub-hint {
  font-size: 14px;
  color: var(--text-placeholder);
  margin: 0 0 24px;
}

.upload-btn {
  height: 44px;
  padding: 0 32px;
  font-size: 15px;
  border-radius: var(--radius-md);
}

/* ==========================================================================
   Edit Profile Modal
   ========================================================================== */

.edit-form {
  padding: 16px 0;
}

.form-item {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.avatar-upload-section {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--border-color);
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-actions {
  flex: 1;
}

.upload-hint {
  font-size: 12px;
  color: var(--text-placeholder);
  margin-top: 8px;
}

.birthday-picker {
  width: 100%;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

/* ==========================================================================
   Focus Page
   ========================================================================== */

.focus-sidebar {
  width: 200px;
  padding: 16px 0;
}

.focus-sidebar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  padding: 8px 20px 12px;
}

.focus-group-list {
  display: flex;
  flex-direction: column;
}

.focus-group-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
  font-size: 14px;
  color: var(--text-secondary);
}

.focus-group-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.focus-group-item.active {
  background: var(--color-primary);
  color: white;
  font-weight: 500;
  border-radius: var(--radius-md);
  margin: 0 8px;
  padding: 12px 12px;
}

.focus-group-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.focus-group-label {
  flex: 1;
}

.focus-group-count {
  font-size: 13px;
  opacity: 0.8;
}

.focus-divider {
  height: 1px;
  background: var(--border-color);
  margin: 12px 20px;
}

.focus-content {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.focus-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.focus-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.focus-header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.focus-filter-tabs {
  display: flex;
  gap: 4px;
}

.focus-filter-tab {
  padding: 6px 16px;
  border-radius: var(--radius-full);
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}

.focus-filter-tab:hover {
  background: var(--bg-hover);
}

.focus-filter-tab.active {
  background: var(--color-primary);
  color: white;
  font-weight: 500;
}

.focus-search-input {
  width: 180px;
  border-radius: var(--radius-full);
}

.focus-user-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.focus-user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}

.focus-user-card:hover {
  background: var(--bg-hover);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.focus-user-avatar {
  position: relative;
  flex-shrink: 0;
}

.focus-user-avatar img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
}

.focus-user-level {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}

.focus-user-info {
  flex: 1;
  min-width: 0;
}

.focus-user-name {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.focus-user-desc {
  font-size: 12px;
  color: var(--text-placeholder);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.focus-user-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}

.focus-user-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.focus-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

/* ==========================================================================
   Responsive
   ========================================================================== */

@media (max-width: 1024px) {
  .tabs-container {
    flex-direction: column;
    height: auto;
    padding: 12px 24px;
    gap: 12px;
  }

  .tabs-left {
    flex-wrap: wrap;
    justify-content: center;
  }

  .tabs-right {
    width: 100%;
    justify-content: center;
  }

  .tab-stats {
    display: none;
  }

  .main-container {
    flex-direction: column;
  }

  .content-sidebar {
    width: 100%;
    display: flex;
    padding: 8px;
    gap: 8px;
  }

  .filter-item {
    flex: 1;
    justify-content: center;
    padding: 10px 12px;
  }

  .filter-item.active {
    margin: 0;
  }

  .focus-sidebar {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px;
  }

  .focus-group-list {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .focus-group-item {
    padding: 8px 12px;
  }

  .focus-group-item.active {
    margin: 0;
  }

  .focus-divider {
    display: none;
  }

  .focus-user-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .focus-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .profile-banner {
    height: 200px;
  }

  .banner-user-info {
    bottom: -30px;
    padding: 0 16px;
    gap: 12px;
  }

  .user-avatar {
    width: 64px !important;
    height: 64px !important;
  }

  .username {
    font-size: 18px;
  }

  .profile-tabs-bar {
    margin-top: 38px;
  }

  .tab-item {
    padding: 0 10px;
    font-size: 13px;
  }

  .tab-search-input {
    width: 160px;
  }

  .profile-main {
    padding: 16px;
  }

  .audio-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 12px;
  }

  .video-card {
    flex-direction: column;
  }

  .video-card-cover {
    width: 100%;
    height: 180px;
  }

  .focus-user-grid {
    grid-template-columns: 1fr;
  }

  .focus-header-actions {
    flex-direction: column;
    width: 100%;
  }

  .focus-filter-tabs {
    width: 100%;
    justify-content: center;
  }

  .focus-search-input {
    width: 100%;
  }

  .collect-layout {
    flex-direction: column;
  }

  .collect-sidebar {
    width: 100%;
  }

  .collect-folder-list {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .collect-folder-item {
    padding: 6px 10px;
  }

  .collect-video-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .collect-filter-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .collect-filter-right {
    width: 100%;
  }

  .collect-search-input {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .profile-banner {
    height: 160px;
  }

  .banner-user-info {
    bottom: -24px;
  }

  .username-row {
    flex-wrap: wrap;
  }

  .tab-item {
    padding: 0 8px;
    font-size: 12px;
  }

  .audio-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .collect-video-grid {
    grid-template-columns: 1fr;
  }

  .collect-folder-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .collect-folder-cover {
    width: 100%;
    height: 120px;
  }

  .collect-folder-actions {
    flex-wrap: wrap;
  }
}
</style>
