# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run

```bash
# Install dependencies
npm install

# Development server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

No linting, testing, or formatting scripts are configured.

## Architecture

Vue 3 SPA — Bilibili-inspired audio/video platform frontend. Stack: Vue 3 (Composition API, `<script setup>`) + Ant Design Vue 4 + Pinia + Vue Router 4 + Axios.

Key dependencies: `mpegts.js` (TS video streaming in AudioDetailPage), `vue-danmaku` (barrage/danmaku overlay in AudioDetailPage), `@stomp/stompjs` + `sockjs-client` (WebSocket chat in LiveDetailPage).

Theme: App.vue sets Ant Design `colorPrimary: '#00a1d6'` (Bilibili blue) with `borderRadius: 4` while `main.css` design tokens use `--color-primary: #FB7299` (Bilibili pink) with `--radius-md: 8px` — these two color schemes and border radius values currently conflict.

No `.env` files exist — API base URL (`/api`), dev port (3000), and proxy target (`localhost:8123`) are all hardcoded in source files.

### API Layer

- `src/utils/request.js` — Axios instance, `baseURL: '/api'`, 10s timeout. Request interceptor is a pass-through (no auth header injection; session auth relies on browser cookies). Response interceptor unwraps `response.data` automatically (returns `res.data` when `code === 0 || code === 200`). Error interceptor shows `message.error()` for all failures — no 401-specific handling or redirect to login.
- `src/api/user.js` — Login (POST `/user/login` body + captcha query param), register, logout, getUserInfo, getCaptcha, checkCaptcha, updateUserInfo
- `src/api/video.js` — getHotVideo, getVideoByCategory, getVideoById, getVideoBatch, getVideoDetailFile, getNewVideo, getVideoByUserId, getVideoBarrage, addVideoBarrage, getVideoTs (blob), updateVideoInteraction, getApprovedVideoCount, searchVideoByName (ES-powered)
- `src/api/upload.js` — Chunked upload pipeline (uploadSingle, getUploadProgress, uploadVideoChunk, mergeChunks, deleteVideo, getMaxChunks), uploadCover, uploadAvatar, uploadCommentImg, submitVideo, getUserSubmissions, getSubmissionDetail, updateSubmission, deleteSubmission
- `src/api/category.js` — getAllCategory
- `src/api/userAction.js` — addUserAction (like/favorite/coin), getUserAction (check user's action status on a video), getUserCollectVideoList
- `src/api/focus.js` — addUserFocus, cancelUserFocus, getUserFocusList (follow/unfollow users). All three endpoints use POST with query params (not body).
- `src/api/comment.js` — getVideoCommentList, addVideoComment, actionComment (like/dislike toggle), topComment (pin/unpin toggle, requires video UP owner), getOnlineCount (Redis heartbeat-based viewer count, poll every ~5s)

All endpoints must match the backend `com.audio.graduation_project_audio_website.controller` package. Do not invent or mock API calls.

### Vite Proxy

Dev server proxies `/api/*` to `http://localhost:8123` with prefix stripping. `/api/user/login` → `http://localhost:8123/user/login`.

Static file proxies (`/video_cover/*`, `/avatar/*`, `/video/*`) use `changeOrigin: true` with **no prefix rewriting** — paths pass through unchanged. Note: the `/video` proxy entry could ambiguously match `/video_cover` paths, but Vite matches more specific prefixes first.

### Routing (`src/router/index.js`)

- `/` → MainLayout (header + category nav + bottom player bar) with nested children: Home, AudioDetail (`/audio/:id`), UserProfile (`/user/:id`, `/user/profile`), Search, LiveHome (`/live`), LiveDetail (`/live/:id`)
- `/login`, `/register`, `/upload` — standalone pages outside MainLayout
- **No 404/catch-all route** — unknown paths render blank pages
- Route order matters: `/user/profile` is listed before `/user/:id` so it isn't captured as a param
- No navigation guards; auth checks are done in components via `useUserStore`

### Layout (`src/layouts/MainLayout.vue`)

MainLayout is the shell for all authenticated browsing pages. It contains:
- **Sticky header**: Logo, nav links, center search box (navigates to `/search?q=...`), right-side user area (avatar popover with dropdown: profile link, theme toggle, settings link, logout). Unauthenticated users see login/register buttons.
- **Bottom player bar** (fixed, always present): Cover art, title/author, play/pause, time display, volume slider. Controlled via a `<audio>` element with `currentAudio` reactive state. The player bar is **not** a global store — it's local to MainLayout and lost on navigation to standalone pages (login, register, upload).
- **Login status**: `checkLoginStatus()` is called in `onMounted` to restore session state on page load.
- Theme toggle: switches between default (light) and `theme-pink` via `localStorage('theme')` and `document.documentElement.classList.toggle('theme-pink')`.

### State (`src/stores/user.js`)

Single Pinia store: `useUserStore` (Options API style, not Composition API). Tracks `userInfo` object and `isLoggedIn` getter. `checkLoginStatus()` calls `getUserInfo()` on app init — on failure, silently clears user state. **No persistence mechanism** — page refresh loses all state and requires a server round-trip via `checkLoginStatus()`. `logout()` always clears client state even if server-side session destruction fails.

### Design System (`src/assets/styles/main.css`)

Bilibili-inspired CSS custom properties. Primary color: `--color-primary: #FB7299` (B站粉). Supports a `theme-pink` variant toggled via `localStorage('theme') === 'pink'` → adds `html.theme-pink` class. All components use these tokens — do not hardcode colors.

8pt spacing grid, `--radius-md: 8px` default, `--navbar-height: 64px`. Responsive breakpoints at 1024px (navbar shrinks to 56px, grid becomes 3-col), 768px (2-col), 480px. Font stack: `"PingFang SC", "Microsoft YaHei", -apple-system, sans-serif` (Chinese-first). `main.css` imports after Ant Design's reset CSS, so its CSS reset (`* { margin: 0; padding: 0 }`) and font-family override Ant Design defaults. Includes `prefers-reduced-motion` support. Utility classes: `.card` (hover lift), `.btn`/`.btn-primary`/`.btn-secondary`, `.tag`, `.grid`/`.grid-4`/`.grid-5`, `.skeleton`.

### Key Patterns

- `@` alias resolves to `src/`
- Pages use scoped `<style>` blocks — each page is self-contained with its own CSS
- No shared component library; all UI is inline in pages/layout
- `message` from ant-design-vue for toast notifications
- Backend returns `BaseResponse<T>`: `{"code": 0, "data": <T>, "message": "ok"}` — Axios interceptor handles this
- Pagination: backend returns MyBatis-Plus `IPage` with `{ records, total, size, current }`
- `getVideoTs` in `video.js` uses raw `axios` (not the `request` instance) because it returns binary `blob` data — it manually checks for JSON errors within blob responses
- `addVideoComment` and `actionComment` in `comment.js` use `URLSearchParams` with `application/x-www-form-urlencoded` Content-Type (not JSON body) to match backend `@RequestParam` expectations
- `updateVideoInteraction` in `video.js` also uses `URLSearchParams` with form-urlencoded encoding
- Search uses **Elasticsearch** — `SearchPage` calls `searchVideoByName` (ES-powered with server-side pagination), not client-side filtering
- `UploadPage` has its own header bar (does not use MainLayout); accepts video/audio files, files >100MB use chunked upload (5MB chunks), <=100MB use `uploadSingle`
- User action types (from `userAction.js`): `actionType` 2=like video, 3=favorite/collect video, 4=coin video — actions toggle (add/remove)
- Comment action types (from `comment.js`): `actionType` 0=like, 1=dislike — also toggle
- `video.js` `getVideoTs` casts `videoID` and `fileId` to `String()` explicitly to avoid JS precision loss with large IDs
- `video.js` contains `console.log` debug statements that should be removed for production
- **No frontend `.gitignore` (resolved)** — `front-end/.gitignore` now covers `node_modules/` and `dist/`
- **No global Vue error handler** — unhandled component errors only appear in browser console
