# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Admin panel for 云笺青墨 (Yun Jian Qing Mo), a Bilibili-inspired audio/video platform. This is a **separate project** from `front-end/` (the user-facing site). Vue 3 + Ant Design Vue 4, no TypeScript.

## Build & Run Commands

```bash
# Install dependencies
npm install

# Development server (port 3001, proxies /api to http://localhost:8123)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

No linting, testing, or formatting scripts are configured.

## Architecture

### Routing & Auth

Routes defined in `src/router/index.js` using `createWebHistory()`. The `/login` route is standalone; all other pages are children of `AdminLayout.vue`.

**No router navigation guards.** Auth is checked imperatively in `AdminLayout.vue` on mount — it calls `userStore.checkLoginStatus()` (which hits `GET /admin/getAdminInfo`). If the session is invalid, the admin is redirected to `/login`. This single check covers all admin pages.

### State Management

Single Pinia store (`src/stores/user.js`, Options API style) manages only the current admin's info. State is in-memory only (no persistence plugin) — `checkLoginStatus()` re-fetches from the backend session on every layout mount.

### API Layer

`src/utils/request.js` creates an Axios instance with `baseURL: '/api'` and 10s timeout. The response interceptor unwraps `response.data`, checks `res.code === 200 || res.code === 0`, and returns `res.data`. On error it shows `message.error()`.

API modules in `src/api/`:
- `admin.js` — admin auth, admin CRUD, user management (the **active** API module used by pages)
- `submission.js` — video audit pipeline (pending list, detail, approve/reject)
- `video.js` — video listing and recommendation
- `category.js` — category CRUD
- `comment.js` — comment moderation
- `user.js` — largely **unused** by this admin panel (duplicates admin.js endpoints for user endpoints)

All requests use session cookies (no JWT tokens). The backend is Spring Boot at `http://localhost:8123`.

### Vite Proxy

Dev server proxies to `http://localhost:8123`:
- `/api` — prefix stripped (e.g., `/api/admin/login` → `/admin/login`)
- `/video`, `/video_cover`, `/avatar`, `/comment_img` — static file passthrough
- `/video` proxy forwards `Range` headers for video streaming

### Pages

| Route | Page | Purpose |
|-------|------|---------|
| `/` | DashboardPage | Stats overview (video/category/pending counts) |
| `/audit` | VideoAuditPage | Review pending submissions; uses `mpegts.js` for `.ts` video playback |
| `/catalog` | VideoCatalogPage | Manage published videos (recommend/cancel) |
| `/category` | CategoryManagePage | Category CRUD |
| `/comment` | CommentManagePage | Comment moderation (pin/unpin/delete) |
| `/user` | UserManagePage | Disable/enable users |
| `/admin` | AdminManagePage | Admin CRUD (super admin role=2 only) |

### Video Audit Workflow

`VideoAuditPage.vue` uses `mpegts.js` to play `.ts` video files in-browser for review. Players are initialized with a 300ms delay after modal animation completes and must be properly destroyed on modal close and component unmount. Audit actions: approve (status=3) or reject with reason (status=4).

Backend status codes: 0=转码中, 1=转码失败, 2=待审核, 3=审核成功, 4=审核失败.

### Admin Role System

Role 2 = super admin, Role 1 = regular admin. Only super admins can add/disable/enable other admins. Super admins cannot disable other super admins or themselves. Current admin identified by `adminId` match.

### Pagination Pattern

Tables use Ant Design's built-in pagination with `reactive()` for pagination state. Server-side pagination with `pageNum`/`pageSize` params. Response format: `{ records: [], total: number }`.

### Design Tokens

`src/assets/styles/admin.css` defines global CSS reset and design tokens. The UI uses a pink/purple glassmorphism aesthetic with gradient backgrounds and decorative CSS animations. Ant Design theme primary color is `#00a1d6` (set in `App.vue` ConfigProvider), but the custom CSS heavily uses `#ff5c8d`, `#a855f7`, `#c084fc`. Common CSS class patterns: `.cute-btn`, `.cute-table`, `.cute-modal`, `.cute-input`, `.cute-tag`, `.cute-form` — all customized via `:deep()` selectors.

## Key Patterns

- **All components use `<script setup>`** — no Options API components
- **No separate component files** — all UI is inline within page components; no `components/` directory
- **No TypeScript** — plain JavaScript throughout
- **Session-based auth** — backend stores admin info in Redis-backed session; frontend relies on session cookies
- **Path alias** — `@` maps to `./src` (configured in `vite.config.js`)
- **Ant Design Vue fully imported** — `app.use(Antd)` registers all components globally (no tree-shaking)
- **Error handling** — most errors are caught and silently handled; the Axios response interceptor displays errors via `message.error()`. Exception: `CommentManagePage` has explicit `message.error()` calls.
- **Chinese-language UI** — all labels, messages, and comments are in Chinese

## Known Issues

- **`api/user.js` is largely unused** — pages import from `api/admin.js` instead. The user API functions for login/logout/getUserInfo/getCaptcha are never imported.
- **No navigation guards** — auth checking is layout-level only; direct URL access to child routes still goes through the layout
- **State not persisted** — Pinia store clears on page refresh; `checkLoginStatus()` must re-fetch from backend
- **`dist/` committed to git** — production build output is in version control
