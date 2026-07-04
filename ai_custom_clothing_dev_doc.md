# AI 定制服装工坊 功能开发文档

## 文档信息

| 项目 | 内容 |
|------|------|
| 文档版本 | v1.0 |
| 创建日期 | 2026-06-20 |
| 状态 | 开发中 |
| 优先级 | P0 |

---

## 1. 技术架构概览

### 1.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           客户端层 (Client)                              │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐       │
│  │   PC Web 端     │  │   移动端 H5      │  │   抖音小程序     │       │
│  │   (Vue3)       │  │   (Vue3)        │  │   (Taro)        │       │
│  │   Element Plus  │  │   Vant 4        │  │                 │       │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘       │
│           │                    │                    │                   │
│           └────────────────────┼────────────────────┘                   │
│                                │                                        │
│                                ▼                                        │
│                    ┌───────────────────────┐                            │
│                    │   响应式布局 / 自适应   │                            │
│                    │   共享同一套 API 接口   │                            │
│                    └───────────────────────┘                            │
└─────────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        网关层 (Gateway)                                  │
│                    Nginx / API Gateway                                   │
│              负载均衡 | 限流 | 鉴权 | 路由分发                            │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐
│   业务服务层       │  │   AI 服务层        │  │   文件服务层       │
│   (Node.js)       │  │   (Python/FastAPI) │  │   本地存储/MinIO  │
│                   │  │                   │  │                   │
│ - 用户服务         │  │ - 图案生成         │  │ - 图片存储         │
│ - 订单服务         │  │ - 图像处理         │  │ - 本地文件管理     │
│ - 定制服务         │  │ - DTF 优化         │  │ - CDN 加速         │
└─────────┬─────────┘  └─────────┬─────────┘  └───────────────────┘
          │                       │
          ▼                       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        数据层 (Data)                                     │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                   │
│   │  PostgreSQL │  │    Redis    │  │   MongoDB   │                   │
│   │  业务数据    │  │  缓存/会话   │  │  设计草稿   │                   │
│   └─────────────┘  └─────────────┘  └─────────────┘                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2 技术栈选型

#### 前端技术栈

| 技术 | 选型 | 版本 | 说明 |
|------|------|------|------|
| **PC Web 框架** | Vue 3 | ^3.4 | Composition API + TypeScript |
| **H5 框架** | Vue 3 | ^3.4 | Composition API + TypeScript |
| **PC UI 组件库** | Element Plus | ^2.5 | PC 端组件库 |
| **H5 UI 组件库** | Vant 4 | ^4.5 | 移动端组件库 |
| **状态管理** | Pinia | ^2.1 | 轻量级，比 Vuex 更适合移动端 |
| **路由管理** | Vue Router | ^4.2 | SPA 路由 |
| **构建工具** | Vite | ^5.0 | 快速构建 |
| **响应式布局** | TailwindCSS | ^3.4 | 响应式工具类 |
| **Canvas 处理** | Fabric.js | ^6.0 | 图案拖拽/缩放/旋转 |
| **HTTP 客户端** | Axios | ^1.6 | 请求拦截/统一错误处理 |
| **图片处理** | Compressor.js | ^2.0 | 图片压缩 |
| **动画库** | Lottie | ^1.0 | 加载动画 |

> **多端复用策略**: Web 端和 H5 端共享 API 服务层、状态管理逻辑、Canvas 编辑器核心组件，仅 UI 组件库和布局适配不同。

#### 后端技术栈

| 技术 | 选型 | 版本 | 说明 |
|------|------|------|------|
| 运行时 | Node.js | ^20 | LTS 版本 |
| 框架 | NestJS | ^10 | 企业级框架，模块化设计 |
| 数据库 | PostgreSQL | ^15 | 主业务数据 |
| 缓存 | Redis | ^7 | 会话/缓存/队列 |
| 文档数据库 | MongoDB | ^6 | 设计草稿/非结构化数据 |
| ORM | Prisma | ^5 | 类型安全的数据库操作 |
| AI 框架 | FastAPI | ^0.100 | Python AI 服务 |
| AI 模型 | Stable Diffusion | - | 图案生成 (本地部署) |
| 文件存储 | 本地存储 / MinIO | - | 图片存储 (开发用本地，生产可用 MinIO) |
| 消息队列 | BullMQ | - | 异步任务队列 |

---

## 2. 项目结构

### 2.1 项目目录结构

```
ai-custom-clothing/
├── apps/
│   ├── web/                      # PC Web 端
│   │   ├── src/
│   │   │   ├── assets/
│   │   │   │   ├── styles/      # 全局样式
│   │   │   │   └── images/      # 图片资源
│   │   │   ├── components/      # 通用组件
│   │   │   │   ├── common/
│   │   │   │   ├── design/
│   │   │   │   └── editor/
│   │   │   ├── composables/     # 组合式函数（共享）
│   │   │   ├── pages/          # 页面组件
│   │   │   ├── services/       # API 服务层
│   │   │   ├── stores/         # Pinia 状态管理
│   │   │   ├── router/
│   │   │   └── utils/
│   │   ├── .env.example
│   │   └── vite.config.ts
│   │
│   └── h5/                      # 移动端 H5
│       ├── src/                  # 结构同 web 目录
│       ├── .env.example
│       └── vite.config.ts
│
├── packages/
│   ├── shared/                  # 共享包
│   │   ├── types/              # 共享类型定义
│   │   ├── utils/              # 共享工具函数
│   │   ├── constants/           # 共享常量
│   │   ├── composables/         # 共享组合式函数
│   │   └── api/                # 共享 API 服务
│   │
│   └── ui/                     # 共享 UI 组件（适配器模式）
│       ├── src/
│       │   ├── Button.vue       # 统一按钮组件
│       │   ├── Card.vue         # 统一卡片组件
│       │   ├── Modal.vue
│       │   └── ...
│       └── package.json
│
├── ai-service/                  # AI 服务 (Python)
├── api/                         # 后端 API (Node.js/NestJS)
│
├── docker-compose.yml
├── package.json                 # 根目录 workspace 配置
└── README.md
```

### 2.2 前端项目结构 (H5)

```
ai-custom-clothing/apps/h5/
├── public/
│   ├── mockups/              # T恤/卫衣模板图
│   │   ├── tshirt-white.png
│   │   ├── tshirt-black.png
│   │   ├── tshirt-gray.png
│   │   ├── tshirt-beige.png
│   │   ├── tshirt-pink.png
│   │   ├── tshirt-blue.png
│   │   └── hoodie-mockup.psd
│   ├── icons/                # SVG 图标
│   └── sounds/               # 音效文件 (可选)
├── src/
│   ├── assets/
│   │   ├── styles/           # 全局样式
│   │   │   ├── variables.scss
│   │   │   ├── reset.scss
│   │   │   └── mixins.scss
│   │   └── images/          # 本地图片资源
│   ├── components/          # 通用组件
│   │   ├── common/
│   │   │   ├── BottomActionBar.vue
│   │   │   ├── LoadingSpinner.vue
│   │   │   ├── Toast.vue
│   │   │   └── Modal.vue
│   │   ├── design/
│   │   │   ├── StepProgress.vue
│   │   │   ├── CategoryCard.vue
│   │   │   ├── OptionChip.vue
│   │   │   ├── StyleCard.vue
│   │   │   ├── ColorSwatch.vue
│   │   │   ├── SizeSelector.vue
│   │   │   └── DesignResultCard.vue
│   │   └── editor/
│   │       ├── GarmentMockupEditor.vue
│   │       ├── PatternOverlay.vue
│   │       └── EditorControls.vue
│   ├── composables/          # 组合式函数
│   │   ├── useDesignDraft.ts
│   │   ├── useImageGenerator.ts
│   │   ├── useFabricCanvas.ts
│   │   └── useSubmission.ts
│   ├── pages/               # 页面组件
│   │   ├── index/
│   │   │   └── IndexPage.vue
│   │   ├── food/
│   │   │   ├── FoodSelectPage.vue
│   │   │   ├── StyleSelectPage.vue
│   │   │   └── GeneratingPage.vue
│   │   ├── result/
│   │   │   └── ResultSelectPage.vue
│   │   ├── garment/
│   │   │   └── GarmentSelectPage.vue
│   │   ├── editor/
│   │   │   └── PatternEditorPage.vue
│   │   └── confirm/
│   │       └── ConfirmPage.vue
│   ├── services/            # API 服务层
│   │   ├── api/
│   │   │   ├── index.ts
│   │   │   ├── design.ts
│   │   │   └── upload.ts
│   │   └── types/
│   │       └── index.ts
│   ├── stores/              # Pinia 状态管理
│   │   ├── design.ts        # 定制草稿状态
│   │   ├── user.ts          # 用户状态
│   │   └── app.ts           # 全局应用状态
│   ├── router/
│   │   └── index.ts
│   ├── utils/              # 工具函数
│   │   ├── canvas.ts        # Canvas 相关
│   │   ├── image.ts         # 图片处理
│   │   ├── storage.ts       # 本地存储
│   │   └── validation.ts    # 表单验证
│   ├── App.vue
│   └── main.ts
├── tests/
│   ├── unit/
│   └── e2e/
├── .env.example
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### 2.3 PC Web 端项目结构

```
ai-custom-clothing/apps/web/
├── public/
│   ├── mockups/              # T恤/卫衣模板图 (同 H5)
│   └── images/               # Web 端专用图片
├── src/
│   ├── assets/
│   │   ├── styles/           # 全局样式
│   │   │   ├── variables.scss
│   │   │   ├── element-variables.scss  # Element Plus 主题变量
│   │   │   └── reset.scss
│   │   └── images/
│   ├── components/          # 通用组件
│   │   ├── common/
│   │   │   ├── AppHeader.vue      # PC 端头部导航
│   │   │   ├── AppSidebar.vue     # 侧边栏
│   │   │   ├── AppFooter.vue      # 页脚
│   │   │   ├── PageContainer.vue  # 页面容器
│   │   │   └── ...
│   │   ├── design/          # 定制相关组件 (PC 适配)
│   │   │   ├── StepProgress.vue
│   │   │   ├── CategoryCard.vue
│   │   │   ├── StyleCard.vue
│   │   │   ├── ColorSwatch.vue
│   │   │   ├── SizeSelector.vue
│   │   │   └── DesignResultCard.vue
│   │   └── editor/
│   │       ├── GarmentMockupEditor.vue  # Canvas 编辑器 (PC 优化版)
│   │       └── EditorControls.vue
│   ├── composables/          # 组合式函数
│   │   ├── useDesignDraft.ts
│   │   ├── useImageGenerator.ts
│   │   ├── useFabricCanvas.ts
│   │   └── useSubmission.ts
│   ├── pages/               # 页面组件
│   │   ├── index/
│   │   │   └── IndexPage.vue      # 首页
│   │   ├── design/
│   │   │   ├── DesignStudio.vue   # 设计工作室 (PC 特色)
│   │   │   ├── CategorySelect.vue
│   │   │   ├── ThemeSelect.vue
│   │   │   ├── StyleSelect.vue
│   │   │   └── GeneratingPage.vue
│   │   ├── result/
│   │   │   └── ResultSelectPage.vue
│   │   ├── editor/
│   │   │   └── PatternEditorPage.vue
│   │   └── confirm/
│   │       └── ConfirmPage.vue
│   ├── services/            # API 服务层 (可复用 H5)
│   ├── stores/              # Pinia 状态管理
│   ├── router/
│   │   └── index.ts
│   ├── utils/
│   ├── App.vue
│   └── main.ts
├── tests/
├── .env.example
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### 2.2 后端项目结构

```
ai-custom-clothing-api/
├── src/
│   ├── modules/
│   │   ├── auth/            # 认证模块
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── strategies/
│   │   ├── user/            # 用户模块
│   │   ├── design/          # 设计/图案模块
│   │   │   ├── design.module.ts
│   │   │   ├── design.controller.ts
│   │   │   ├── design.service.ts
│   │   │   ├── design.entity.ts
│   │   │   ├── design.dto.ts
│   │   │   └── design.repository.ts
│   │   ├── generator/       # AI 生成模块
│   │   │   ├── generator.module.ts
│   │   │   ├── generator.controller.ts
│   │   │   ├── generator.service.ts
│   │   │   └── generators/
│   │   │       └── food.generator.ts
│   │   ├── garment/         # 服装模块
│   │   └── submission/      # 提交/订单模块
│   ├── common/
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   └── ai.ts
│   ├── ai-service/          # AI 服务 (Python FastAPI)
│   │   ├── main.py
│   │   ├── routers/
│   │   ├── services/
│   │   │   ├── image_generation.py
│   │   │   └── dtf_optimization.py
│   │   └── models/
│   └── main.ts
├── prisma/
│   └── schema.prisma
├── Dockerfile
└── docker-compose.yml
```

---

## 3. 数据库设计

### 3.1 本地开发环境配置

#### 3.1.1 PostgreSQL 本地安装与配置

```bash
# macOS 使用 Homebrew 安装
brew install postgresql@15
brew services start postgresql@15

# 创建数据库
createdb ai_custom_clothing

# 连接数据库
psql -d ai_custom_clothing
```

#### 3.1.2 Redis 本地安装与配置

```bash
# macOS 使用 Homebrew 安装
brew install redis
brew services start redis

# 测试连接
redis-cli ping
```

#### 3.1.3 Prisma 环境变量配置

```bash
# .env 文件 (开发环境)
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ai_custom_clothing"
REDIS_URL="redis://localhost:6379"
```

### 3.2 PostgreSQL 业务数据库

#### 用户表 (users)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    openid VARCHAR(128) UNIQUE,          -- 微信/抖音 openid
    nickname VARCHAR(64),
    avatar_url TEXT,
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_openid ON users(openid);
```

#### 设计方案表 (designs)

```sql
CREATE TABLE designs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    category VARCHAR(32) NOT NULL,        -- food, zodiac, pet, portrait, hot
    theme VARCHAR(128),                  -- 主题名称
    custom_text VARCHAR(128),            -- 定制文字
    style VARCHAR(32) NOT NULL,          -- 风格标识
    extra_prompt TEXT,                    -- 额外描述
    design_image_url TEXT,               -- AI 生成的设计图
    preview_image_url TEXT,              -- 预览合成图
    status VARCHAR(16) DEFAULT 'draft',   -- draft, submitted, confirmed, produced
    source VARCHAR(16) DEFAULT 'h5',      -- h5, douyin, admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_designs_user ON designs(user_id);
CREATE INDEX idx_designs_status ON designs(status);
CREATE INDEX idx_designs_category ON designs(category);
```

#### 服装定制表 (garment_orders)

```sql
CREATE TABLE garment_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    design_id UUID REFERENCES designs(id),
    user_id UUID REFERENCES users(id),
    garment_type VARCHAR(32) NOT NULL,   -- tshirt, hoodie
    garment_color VARCHAR(32) NOT NULL,   -- white, black, gray, beige, pink, blue
    size VARCHAR(16) NOT NULL,           -- S, M, L, XL, 2XL, 110, 120, 130
    placement_x DECIMAL(10, 2) DEFAULT 0,
    placement_y DECIMAL(10, 2) DEFAULT 0,
    placement_scale DECIMAL(5, 3) DEFAULT 1,
    placement_rotation DECIMAL(10, 2) DEFAULT 0,
    final_preview_url TEXT,              -- 最终预览图
    customer_name VARCHAR(64),
    customer_phone VARCHAR(20),
    shipping_address TEXT,
    status VARCHAR(16) DEFAULT 'pending', -- pending, confirmed, producing, shipped, completed
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_orders_design ON garment_orders(design_id);
CREATE INDEX idx_orders_user ON garment_orders(user_id);
CREATE INDEX idx_orders_status ON garment_orders(status);
```

### 3.3 Prisma Schema 定义

> **注意**: Prisma 读取 DATABASE_URL 环境变量连接本地 PostgreSQL 数据库

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")  // 本地: postgresql://postgres:password@localhost:5432/ai_custom_clothing
}

model User {
  id        String   @id @default(uuid())
  openid    String?  @unique
  nickname  String?
  avatarUrl String?
  phone     String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  designs   Design[]
  orders    GarmentOrder[]

  @@map("users")
}

model Design {
  id              String   @id @default(uuid())
  userId          String?  @map("user_id")
  user            User?     @relation(fields: [userId], references: [id])
  category        String
  theme           String?
  customText      String?  @map("custom_text")
  style           String
  extraPrompt     String?  @map("extra_prompt")
  designImageUrl  String?  @map("design_image_url")
  previewImageUrl String?  @map("preview_image_url")
  status          String   @default("draft")
  source          String   @default("h5")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  orders          GarmentOrder[]

  @@map("designs")
  @@index([userId])
  @@index([status])
  @@index([category])
}

model GarmentOrder {
  id               String   @id @default(uuid())
  designId         String?  @map("design_id")
  design           Design?  @relation(fields: [designId], references: [id])
  userId           String?  @map("user_id")
  user             User?    @relation(fields: [userId], references: [id])
  garmentType      String   @map("garment_type")
  garmentColor     String   @map("garment_color")
  size             String
  placementX       Decimal? @default(0) @map("placement_x") @db.Decimal(10, 2)
  placementY       Decimal? @default(0) @map("placement_y") @db.Decimal(10, 2)
  placementScale   Decimal? @default(1) @map("placement_scale") @db.Decimal(5, 3)
  placementRotation Decimal? @default(0) @map("placement_rotation") @db.Decimal(10, 2)
  finalPreviewUrl  String?  @map("final_preview_url")
  customerName     String?  @map("customer_name")
  customerPhone    String?  @map("customer_phone")
  shippingAddress  String?  @map("shipping_address")
  status           String   @default("pending")
  adminNotes       String?  @map("admin_notes")
  createdAt        DateTime @default(now()) @map("created_at")
  updatedAt        DateTime @updatedAt @map("updated_at")

  @@map("garment_orders")
  @@index([designId])
  @@index([userId])
  @@index([status])
}
```

### 3.4 MongoDB 设计草稿集合

```javascript
// 数据库: ai_custom
// 集合: design_drafts

{
  _id: ObjectId,
  sessionId: "sess_xxx",              // 浏览器会话 ID
  userId: "uuid",                     // 绑定用户后填充
  
  // 步骤数据
  steps: {
    category: {
      selected: "food",
      timestamp: ISODate
    },
    theme: {
      selected: "甜甜圈",
      isCustom: false,
      timestamp: ISODate
    },
    style: {
      selected: "cute_sticker",
      customText: "Luna",
      extraPrompt: "粉色甜甜圈，带星星和奶油",
      timestamp: ISODate
    },
    generation: {
      taskId: "task_001",
      status: "success",           // pending, generating, success, failed
      results: [
        {
          id: "design_001",
          imageUrl: "https://...",
          style: "cute_sticker"
        }
      ],
      timestamp: ISODate
    },
    garment: {
      type: "tshirt",
      color: "white",
      size: "M",
      timestamp: ISODate
    },
    placement: {
      x: 0,
      y: -10,
      scale: 1,
      rotation: 0,
      timestamp: ISODate
    }
  },
  
  // 选中的最终设计
  selectedDesignId: "design_001",
  
  // 版本控制
  version: 1,
  
  // 时间戳
  createdAt: ISODate,
  updatedAt: ISODate,
  expiresAt: ISODate                // 7 天后过期
}

// 索引
db.design_drafts.createIndex({ sessionId: 1 });
db.design_drafts.createIndex({ userId: 1 });
db.design_drafts.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 });  // TTL 7天
```

### 3.5 Redis 缓存设计

| Key 模式 | 类型 | TTL | 说明 |
|---------|------|-----|------|
| `design:task:{taskId}` | Hash | 30min | AI 生成任务状态 |
| `design:result:{designId}` | String | 24h | 生成的图案结果缓存 |
| `user:session:{sessionId}` | String | 7d | 用户会话数据 |
| `rate:generate:{userId}` | String | 1h | 用户生成频率限制 |
| `category:styles:{category}` | String | 24h | 类别风格配置缓存 |

---

## 4. 多端适配策略

### 4.1 响应式布局策略

项目采用 **Monorepo + 适配器模式** 实现 Web 端和 H5 端代码复用：

```
┌────────────────────────────────────────────────────────────┐
│                      packages/shared                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  types   │  │  utils   │  │ constants│  │ composables│ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              packages/ui (适配器组件)                 │   │
│  │   AppButton | AppCard | AppModal | AppForm | ...    │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┴─────────────────────┐
        ▼                                           ▼
┌───────────────────┐                     ┌───────────────────┐
│     apps/web      │                     │      apps/h5      │
│                   │                     │                   │
│  Element Plus UI  │                     │    Vant 4 UI      │
│                   │                     │                   │
│  共享 components  │◄──── 适配器桥接 ────►│   共享 components │
│                   │                     │                   │
│  PC 专属布局组件  │                     │  H5 专属布局组件   │
└───────────────────┘                     └───────────────────┘
```

### 4.2 组件适配器模式

```typescript
// packages/ui/src/AppButton.vue
<template>
  <!-- Web 端使用 Element Plus -->
  <el-button v-if="isWeb" v-bind="$attrs">
    <slot />
  </el-button>
  
  <!-- H5 端使用 Vant -->
  <van-button v-else v-bind="$attrs">
    <slot />
  </van-button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  variant?: 'primary' | 'secondary';
}>();

const isWeb = computed(() => import.meta.env.VITE_APP_TARGET === 'web');
</script>
```

### 4.3 响应式断点

| 断点 | 设备 | 布局 |
|------|------|------|
| < 576px | 手机竖屏 | H5 移动端布局 |
| 576-768px | 手机横屏/小平板 | H5 移动端布局 |
| 768-1024px | 平板 | PC 简化布局 |
| > 1024px | PC 桌面 | PC 完整布局 |

### 4.4 Web 端特有功能

| 功能 | 说明 |
|------|------|
| **设计工作室** | PC 端提供完整的设计工作区，可同时预览多种颜色 |
| **快捷键支持** | Ctrl+S 保存、Ctrl+Z 撤销、Ctrl+C/V 复制粘贴 |
| **拖拽排序** | 设计元素拖拽排序，更高效 |
| **多图比较** | 多个设计方案并排对比 |
| **批量导出** | 批量导出设计图和预览图 |
| **历史版本** | 支持设计历史版本回溯 |

### 4.5 H5 端特有功能

| 功能 | 说明 |
|------|------|
| **手势操作** | 支持双指缩放图案、滑动切换选项 |
| **相机/相册** | 可拍摄照片或从相册选择作为素材 |
| **分享功能** | 生成分享图片或链接 |
| **消息推送** | 生成进度通知 |

### 4.6 共享状态同步

Web 端和 H5 端通过同一套 API 与后端交互，用户在同一账号下可跨端同步：

```typescript
// stores/design.ts - 共享设计状态
export const useDesignStore = defineStore('design', () => {
  // 设计草稿同步到服务器
  watch(draft, async (newDraft) => {
    if (newDraft) {
      await saveDraftToServer(newDraft);
    }
  }, { deep: true });

  // 从服务器恢复草稿
  async function restoreDraft() {
    const savedDraft = await fetchDraftFromServer();
    if (savedDraft) {
      draft.value = savedDraft;
    }
  }

  return { draft, restoreDraft };
});
```

---

## 5. API 接口设计

### 4.1 接口基础规范

**基础 URL**

```
测试环境: https://api-dev.example.com/v1
生产环境: https://api.example.com/v1
```

**通用请求头**

```
Content-Type: application/json
Authorization: Bearer {token}           // 需授权接口
X-Session-Id: {sessionId}              // 会话 ID
X-Client-Version: 1.0.0                // 客户端版本
X-Device-Id: {deviceId}                // 设备 ID
```

**通用响应格式**

```typescript
// 成功响应
{
  "code": 0,
  "message": "success",
  "data": { ... }
}

// 错误响应
{
  "code": 10001,
  "message": "参数错误",
  "data": null,
  "errors": [
    { "field": "theme", "message": "主题不能为空" }
  ]
}
```

**错误码定义**

| 错误码 | 说明 |
|-------|------|
| 0 | 成功 |
| 10001 | 参数错误 |
| 10002 | 签名验证失败 |
| 20001 | 资源不存在 |
| 30001 | 权限不足 |
| 40001 | 业务逻辑错误 |
| 50001 | 服务器内部错误 |
| 50002 | AI 服务不可用 |
| 50003 | AI 生成超时 |
| 50004 | 文件上传失败 |

### 4.2 AI 图案生成接口

#### 4.2.1 创建生成任务

```
POST /api/v1/design/generate
```

**请求参数**

```typescript
interface GenerateDesignRequest {
  category: "food" | "zodiac" | "pet" | "portrait" | "hot";
  theme: string;                          // 主题名称
  customText?: string;                     // 定制文字
  style: string;                           // 风格标识
  extraPrompt?: string;                     // 额外描述
  negativePrompt?: string;                 // 反向提示词
  resolution?: number;                     // 输出分辨率，默认 1024
  count?: number;                          // 生成数量，默认 4
}
```

**请求示例**

```json
{
  "category": "food",
  "theme": "甜甜圈",
  "customText": "Luna",
  "style": "cute_sticker",
  "extraPrompt": "粉色甜甜圈，带星星和奶油，适合白色 T 恤",
  "count": 4
}
```

**响应示例**

```typescript
interface GenerateDesignResponse {
  code: number;
  message: string;
  data: {
    taskId: string;                        // 任务 ID
    estimatedTime: number;                 // 预计耗时（秒）
    queuePosition?: number;                 // 队列位置
  };
}

// 响应示例
{
  "code": 0,
  "message": "success",
  "data": {
    "taskId": "task_001",
    "estimatedTime": 15,
    "queuePosition": 2
  }
}
```

#### 4.2.2 查询生成状态

```
GET /api/v1/design/generate/:taskId
```

**响应示例**

```typescript
interface QueryTaskResponse {
  code: number;
  message: string;
  data: {
    taskId: string;
    status: "pending" | "generating" | "success" | "failed";
    progress?: number;                     // 进度 0-100
    results?: DesignResult[];              // 生成成功时返回
    error?: {
      code: string;
      message: string;
    };
    createdAt: string;
    completedAt?: string;
  };
}

interface DesignResult {
  id: string;
  imageUrl: string;
  thumbnailUrl: string;
  style: string;
  width: number;
  height: number;
  fileSize: number;
}

// 响应示例 (成功)
{
  "code": 0,
  "message": "success",
  "data": {
    "taskId": "task_001",
    "status": "success",
    "results": [
      {
        "id": "design_001",
        "imageUrl": "https://cdn.example.com/designs/task_001_01.png",
        "thumbnailUrl": "https://cdn.example.com/designs/task_001_01_thumb.png",
        "style": "cute_sticker",
        "width": 1024,
        "height": 1024,
        "fileSize": 204800
      },
      {
        "id": "design_002",
        "imageUrl": "https://cdn.example.com/designs/task_001_02.png",
        "thumbnailUrl": "https://cdn.example.com/designs/task_001_02_thumb.png",
        "style": "cute_sticker",
        "width": 1024,
        "height": 1024,
        "fileSize": 189440
      }
    ],
    "createdAt": "2026-06-20T10:00:00Z",
    "completedAt": "2026-06-20T10:00:18Z"
  }
}
```

#### 4.2.3 WebSocket 实时推送 (可选)

```
连接地址: wss://api.example.com/v1/ws/generate/:taskId
```

**推送消息格式**

```typescript
// 进度更新
{
  type: "progress",
  data: {
    taskId: string;
    progress: number;
    stage: "understanding" | "designing" | "optimizing";
  }
}

// 完成通知
{
  type: "complete",
  data: {
    taskId: string;
    results: DesignResult[];
  }
}

// 失败通知
{
  type: "error",
  data: {
    taskId: string;
    error: {
      code: string;
      message: string;
    }
  }
}
```

### 4.3 设计方案管理接口

#### 4.3.1 保存草稿

```
POST /api/v1/design/draft
```

**请求参数**

```typescript
interface SaveDraftRequest {
  sessionId: string;
  category: string;
  theme?: string;
  customText?: string;
  style?: string;
  extraPrompt?: string;
  selectedDesignId?: string;
  garment?: {
    type: string;
    color: string;
    size: string;
  };
  placement?: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
}
```

#### 4.3.2 获取草稿

```
GET /api/v1/design/draft/:sessionId
```

**响应示例**

```typescript
interface GetDraftResponse {
  code: number;
  message: string;
  data: {
    draftId: string;
    sessionId: string;
    steps: {
      category?: { selected: string; timestamp: string };
      theme?: { selected: string; isCustom: boolean; timestamp: string };
      style?: { selected: string; customText: string; extraPrompt: string; timestamp: string };
      generation?: { taskId: string; status: string; results: DesignResult[] };
      garment?: { type: string; color: string; size: string };
      placement?: { x: number; y: number; scale: number; rotation: number };
    };
    selectedDesignId?: string;
    createdAt: string;
    updatedAt: string;
  } | null;
}
```

### 4.4 文件上传接口

#### 4.4.1 获取上传凭证

```
POST /api/v1/upload/credentials
```

**请求参数**

```typescript
interface GetUploadCredentialsRequest {
  filename: string;
  contentType: string;
  size: number;
  category: "design" | "preview" | "avatar";
}
```

**响应示例**

```typescript
interface GetUploadCredentialsResponse {
  code: number;
  message: string;
  data: {
    uploadUrl: string;                     // 上传到 OSS 的地址
    objectKey: string;                     // 存储路径
    expiresIn: number;                     // 有效期（秒）
  };
}
```

#### 4.4.2 预览图合成

```
POST /api/v1/design/compose-preview
```

**请求参数**

```typescript
interface ComposePreviewRequest {
  designImageUrl: string;
  garmentType: "tshirt" | "hoodie";
  garmentColor: string;
  placement: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
}
```

**响应示例**

```typescript
interface ComposePreviewResponse {
  code: number;
  message: string;
  data: {
    previewUrl: string;
    thumbnailUrl: string;
  };
}
```

### 4.5 定制提交接口

#### 4.5.1 提交定制

```
POST /api/v1/order/submit
```

**请求参数**

```typescript
interface SubmitOrderRequest {
  draftId: string;
  designId?: string;                       // 已保存的设计 ID
  garment: {
    type: string;
    color: string;
    size: string;
  };
  placement: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
  customerInfo?: {
    name?: string;
    phone?: string;
    address?: string;
  };
}
```

**响应示例**

```typescript
interface SubmitOrderResponse {
  code: number;
  message: string;
  data: {
    orderId: string;
    orderNo: string;
    status: "pending";
    estimatedDelivery?: string;
  };
}
```

### 4.6 辅助接口

#### 4.6.1 获取配置

```
GET /api/v1/config/:category
```

**响应示例**

```typescript
// GET /api/v1/config/categories
{
  "code": 0,
  "message": "success",
  "data": {
    "categories": [
      {
        "id": "food",
        "name": "食物",
        "icon": "https://...",
        "description": "把喜欢的美食穿在身上",
        "tags": ["推荐"],
        "status": "available"
      },
      {
        "id": "zodiac",
        "name": "生肖",
        "icon": "https://...",
        "description": "专属你的生肖图案",
        "tags": [],
        "status": "coming_soon"
      }
    ]
  }
}

// GET /api/v1/config/styles?category=food
{
  "code": 0,
  "message": "success",
  "data": {
    "styles": [
      {
        "id": "cute_sticker",
        "name": "可爱贴纸风",
        "icon": "https://...",
        "preview": "https://..."
      },
      {
        "id": "retro_american",
        "name": "复古美式风",
        "icon": "https://...",
        "preview": "https://..."
      }
    ]
  }
}
```

#### 4.6.2 健康检查

```
GET /api/v1/health
```

**响应示例**

```typescript
{
  "code": 0,
  "message": "success",
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "uptime": 86400,
    "services": {
      "database": "ok",
      "redis": "ok",
      "ai": "ok",
      "storage": "ok"
    }
  }
}
```

---

## 6. 核心模块实现

### 5.1 状态管理 (Pinia Store)

#### 5.1.1 设计草稿 Store

```typescript
// src/stores/design.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { DesignResult } from '@/services/types';

export interface Placement {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface GarmentInfo {
  type: 'tshirt' | 'hoodie';
  color: string;
  size: string;
}

export interface DesignDraft {
  category: string | null;
  theme: string | null;
  isCustomTheme: boolean;
  customText: string;
  style: string | null;
  extraPrompt: string;
  taskId: string | null;
  generationStatus: 'idle' | 'pending' | 'generating' | 'success' | 'failed';
  results: DesignResult[];
  selectedDesignId: string | null;
  garment: GarmentInfo | null;
  placement: Placement;
}

export const useDesignStore = defineStore('design', () => {
  // State
  const draft = ref<DesignDraft>({
    category: null,
    theme: null,
    isCustomTheme: false,
    customText: '',
    style: null,
    extraPrompt: '',
    taskId: null,
    generationStatus: 'idle',
    results: [],
    selectedDesignId: null,
    garment: null,
    placement: {
      x: 0,
      y: -10,
      scale: 1,
      rotation: 0
    }
  });

  // Getters
  const currentStep = computed(() => {
    if (!draft.value.category) return 'category';
    if (!draft.value.theme) return 'theme';
    if (!draft.value.style) return 'style';
    if (draft.value.generationStatus === 'idle' || !draft.value.results.length) return 'generating';
    if (!draft.value.selectedDesignId) return 'result';
    if (!draft.value.garment) return 'garment';
    return 'editor';
  });

  const canProceedToNext = computed(() => {
    switch (currentStep.value) {
      case 'category':
        return !!draft.value.category;
      case 'theme':
        return !!draft.value.theme;
      case 'style':
        return !!draft.value.style;
      case 'result':
        return !!draft.value.selectedDesignId;
      case 'garment':
        return !!draft.value.garment;
      default:
        return true;
    }
  });

  const selectedDesign = computed(() => {
    return draft.value.results.find(r => r.id === draft.value.selectedDesignId);
  });

  const isGenerating = computed(() => {
    return draft.value.generationStatus === 'pending' || 
           draft.value.generationStatus === 'generating';
  });

  // Actions
  function selectCategory(category: string) {
    draft.value.category = category;
    // 重置后续步骤
    resetFromStep('theme');
  }

  function selectTheme(theme: string, isCustom: boolean = false) {
    draft.value.theme = theme;
    draft.value.isCustomTheme = isCustom;
  }

  function setStyleInfo(style: string, customText: string, extraPrompt: string) {
    draft.value.style = style;
    draft.value.customText = customText;
    draft.value.extraPrompt = extraPrompt;
  }

  function startGeneration(taskId: string) {
    draft.value.taskId = taskId;
    draft.value.generationStatus = 'pending';
    draft.value.results = [];
    draft.value.selectedDesignId = null;
  }

  function updateGenerationStatus(status: DesignDraft['generationStatus']) {
    draft.value.generationStatus = status;
  }

  function setResults(results: DesignResult[]) {
    draft.value.results = results;
    draft.value.generationStatus = 'success';
  }

  function selectDesign(designId: string) {
    draft.value.selectedDesignId = designId;
  }

  function setGarment(garment: GarmentInfo) {
    draft.value.garment = garment;
  }

  function updatePlacement(placement: Partial<Placement>) {
    draft.value.placement = { ...draft.value.placement, ...placement };
  }

  function resetPlacement() {
    draft.value.placement = {
      x: 0,
      y: -10,
      scale: 1,
      rotation: 0
    };
  }

  function resetFromStep(step: 'theme' | 'style' | 'result') {
    if (step === 'theme') {
      draft.value.theme = null;
      draft.value.isCustomTheme = false;
    }
    if (step === 'style') {
      draft.value.style = null;
      draft.value.customText = '';
      draft.value.extraPrompt = '';
    }
    if (step === 'result') {
      draft.value.taskId = null;
      draft.value.generationStatus = 'idle';
      draft.value.results = [];
      draft.value.selectedDesignId = null;
    }
    draft.value.garment = null;
    draft.value.placement = { x: 0, y: -10, scale: 1, rotation: 0 };
  }

  function resetAll() {
    draft.value = {
      category: null,
      theme: null,
      isCustomTheme: false,
      customText: '',
      style: null,
      extraPrompt: '',
      taskId: null,
      generationStatus: 'idle',
      results: [],
      selectedDesignId: null,
      garment: null,
      placement: {
        x: 0,
        y: -10,
        scale: 1,
        rotation: 0
      }
    };
  }

  function exportDraft() {
    return JSON.parse(JSON.stringify(draft.value));
  }

  function importDraft(data: Partial<DesignDraft>) {
    draft.value = { ...draft.value, ...data };
  }

  return {
    draft,
    currentStep,
    canProceedToNext,
    selectedDesign,
    isGenerating,
    selectCategory,
    selectTheme,
    setStyleInfo,
    startGeneration,
    updateGenerationStatus,
    setResults,
    selectDesign,
    setGarment,
    updatePlacement,
    resetPlacement,
    resetFromStep,
    resetAll,
    exportDraft,
    importDraft
  };
});
```

### 5.2 Canvas 图案编辑器

#### 5.2.1 Fabric.js 封装Composable

```typescript
// src/composables/useFabricCanvas.ts
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { Canvas, FabricImage, FabricObject } from 'fabric';
import type { Placement } from '@/stores/design';

export interface FabricCanvasOptions {
  containerId: string;
  mockupSrc: string;
  mockupWidth: number;
  mockupHeight: number;
  patternPlacementArea?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export function useFabricCanvas(options: FabricCanvasOptions) {
  const canvas = ref<Canvas | null>(null);
  const mockupImage = ref<FabricImage | null>(null);
  const patternObject = ref<FabricObject | null>(null);
  const isReady = ref(false);
  const isPatternSelected = ref(false);

  // T 恤 mockup 上的图案放置区域 (相对坐标)
  const DEFAULT_PLACEMENT_AREA = {
    x: 0.15,   // 左侧 15%
    y: 0.1,    // 顶部 10%
    width: 0.7, // 宽度 70%
    height: 0.5 // 高度 50%
  };

  const placementArea = options.patternPlacementArea || DEFAULT_PLACEMENT_AREA;

  function initCanvas() {
    const container = document.getElementById(options.containerId);
    if (!container) {
      console.error('Canvas container not found');
      return;
    }

    // 创建 Canvas 实例
    canvas.value = new Canvas(options.containerId, {
      width: options.mockupWidth,
      height: options.mockupHeight,
      backgroundColor: '#ffffff',
      selection: false
    });

    // 加载 Mockup 图片
    loadMockup();
  }

  async function loadMockup() {
    if (!canvas.value) return;

    try {
      const img = await FabricImage.fromURL(options.mockupSrc, {
        crossOrigin: 'anonymous'
      });

      // 等比缩放图片以适应 Canvas
      const scaleX = options.mockupWidth / img.width!;
      const scaleY = options.mockupHeight / img.height!;
      const scale = Math.min(scaleX, scaleY);

      img.set({
        scaleX: scale,
        scaleY: scale,
        left: (options.mockupWidth - img.width! * scale) / 2,
        top: (options.mockupHeight - img.height! * scale) / 2,
        selectable: false,
        evented: false
      });

      canvas.value.add(img);
      mockupImage.value = img;
      isReady.value = true;

      // 渲染
      canvas.value.renderAll();
    } catch (error) {
      console.error('Failed to load mockup:', error);
    }
  }

  async function loadPattern(imageUrl: string, initialPlacement?: Placement) {
    if (!canvas.value) return;

    try {
      // 如果已有图案，先移除
      if (patternObject.value) {
        canvas.value.remove(patternObject.value);
      }

      // 加载图案
      const img = await FabricImage.fromURL(imageUrl, {
        crossOrigin: 'anonymous'
      });

      // 计算初始尺寸 (放置区域宽度的 60%)
      const areaWidth = options.mockupWidth * placementArea.width;
      const areaHeight = options.mockupHeight * placementArea.height;
      const initScale = Math.min(areaWidth / img.width!, areaHeight / img.height!) * 0.6;

      img.set({
        scaleX: initScale,
        scaleY: initScale,
        originX: 'center',
        originY: 'center',
        selectable: true,
        hasControls: true,
        hasBorders: true,
        lockRotation: false,
        cornerColor: '#4A90E2',
        cornerStrokeColor: '#4A90E2',
        borderColor: '#4A90E2',
        cornerSize: 12,
        transparentCorners: false
      });

      // 设置初始位置
      const placement = initialPlacement || { x: 0, y: -10, scale: 1, rotation: 0 };
      setPatternPlacement(placement, false);

      canvas.value.add(img);
      patternObject.value = img;

      // 设置选中样式
      img.on('selected', () => {
        isPatternSelected.value = true;
      });
      img.on('deselected', () => {
        isPatternSelected.value = false;
      });

      canvas.value.renderAll();
    } catch (error) {
      console.error('Failed to load pattern:', error);
    }
  }

  function setPatternPlacement(placement: Placement, animate: boolean = true) {
    if (!patternObject.value || !canvas.value) return;

    const centerX = options.mockupWidth / 2 + placement.x;
    const centerY = options.mockupHeight * (placementArea.y + placementArea.height / 2) + placement.y;

    patternObject.value.animate(
      {
        left: centerX,
        top: centerY,
        scaleX: placement.scale,
        scaleY: placement.scale,
        angle: placement.rotation
      },
      {
        duration: animate ? 300 : 0,
        onChange: () => canvas.value?.renderAll(),
        easing: animate ? 'easeOutCubic' : undefined
      }
    );
  }

  function getPlacement(): Placement {
    if (!patternObject.value) {
      return { x: 0, y: -10, scale: 1, rotation: 0 };
    }

    const centerX = patternObject.value.left!;
    const centerY = patternObject.value.top!;
    const areaCenterY = options.mockupHeight * (placementArea.y + placementArea.height / 2);

    return {
      x: Math.round(centerX - options.mockupWidth / 2),
      y: Math.round(centerY - areaCenterY),
      scale: Math.round(patternObject.value.scaleX! * 100) / 100,
      rotation: Math.round(patternObject.value.angle! * 100) / 100
    };
  }

  function centerPattern() {
    if (!patternObject.value) return;
    
    setPatternPlacement({
      x: 0,
      y: -10,
      scale: patternObject.value.scaleX!,
      rotation: patternObject.value.angle!
    });
  }

  function resetPattern() {
    if (!patternObject.value) return;

    setPatternPlacement({ x: 0, y: -10, scale: 1, rotation: 0 });
  }

  function removePattern() {
    if (patternObject.value && canvas.value) {
      canvas.value.remove(patternObject.value);
      patternObject.value = null;
      canvas.value.renderAll();
    }
  }

  function exportCanvas(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!canvas.value) {
        reject(new Error('Canvas not initialized'));
        return;
      }

      const dataUrl = canvas.value.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2  // 2x 分辨率
      });

      resolve(dataUrl);
    });
  }

  function dispose() {
    if (canvas.value) {
      canvas.value.dispose();
      canvas.value = null;
    }
  }

  onMounted(() => {
    initCanvas();
  });

  onUnmounted(() => {
    dispose();
  });

  return {
    canvas,
    isReady,
    isPatternSelected,
    loadPattern,
    setPatternPlacement,
    getPlacement,
    centerPattern,
    resetPattern,
    removePattern,
    exportCanvas,
    dispose
  };
}
```

#### 5.2.2 图案编辑器组件

```vue
<!-- src/components/editor/GarmentMockupEditor.vue -->
<template>
  <div class="mockup-editor">
    <!-- 预览区域 -->
    <div class="editor-preview" :class="{ 'pattern-selected': isPatternSelected }">
      <div 
        id="fabric-canvas-container" 
        class="canvas-container"
      >
        <canvas id="fabric-canvas"></canvas>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="!isCanvasReady" class="loading-overlay">
        <van-loading type="spinner" size="48px">加载中...</van-loading>
      </div>
    </div>

    <!-- 控制面板 -->
    <div class="editor-controls" v-if="isCanvasReady">
      <!-- 大小控制 -->
      <div class="control-group">
        <div class="control-label">
          <span>图案大小</span>
          <span class="control-value">{{ localPlacement.scale.toFixed(2) }}x</span>
        </div>
        <van-slider
          v-model="localPlacement.scale"
          :min="0.3"
          :max="2"
          :step="0.05"
          :bar-height="4"
          @change="handlePlacementChange"
        />
      </div>

      <!-- 上下位置 -->
      <div class="control-group">
        <div class="control-label">
          <span>上下位置</span>
          <span class="control-value">{{ localPlacement.y }}px</span>
        </div>
        <van-slider
          v-model="localPlacement.y"
          :min="-100"
          :max="100"
          :step="1"
          :bar-height="4"
          @change="handlePlacementChange"
        />
      </div>

      <!-- 左右位置 -->
      <div class="control-group">
        <div class="control-label">
          <span>左右位置</span>
          <span class="control-value">{{ localPlacement.x }}px</span>
        </div>
        <van-slider
          v-model="localPlacement.x"
          :min="-100"
          :max="100"
          :step="1"
          :bar-height="4"
          @change="handlePlacementChange"
        />
      </div>

      <!-- 旋转控制 -->
      <div class="control-group">
        <div class="control-label">
          <span>旋转角度</span>
          <span class="control-value">{{ localPlacement.rotation }}°</span>
        </div>
        <van-slider
          v-model="localPlacement.rotation"
          :min="-180"
          :max="180"
          :step="1"
          :bar-height="4"
          @change="handlePlacementChange"
        />
      </div>

      <!-- 快捷操作 -->
      <div class="quick-actions">
        <van-button 
          size="small" 
          plain 
          type="primary"
          @click="handleCenter"
        >
          居中
        </van-button>
        <van-button 
          size="small" 
          plain 
          type="default"
          @click="handleReset"
        >
          重置
        </van-button>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :disabled="!canConfirm"
        @click="handleConfirm"
      >
        确认设计
      </van-button>
      <van-button 
        plain 
        block 
        @click="handleChangePattern"
      >
        换图案
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useDesignStore } from '@/stores/design';
import { useFabricCanvas } from '@/composables/useFabricCanvas';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// Mockup 图片映射
const mockupMap: Record<string, string> = {
  'white': '/mockups/tshirt-white.png',
  'black': '/mockups/tshirt-black.png',
  'gray': '/mockups/tshirt-gray.png',
  'beige': '/mockups/tshirt-beige.png',
  'pink': '/mockups/tshirt-pink.png',
  'blue': '/mockups/tshirt-blue.png'
};

// Canvas 配置
const canvasConfig = {
  containerId: 'fabric-canvas-container',
  mockupSrc: computed(() => mockupMap[designStore.draft.garment?.color || 'white']),
  mockupWidth: 375,
  mockupHeight: 400
};

// Fabric Canvas Hook
const {
  isReady: isCanvasReady,
  isPatternSelected,
  loadPattern,
  setPatternPlacement,
  getPlacement,
  centerPattern,
  resetPattern,
  exportCanvas
} = useFabricCanvas(canvasConfig);

// 本地位置状态
const localPlacement = ref({ ...designStore.draft.placement });

// 监听 Canvas 准备好后加载图案
watch(isCanvasReady, (ready) => {
  if (ready && designStore.selectedDesign) {
    loadPattern(designStore.selectedDesign.imageUrl, designStore.draft.placement);
  }
});

// 处理位置变化
function handlePlacementChange() {
  setPatternPlacement(localPlacement.value);
  designStore.updatePlacement(localPlacement.value);
}

// 居中
function handleCenter() {
  centerPattern();
  localPlacement.value = getPlacement();
  designStore.updatePlacement(localPlacement.value);
}

// 重置
function handleReset() {
  resetPattern();
  localPlacement.value = { x: 0, y: -10, scale: 1, rotation: 0 };
  designStore.updatePlacement(localPlacement.value);
}

// 是否可以确认
const canConfirm = computed(() => {
  return isCanvasReady.value && designStore.selectedDesignId;
});

// 确认设计
async function handleConfirm() {
  try {
    // 导出最终预览图
    const previewDataUrl = await exportCanvas();
    
    // TODO: 上传预览图到 OSS
    // const previewUrl = await uploadPreview(previewDataUrl);
    
    // 更新 Store 中的最终预览
    designStore.draft.finalPreviewUrl = previewDataUrl;
    
    // 跳转到确认页
    router.push('/confirm');
  } catch (error) {
    showToast('导出预览失败，请重试');
    console.error('Export failed:', error);
  }
}

// 换图案
function handleChangePattern() {
  router.push('/result');
}
</script>

<style scoped lang="scss">
.mockup-editor {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f7f8fa;
}

.editor-preview {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: #fff;
  position: relative;

  &.pattern-selected {
    .canvas-container {
      box-shadow: 0 0 0 2px #4a90e2;
    }
  }
}

.canvas-container {
  position: relative;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);

  #fabric-canvas {
    display: block;
  }
}

.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
}

.editor-controls {
  padding: 16px;
  background: #fff;
  border-top: 1px solid #eee;
}

.control-group {
  margin-bottom: 16px;

  &:last-of-type {
    margin-bottom: 8px;
  }
}

.control-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.control-value {
  color: #333;
  font-weight: 500;
}

.quick-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}
</style>
```

### 5.3 AI 生成服务 (Python FastAPI)

#### 5.3.1 主服务入口

```python
# ai-service/main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from routers import generation, health
from services.image_generation import ImageGenerationService
from services.dtf_optimizer import DTFOptimizer

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 全局服务实例
image_gen_service: ImageGenerationService = None
dtf_optimizer: DTFOptimizer = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    global image_gen_service, dtf_optimizer
    
    logger.info("Starting AI Service...")
    
    # 初始化服务
    image_gen_service = ImageGenerationService()
    await image_gen_service.initialize()
    
    dtf_optimizer = DTFOptimizer()
    
    logger.info("AI Service started successfully")
    
    yield
    
    # 清理
    logger.info("Shutting down AI Service...")
    if image_gen_service:
        await image_gen_service.cleanup()


app = FastAPI(
    title="AI Custom Clothing Generation Service",
    version="1.0.0",
    lifespan=lifespan
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(health.router, prefix="/health", tags=["Health"])
app.include_router(generation.router, prefix="/api/v1/generation", tags=["Generation"])


@app.get("/")
async def root():
    return {"message": "AI Custom Clothing Generation Service", "version": "1.0.0"}
```

#### 5.3.2 图案生成服务

```python
# ai-service/services/image_generation.py
import asyncio
import uuid
import logging
from typing import Optional, List, Dict, Any
from dataclasses import dataclass, field
from enum import Enum

import torch
from diffusers import StableDiffusionImg2ImgPipeline, StableDiffusionInpaintPipeline
from PIL import Image
import io
import base64

logger = logging.getLogger(__name__)


class GenerationStatus(Enum):
    PENDING = "pending"
    GENERATING = "generating"
    SUCCESS = "success"
    FAILED = "failed"


@dataclass
class GenerationTask:
    task_id: str
    status: GenerationStatus = GenerationStatus.PENDING
    progress: int = 0
    results: List[Dict[str, Any]] = field(default_factory=list)
    error: Optional[Dict[str, str]] = None
    created_at: float = field(default_factory=time.time)
    completed_at: Optional[float] = None


class ImageGenerationService:
    """AI 图案生成服务"""
    
    def __init__(self):
        self.pipe: Optional[StableDiffusionImg2ImgPipeline] = None
        self.inpaint_pipe: Optional[StableDiffusionInpaintPipeline] = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.tasks: Dict[str, GenerationTask] = {}
    
    async def initialize(self):
        """初始化模型"""
        logger.info(f"Initializing models on {self.device}...")
        
        # 加载 Stable Diffusion 模型
        model_id = "stabilityai/stable-diffusion-2-1"
        
        self.pipe = StableDiffusionImg2ImgPipeline.from_pretrained(
            model_id,
            torch_dtype=torch.float16 if self.device == "cuda" else torch.float32,
            safety_checker=None,
            requires_safety_checker=False
        )
        self.pipe = self.pipe.to(self.device)
        
        # 优化推理速度
        if self.device == "cuda":
            self.pipe.enable_attention_slicing()
            self.pipe.enable_xformers_memory_efficient_attention()
        
        logger.info("Models initialized successfully")
    
    async def create_task(
        self,
        category: str,
        theme: str,
        style: str,
        custom_text: Optional[str] = None,
        extra_prompt: Optional[str] = None,
        count: int = 4
    ) -> str:
        """创建生成任务"""
        task_id = f"task_{uuid.uuid4().hex[:12]}"
        
        task = GenerationTask(task_id=task_id)
        self.tasks[task_id] = task
        
        # 异步执行生成
        asyncio.create_task(self._generate(task_id, category, theme, style, custom_text, extra_prompt, count))
        
        return task_id
    
    async def get_task_status(self, task_id: str) -> Optional[Dict[str, Any]]:
        """获取任务状态"""
        task = self.tasks.get(task_id)
        if not task:
            return None
        
        return {
            "task_id": task.task_id,
            "status": task.status.value,
            "progress": task.progress,
            "results": task.results,
            "error": task.error,
            "created_at": task.created_at,
            "completed_at": task.completed_at
        }
    
    async def _generate(
        self,
        task_id: str,
        category: str,
        theme: str,
        style: str,
        custom_text: Optional[str],
        extra_prompt: Optional[str],
        count: int
    ):
        """执行生成"""
        task = self.tasks[task_id]
        
        try:
            task.status = GenerationStatus.GENERATING
            task.progress = 10
            
            # 构建提示词
            prompt = self._build_prompt(category, theme, style, custom_text, extra_prompt)
            negative_prompt = self._get_negative_prompt()
            
            task.progress = 20
            
            # 生成多个方案
            results = []
            base_images = []  # 用于后续变体
            
            for i in range(count):
                logger.info(f"Generating design {i+1}/{count} for task {task_id}")
                
                # 生成图片
                image = await self._generate_single(
                    prompt=prompt,
                    negative_prompt=negative_prompt,
                    seed=hash(f"{task_id}_{i}") % (2**32)
                )
                
                # DTF 优化处理
                optimized = await self._dtf_optimize(image, style)
                
                # 转换为 base64
                img_bytes = io.BytesIO()
                optimized.save(img_bytes, format='PNG', optimize=True)
                img_base64 = base64.b64encode(img_bytes.getvalue()).decode()
                
                results.append({
                    "id": f"{task_id}_{i+1:02d}",
                    "image_data": f"data:image/png;base64,{img_base64}",
                    "style": style,
                    "width": optimized.width,
                    "height": optimized.height
                })
                
                base_images.append(optimized)
                task.progress = 20 + int((i + 1) / count * 60)
            
            task.results = results
            task.status = GenerationStatus.SUCCESS
            task.completed_at = time.time()
            task.progress = 100
            
            logger.info(f"Task {task_id} completed successfully")
            
        except Exception as e:
            logger.error(f"Task {task_id} failed: {str(e)}")
            task.status = GenerationStatus.FAILED
            task.error = {
                "code": "GENERATION_ERROR",
                "message": str(e)
            }
            task.completed_at = time.time()
    
    def _build_prompt(
        self,
        category: str,
        theme: str,
        style: str,
        custom_text: Optional[str],
        extra_prompt: Optional[str]
    ) -> str:
        """构建生成提示词"""
        
        # 风格映射
        style_prompts = {
            "cute_sticker": "cute sticker style, kawaii, soft colors, pastel, playful",
            "retro_american": "retro american vintage style, 1950s diner aesthetic, bold colors",
            "graffiti": "urban graffiti style, street art, spray paint, bold lines",
            "dreamy_dessert": "dreamy pastel, soft focus, magical, fantasy dessert",
            "minimalist": "minimalist modern, clean lines, simple, elegant design"
        }
        
        prompt_parts = [
            f"Original food-themed illustration: {theme}",
            style_prompts.get(style, ""),
            "transparent background",
            "clean edges",
            "DTF printing ready",
            "sticker border"
        ]
        
        if custom_text:
            prompt_parts.append(f"text overlay: {custom_text}")
        
        if extra_prompt:
            prompt_parts.append(extra_prompt)
        
        return ", ".join(prompt_parts)
    
    def _get_negative_prompt(self) -> str:
        """获取反向提示词"""
        return (
            "complex background, real photo, dark background, "
            "dirty edges, blurry, low quality, text errors, "
            "misspelled text, watermark, brand logo, "
            "too many small details, thin lines, "
            "scary expression, deformed food, "
            "copyrighted characters"
        )
    
    async def _generate_single(
        self,
        prompt: str,
        negative_prompt: str,
        seed: int
    ) -> Image.Image:
        """生成单张图片"""
        if not self.pipe:
            raise RuntimeError("Model not initialized")
        
        # 设置随机种子
        generator = torch.Generator(device=self.device).manual_seed(seed)
        
        # 使用文生图模型
        # 实际应用中建议使用专门的 ControlNet 或 LoRA 模型来保证一致性
        init_image = Image.new('RGB', (768, 768), (255, 255, 255))
        
        result = self.pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            image=init_image,
            strength=0.8,
            guidance_scale=7.5,
            num_inference_steps=30,
            generator=generator
        )
        
        return result.images[0]
    
    async def _dtf_optimize(self, image: Image.Image, style: str) -> Image.Image:
        """DTF 印刷优化"""
        # 实现边缘优化、颜色调整等
        # ...
        return image
    
    async def cleanup(self):
        """清理资源"""
        if self.pipe:
            del self.pipe
        if self.inpaint_pipe:
            del self.inpaint_pipe
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
```

#### 5.3.3 生成路由

```python
# ai-service/routers/generation.py
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional, List
import asyncio

from services.image_generation import ImageGenerationService, GenerationStatus

router = APIRouter()

# 全局服务实例 (通过 lifespan 初始化)
image_service: ImageGenerationService = None


def set_image_service(service: ImageGenerationService):
    global image_service
    image_service = service


class GenerateRequest(BaseModel):
    category: str
    theme: str
    style: str
    customText: Optional[str] = None
    extraPrompt: Optional[str] = None
    count: int = 4


class GenerateResponse(BaseModel):
    taskId: str
    estimatedTime: int


class TaskStatusResponse(BaseModel):
    taskId: str
    status: str
    progress: int
    results: Optional[List[dict]] = None
    error: Optional[dict] = None


@router.post("/create", response_model=GenerateResponse)
async def create_generation_task(request: GenerateRequest):
    """创建生成任务"""
    if not image_service:
        raise HTTPException(status_code=500, detail="Service not initialized")
    
    # 验证参数
    if not request.theme:
        raise HTTPException(status_code=400, detail="Theme is required")
    
    if request.count < 1 or request.count > 6:
        raise HTTPException(status_code=400, detail="Count must be between 1 and 6")
    
    # 创建任务
    task_id = await image_service.create_task(
        category=request.category,
        theme=request.theme,
        style=request.style,
        custom_text=request.customText,
        extra_prompt=request.extraPrompt,
        count=request.count
    )
    
    # 估算时间 (每张图约 5-10 秒)
    estimated_time = request.count * 8
    
    return GenerateResponse(
        taskId=task_id,
        estimatedTime=estimated_time
    )


@router.get("/status/{task_id}", response_model=TaskStatusResponse)
async def get_task_status(task_id: str):
    """查询任务状态"""
    if not image_service:
        raise HTTPException(status_code=500, detail="Service not initialized")
    
    status = await image_service.get_task_status(task_id)
    
    if not status:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return TaskStatusResponse(**status)
```

---

## 7. 路由设计

### 6.1 前端路由配置

```typescript
// src/router/index.ts
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useDesignStore } from '@/stores/design';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/pages/index/IndexPage.vue'),
    meta: { title: 'AI 定制服装' }
  },
  {
    path: '/food',
    name: 'FoodSelect',
    component: () => import('@/pages/food/FoodSelectPage.vue'),
    meta: { 
      title: '选择食物',
      requiresCategory: 'food'
    }
  },
  {
    path: '/style',
    name: 'StyleSelect',
    component: () => import('@/pages/food/StyleSelectPage.vue'),
    meta: { 
      title: '选择风格',
      requiresStep: 'theme'
    }
  },
  {
    path: '/generating',
    name: 'Generating',
    component: () => import('@/pages/food/GeneratingPage.vue'),
    meta: { 
      title: '生成中',
      requiresStep: 'style'
    }
  },
  {
    path: '/result',
    name: 'ResultSelect',
    component: () => import('@/pages/result/ResultSelectPage.vue'),
    meta: { 
      title: '选择图案',
      hideNav: true
    }
  },
  {
    path: '/garment',
    name: 'GarmentSelect',
    component: () => import('@/pages/garment/GarmentSelectPage.vue'),
    meta: { 
      title: '选择服装',
      requiresStep: 'result'
    }
  },
  {
    path: '/editor',
    name: 'PatternEditor',
    component: () => import('@/pages/editor/PatternEditorPage.vue'),
    meta: { 
      title: '调整图案',
      requiresStep: 'garment'
    }
  },
  {
    path: '/confirm',
    name: 'Confirm',
    component: () => import('@/pages/confirm/ConfirmPage.vue'),
    meta: { 
      title: '确认设计',
      requiresStep: 'editor'
    }
  },
  {
    path: '/success',
    name: 'Success',
    component: () => import('@/pages/confirm/SuccessPage.vue'),
    meta: { title: '提交成功' }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  }
});

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string;
  }

  const designStore = useDesignStore();
  const currentStep = designStore.currentStep;

  // 检查必要步骤
  if (to.meta.requiresStep) {
    const requiredStep = to.meta.requiresStep as string;
    const stepOrder = ['category', 'theme', 'style', 'result', 'garment', 'editor'];
    const requiredIndex = stepOrder.indexOf(requiredStep);
    const currentIndex = stepOrder.indexOf(currentStep);

    if (currentIndex < requiredIndex) {
      // 跳转回适当的页面
      const redirectStep = stepOrder[requiredIndex - 1];
      const stepRoutes: Record<string, string> = {
        'category': '/',
        'theme': '/food',
        'style': '/style',
        'result': '/generating',
        'garment': '/result',
        'editor': '/garment'
      };
      next(stepRoutes[redirectStep] || '/');
      return;
    }
  }

  // 检查类别
  if (to.meta.requiresCategory) {
    const requiredCategory = to.meta.requiresCategory as string;
    if (designStore.draft.category !== requiredCategory) {
      next('/');
      return;
    }
  }

  next();
});

export default router;
```

---

## 8. 页面实现细节

### 7.1 首页 - 类别选择

```vue
<!-- src/pages/index/IndexPage.vue -->
<template>
  <div class="home-page">
    <!-- 头部 -->
    <header class="header">
      <h1 class="title">选择你的定制任务</h1>
      <p class="subtitle">像玩游戏一样生成专属 T 恤图案</p>
    </header>

    <!-- 类别卡片列表 -->
    <div class="category-list">
      <CategoryCard
        v-for="category in categories"
        :key="category.id"
        :category="category"
        :class="{ 'is-disabled': category.status !== 'available' }"
        @click="handleSelectCategory(category)"
      />
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar v-if="selectedCategory">
      <van-button 
        type="primary" 
        block
        @click="handleStart"
      >
        开始创作
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useDesignStore } from '@/stores/design';
import { getCategories } from '@/services/api/config';
import CategoryCard from '@/components/design/CategoryCard.vue';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 类别列表
const categories = ref<any[]>([]);

// 选中的类别
const selectedCategory = computed(() => designStore.draft.category);

// 加载类别数据
async function loadCategories() {
  try {
    const res = await getCategories();
    categories.value = res.data.categories;
  } catch (error) {
    // 使用默认数据
    categories.value = [
      {
        id: 'food',
        name: '食物',
        icon: '/icons/food.svg',
        description: '把喜欢的美食穿在身上',
        tags: ['推荐'],
        status: 'available'
      },
      {
        id: 'zodiac',
        name: '生肖',
        icon: '/icons/zodiac.svg',
        description: '专属你的生肖图案',
        tags: [],
        status: 'coming_soon'
      },
      {
        id: 'pet',
        name: '宠物',
        icon: '/icons/pet.svg',
        description: '可爱的毛孩子插画',
        tags: ['热门'],
        status: 'coming_soon'
      },
      {
        id: 'portrait',
        name: '人像',
        icon: '/icons/portrait.svg',
        description: '独特的你，独特的衣',
        tags: [],
        status: 'coming_soon'
      },
      {
        id: 'hot',
        name: '热点',
        icon: '/icons/hot.svg',
        description: '紧跟潮流热点',
        tags: ['新玩法'],
        status: 'coming_soon'
      }
    ];
  }
}

// 选择类别
function handleSelectCategory(category: any) {
  if (category.status !== 'available') {
    showToast('该功能即将上线，敬请期待');
    return;
  }
  
  designStore.selectCategory(category.id);
}

// 开始创作
function handleStart() {
  if (!selectedCategory.value) {
    showToast('请先选择一个类别');
    return;
  }

  // 根据类别跳转到对应页面
  const categoryRoutes: Record<string, string> = {
    'food': '/food',
    'zodiac': '/zodiac',
    'pet': '/pet',
    'portrait': '/portrait',
    'hot': '/hot'
  };

  router.push(categoryRoutes[selectedCategory.value]);
}

// 初始化
onMounted(() => {
  loadCategories();
});
</script>

<style scoped lang="scss">
.home-page {
  min-height: 100vh;
  padding: 24px 16px 120px;
  background: linear-gradient(180deg, #fef9f3 0%, #fff 100%);
}

.header {
  text-align: center;
  padding: 32px 0 40px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 15px;
  color: #666;
}

.category-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.is-disabled {
  opacity: 0.6;
  pointer-events: none;
}
</style>
```

### 7.2 食物选择页

```vue
<!-- src/pages/food/FoodSelectPage.vue -->
<template>
  <div class="food-select-page">
    <!-- 进度条 -->
    <StepProgress :current-step="1" :total-steps="5" />

    <!-- 标题 -->
    <header class="header">
      <h1 class="title">你想把什么食物变成图案？</h1>
    </header>

    <!-- 预设食物网格 -->
    <div class="food-grid">
      <div
        v-for="food in presetFoods"
        :key="food.id"
        class="food-item"
        :class="{ 'is-selected': selectedFood === food.name && !isCustom }"
        @click="selectPreset(food)"
      >
        <div class="food-icon">{{ food.emoji }}</div>
        <div class="food-name">{{ food.name }}</div>
      </div>
    </div>

    <!-- 自定义输入 -->
    <div class="custom-input">
      <van-field
        v-model="customFood"
        placeholder="输入你喜欢的食物，例如：草莓蛋糕"
        :border="false"
        @focus="isCustom = true"
        @blur="handleCustomBlur"
      />
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :disabled="!canProceed"
        @click="handleNext"
      >
        下一步
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDesignStore } from '@/stores/design';
import StepProgress from '@/components/design/StepProgress.vue';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 预设食物
const presetFoods = [
  { id: 1, name: '米饭', emoji: '🍚' },
  { id: 2, name: '火锅', emoji: '🍲' },
  { id: 3, name: '甜甜圈', emoji: '🍩' },
  { id: 4, name: '冰淇淋', emoji: '🍦' },
  { id: 5, name: '奶茶', emoji: '🧋' },
  { id: 6, name: '汉堡', emoji: '🍔' },
  { id: 7, name: '披萨', emoji: '🍕' },
  { id: 8, name: '蛋糕', emoji: '🎂' }
];

// 选中状态
const selectedFood = ref<string | null>(null);
const customFood = ref('');
const isCustom = ref(false);

// 是否可以继续
const canProceed = computed(() => {
  return selectedFood.value !== null || customFood.value.trim() !== '';
});

// 选择预设食物
function selectPreset(food: { name: string; emoji: string }) {
  isCustom.value = false;
  selectedFood.value = food.name;
  customFood.value = '';
}

// 自定义输入失焦处理
function handleCustomBlur() {
  if (customFood.value.trim()) {
    selectedFood.value = customFood.value.trim();
  }
}

// 下一步
function handleNext() {
  if (!canProceed.value) return;

  const foodName = isCustom.value ? customFood.value.trim() : selectedFood.value;
  
  if (!foodName) return;

  designStore.selectTheme(foodName, isCustom.value);
  
  router.push('/style');
}

// 初始化 - 如果已有选择，恢复状态
onMounted(() => {
  if (designStore.draft.theme) {
    selectedFood.value = designStore.draft.theme;
    isCustom.value = designStore.draft.isCustomTheme;
    if (isCustom.value) {
      customFood.value = designStore.draft.theme;
    }
  }
});
</script>

<style scoped lang="scss">
.food-select-page {
  min-height: 100vh;
  padding: 16px 16px 120px;
  background: #fff;
}

.header {
  padding: 24px 0 32px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 0 8px;
}

.food-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 8px;
  background: #f7f8fa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &.is-selected {
    background: #e6f4ff;
    border: 2px solid #4a90e2;

    .food-name {
      color: #4a90e2;
      font-weight: 600;
    }
  }

  &:active {
    transform: scale(0.95);
  }
}

.food-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.food-name {
  font-size: 13px;
  color: #333;
  text-align: center;
}

.custom-input {
  margin-top: 24px;
  padding: 0 8px;

  :deep(.van-field) {
    background: #f7f8fa;
    border-radius: 12px;
    padding: 14px 16px;
  }
}
</style>
```

### 7.3 风格选择页

```vue
<!-- src/pages/food/StyleSelectPage.vue -->
<template>
  <div class="style-select-page">
    <!-- 进度条 -->
    <StepProgress :current-step="2" :total-steps="5" />

    <!-- 当前主题 -->
    <div class="current-theme">
      <span class="theme-label">当前主题</span>
      <span class="theme-value">{{ designStore.draft.theme }}</span>
    </div>

    <!-- 标题 -->
    <header class="header">
      <h1 class="title">给图案加一点个性</h1>
    </header>

    <!-- 定制文字 -->
    <div class="form-section">
      <label class="section-label">定制文字（可选）</label>
      <van-field
        v-model="customText"
        placeholder="例如：Luna、吃货、Happy Day"
        :border="false"
      />
    </div>

    <!-- 风格选择 -->
    <div class="form-section">
      <label class="section-label required">选择风格</label>
      <div class="style-grid">
        <StyleCard
          v-for="style in styles"
          :key="style.id"
          :style-data="style"
          :is-selected="selectedStyle === style.id"
          @click="selectedStyle = style.id"
        />
      </div>
    </div>

    <!-- 额外描述 -->
    <div class="form-section">
      <label class="section-label">额外描述（可选）</label>
      <van-field
        v-model="extraPrompt"
        type="textarea"
        placeholder="例如：粉色甜甜圈，带星星和奶油，适合白色 T 恤"
        :border="false"
        :rows="3"
        autosize
        maxlength="200"
        show-word-limit
      />
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :disabled="!canSubmit"
        :loading="isSubmitting"
        @click="handleGenerate"
      >
        生成我的图案
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useDesignStore } from '@/stores/design';
import { createGenerationTask } from '@/services/api/design';
import StepProgress from '@/components/design/StepProgress.vue';
import StyleCard from '@/components/design/StyleCard.vue';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 风格列表
const styles = [
  {
    id: 'cute_sticker',
    name: '可爱贴纸风',
    icon: '⭐',
    description: '萌萌哒贴纸效果',
    preview: '/styles/cute_sticker.png'
  },
  {
    id: 'retro_american',
    name: '复古美式风',
    icon: '🎨',
    description: '50年代美式餐厅风格',
    preview: '/styles/retro_american.png'
  },
  {
    id: 'graffiti',
    name: '潮流涂鸦风',
    icon: '✏️',
    description: '街头涂鸦风格',
    preview: '/styles/graffiti.png'
  },
  {
    id: 'dreamy_dessert',
    name: '梦幻甜品风',
    icon: '🌈',
    description: '梦幻柔和色调',
    preview: '/styles/dreamy_dessert.png'
  },
  {
    id: 'minimalist',
    name: '极简高级风',
    icon: '◻️',
    description: '简洁现代设计',
    preview: '/styles/minimalist.png'
  }
];

// 表单数据
const customText = ref('');
const selectedStyle = ref('');
const extraPrompt = ref('');
const isSubmitting = ref(false);

// 是否可以提交
const canSubmit = computed(() => {
  return !!selectedStyle.value;
});

// 生成图案
async function handleGenerate() {
  if (!canSubmit.value) return;

  isSubmitting.value = true;

  try {
    // 保存风格信息
    designStore.setStyleInfo(selectedStyle.value, customText.value, extraPrompt.value);

    // 调用生成接口
    const response = await createGenerationTask({
      category: designStore.draft.category!,
      theme: designStore.draft.theme!,
      customText: customText.value || undefined,
      style: selectedStyle.value,
      extraPrompt: extraPrompt.value || undefined,
      count: 4
    });

    // 启动生成
    designStore.startGeneration(response.data.taskId);

    // 跳转到生成中页面
    router.push('/generating');
  } catch (error: any) {
    showToast(error.message || '生成失败，请重试');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<style scoped lang="scss">
.style-select-page {
  min-height: 100vh;
  padding: 16px 16px 120px;
  background: #fff;
}

.current-theme {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.theme-label {
  font-size: 13px;
  color: #999;
}

.theme-value {
  font-size: 13px;
  color: #4a90e2;
  font-weight: 500;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.form-section {
  margin-bottom: 24px;
}

.section-label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
  padding-left: 4px;

  &.required::after {
    content: '*';
    color: #ee0a24;
    margin-left: 4px;
  }
}

.style-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
</style>
```

### 7.4 AI 生成中页面

```vue
<!-- src/pages/food/GeneratingPage.vue -->
<template>
  <div class="generating-page">
    <!-- 动画区域 -->
    <div class="animation-area">
      <div class="magic-container">
        <div class="magic-wand">
          <span class="wand">🪄</span>
          <div class="sparkles">
            <span v-for="i in 8" :key="i" class="sparkle">✨</span>
          </div>
        </div>
        <div class="loading-rings">
          <div class="ring ring-1"></div>
          <div class="ring ring-2"></div>
          <div class="ring ring-3"></div>
        </div>
      </div>
    </div>

    <!-- 标题 -->
    <h1 class="title">AI 正在制作你的专属图案</h1>
    <p class="subtitle">保留创意，适合 DTF 印刷</p>

    <!-- 生成步骤 -->
    <div class="steps">
      <div 
        v-for="(step, index) in generationSteps" 
        :key="step.key"
        class="step-item"
        :class="{ 
          'is-active': currentStepIndex === index,
          'is-done': currentStepIndex > index 
        }"
      >
        <div class="step-icon">
          <van-icon v-if="currentStepIndex > index" name="success" />
          <span v-else>{{ step.icon }}</span>
        </div>
        <div class="step-text">{{ step.text }}</div>
      </div>
    </div>

    <!-- 预估时间 -->
    <p class="estimated-time">
      <van-icon name="clock-o" />
      大约需要 {{ estimatedTime }} 秒
    </p>

    <!-- 失败重试 -->
    <div v-if="hasError" class="error-section">
      <p class="error-message">生成失败了，请稍后重试</p>
      <van-button plain type="primary" @click="handleRetry">
        重新生成
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDesignStore } from '@/stores/design';
import { queryTaskStatus } from '@/services/api/design';

const router = useRouter();
const designStore = useDesignStore();

// 生成步骤
const generationSteps = [
  { key: 'understanding', icon: '🔍', text: '理解你的主题' },
  { key: 'designing', icon: '🎨', text: '设计图案构图' },
  { key: 'optimizing', icon: '✨', text: '适配服装印花' }
];

// 当前步骤
const currentStepIndex = ref(0);
const estimatedTime = ref(15);
const hasError = ref(false);
const taskId = computed(() => designStore.draft.taskId);

// 轮询定时器
let pollTimer: number | null = null;

// 开始轮询
function startPolling() {
  if (!taskId.value) return;

  let elapsed = 0;
  
  pollTimer = window.setInterval(async () => {
    elapsed += 2;
    estimatedTime.value = Math.max(0, 15 - elapsed);

    try {
      const response = await queryTaskStatus(taskId.value);
      const status = response.data;

      // 更新进度
      if (status.progress) {
        if (status.progress < 40) {
          currentStepIndex.value = 0;
        } else if (status.progress < 80) {
          currentStepIndex.value = 1;
        } else {
          currentStepIndex.value = 2;
        }
      }

      // 生成完成
      if (status.status === 'success' && status.results) {
        designStore.setResults(status.results);
        router.replace('/result');
        return;
      }

      // 生成失败
      if (status.status === 'failed') {
        hasError.value = true;
        stopPolling();
        return;
      }
    } catch (error) {
      console.error('Poll error:', error);
    }
  }, 2000);
}

// 停止轮询
function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

// 重试
function handleRetry() {
  hasError.value = false;
  currentStepIndex.value = 0;
  estimatedTime.value = 15;
  
  // 重新发起生成
  router.replace('/style');
}

onMounted(() => {
  startPolling();
});

onUnmounted(() => {
  stopPolling();
});
</script>

<style scoped lang="scss">
.generating-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background: linear-gradient(180deg, #fef9f3 0%, #fff 100%);
}

.animation-area {
  margin-bottom: 40px;
}

.magic-container {
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.magic-wand {
  position: relative;
  z-index: 2;
}

.wand {
  font-size: 64px;
  display: block;
  animation: float 2s ease-in-out infinite;
}

.sparkles {
  position: absolute;
  inset: -30px;
}

.sparkle {
  position: absolute;
  font-size: 20px;
  animation: sparkle 1.5s ease-in-out infinite;

  &:nth-child(1) { top: 0; left: 50%; animation-delay: 0s; }
  &:nth-child(2) { top: 20%; right: 0; animation-delay: 0.2s; }
  &:nth-child(3) { top: 50%; right: -10px; animation-delay: 0.4s; }
  &:nth-child(4) { bottom: 20%; right: 0; animation-delay: 0.6s; }
  &:nth-child(5) { bottom: 0; left: 50%; animation-delay: 0.8s; }
  &:nth-child(6) { bottom: 20%; left: 0; animation-delay: 1s; }
  &:nth-child(7) { top: 50%; left: -10px; animation-delay: 1.2s; }
  &:nth-child(8) { top: 20%; left: 0; animation-delay: 1.4s; }
}

.loading-rings {
  position: absolute;
  inset: 0;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 2px solid transparent;
  animation: spin 3s linear infinite;

  &.ring-1 {
    inset: 0;
    border-top-color: #ffd700;
    animation-duration: 2s;
  }

  &.ring-2 {
    inset: 20px;
    border-top-color: #ff69b4;
    animation-duration: 1.5s;
    animation-direction: reverse;
  }

  &.ring-3 {
    inset: 40px;
    border-top-color: #87ceeb;
    animation-duration: 1s;
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(5deg); }
}

@keyframes sparkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 1; transform: scale(1); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin-bottom: 48px;
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 12px;
  opacity: 0.4;
  transition: opacity 0.3s;

  &.is-active {
    opacity: 1;
    
    .step-icon {
      background: #4a90e2;
      color: #fff;
    }
    
    .step-text {
      color: #1a1a1a;
      font-weight: 500;
    }
  }

  &.is-done {
    opacity: 0.7;
    
    .step-icon {
      background: #52c41a;
      color: #fff;
    }
  }
}

.step-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.3s;
}

.step-text {
  font-size: 14px;
  color: #999;
}

.estimated-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #999;
}

.error-section {
  margin-top: 32px;
  text-align: center;
}

.error-message {
  font-size: 14px;
  color: #ff4d4f;
  margin-bottom: 16px;
}
</style>
```

### 7.5 图案结果选择页

```vue
<!-- src/pages/result/ResultSelectPage.vue -->
<template>
  <div class="result-page">
    <!-- 标题 -->
    <header class="header">
      <h1 class="title">选择一个你喜欢的图案</h1>
    </header>

    <!-- 图案网格 -->
    <div class="result-grid">
      <div
        v-for="design in designStore.draft.results"
        :key="design.id"
        class="result-card"
        :class="{ 'is-selected': designStore.draft.selectedDesignId === design.id }"
        @click="handleSelect(design.id)"
      >
        <div class="result-image">
          <van-image
            :src="design.imageUrl"
            fit="contain"
            loading-icon="photo"
            error-icon="photo-fail"
          />
          <!-- 选中标记 -->
          <div v-if="designStore.draft.selectedDesignId === design.id" class="selected-badge">
            <van-icon name="success" />
          </div>
        </div>
        <div class="result-style">{{ getStyleName(design.style) }}</div>
      </div>
    </div>

    <!-- 重新生成按钮 -->
    <div class="regenerate-section">
      <van-button plain block @click="handleRegenerate">
        <van-icon name="replay" style="margin-right: 4px;" />
        重新生成
      </van-button>
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :disabled="!designStore.draft.selectedDesignId"
        @click="handleNext"
      >
        放到衣服上看看
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { showToast, showDialog } from 'vant';
import { useDesignStore } from '@/stores/design';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 风格名称映射
const styleNames: Record<string, string> = {
  'cute_sticker': '可爱贴纸风',
  'retro_american': '复古美式风',
  'graffiti': '潮流涂鸦风',
  'dreamy_dessert': '梦幻甜品风',
  'minimalist': '极简高级风'
};

function getStyleName(styleId: string): string {
  return styleNames[styleId] || styleId;
}

// 选择图案
function handleSelect(designId: string) {
  designStore.selectDesign(designId);
}

// 重新生成
function handleRegenerate() {
  showDialog({
    title: '重新生成',
    message: '确定要重新生成图案吗？这将替换当前所有结果。',
    showCancelButton: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }).then(() => {
    designStore.resetFromStep('result');
    router.replace('/style');
  }).catch(() => {});
}

// 下一步
function handleNext() {
  if (!designStore.draft.selectedDesignId) {
    showToast('请先选择一个图案');
    return;
  }
  router.push('/garment');
}
</script>

<style scoped lang="scss">
.result-page {
  min-height: 100vh;
  padding: 16px 16px 120px;
  background: #fff;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.result-card {
  position: relative;
  background: #f7f8fa;
  border-radius: 16px;
  padding: 12px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;

  &.is-selected {
    border-color: #4a90e2;
    background: #f0f7ff;
  }

  &:active {
    transform: scale(0.98);
  }
}

.result-image {
  position: relative;
  aspect-ratio: 1;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 8px;

  :deep(.van-image) {
    width: 100%;
    height: 100%;
  }
}

.selected-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  background: #4a90e2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  box-shadow: 0 2px 8px rgba(74, 144, 226, 0.4);
}

.result-style {
  font-size: 13px;
  color: #666;
  text-align: center;
}

.regenerate-section {
  margin-bottom: 16px;
}
</style>
```

### 7.6 服装选择页

```vue
<!-- src/pages/garment/GarmentSelectPage.vue -->
<template>
  <div class="garment-page">
    <!-- 进度条 -->
    <StepProgress :current-step="4" :total-steps="5" />

    <!-- 标题 -->
    <header class="header">
      <h1 class="title">选择衣服颜色和尺码</h1>
    </header>

    <!-- 颜色选择 -->
    <div class="section">
      <label class="section-label required">颜色</label>
      <div class="color-options">
        <div
          v-for="color in colors"
          :key="color.id"
          class="color-item"
          :class="{ 'is-selected': selectedColor === color.id }"
          @click="selectedColor = color.id"
        >
          <div 
            class="color-swatch" 
            :style="{ backgroundColor: color.value }"
          />
          <span class="color-name">{{ color.name }}</span>
        </div>
      </div>
    </div>

    <!-- 尺码选择 -->
    <div class="section">
      <label class="section-label required">尺码</label>
      <div class="size-options">
        <van-button
          v-for="size in sizes"
          :key="size.id"
          class="size-btn"
          :class="{ 'is-selected': selectedSize === size.id }"
          @click="selectedSize = size.id"
        >
          {{ size.label }}
        </van-button>
      </div>
    </div>

    <!-- 预览图 -->
    <div class="preview-section">
      <div class="preview-container">
        <van-image
          :src="previewImageSrc"
          fit="contain"
        />
      </div>
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :disabled="!canProceed"
        @click="handleNext"
      >
        进入预览
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDesignStore } from '@/stores/design';
import StepProgress from '@/components/design/StepProgress.vue';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 颜色选项
const colors = [
  { id: 'white', name: '白色', value: '#ffffff' },
  { id: 'black', name: '黑色', value: '#1a1a1a' },
  { id: 'gray', name: '灰色', value: '#8c8c8c' },
  { id: 'beige', name: '米色', value: '#f5f0e6' },
  { id: 'pink', name: '粉色', value: '#ffc0cb' },
  { id: 'blue', name: '蓝色', value: '#6495ed' }
];

// 尺码选项
const sizes = [
  { id: '110', label: '童 110' },
  { id: '120', label: '童 120' },
  { id: '130', label: '童 130' },
  { id: 'S', label: 'S' },
  { id: 'M', label: 'M' },
  { id: 'L', label: 'L' },
  { id: 'XL', label: 'XL' },
  { id: '2XL', label: '2XL' }
];

// 选中状态
const selectedColor = ref(designStore.draft.garment?.color || '');
const selectedSize = ref(designStore.draft.garment?.size || '');

// 是否可以继续
const canProceed = computed(() => {
  return !!selectedColor.value && !!selectedSize.value;
});

// 预览图
const previewImageSrc = computed(() => {
  return `/mockups/tshirt-${selectedColor.value || 'white'}.png`;
});

// 下一步
function handleNext() {
  if (!canProceed.value) return;

  designStore.setGarment({
    type: 'tshirt',
    color: selectedColor.value,
    size: selectedSize.value
  });

  router.push('/editor');
}
</script>

<style scoped lang="scss">
.garment-page {
  min-height: 100vh;
  padding: 16px 16px 120px;
  background: #fff;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.section {
  margin-bottom: 24px;
  padding: 0 16px;
}

.section-label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;

  &.required::after {
    content: '*';
    color: #ee0a24;
    margin-left: 4px;
  }
}

.color-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.color-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background: #f7f8fa;
  border-radius: 12px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;

  &.is-selected {
    border-color: #4a90e2;
    background: #f0f7ff;
  }
}

.color-swatch {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid #e6e6e6;
  margin-bottom: 6px;
}

.color-name {
  font-size: 13px;
  color: #333;
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.size-btn {
  min-width: 60px;
  height: 40px;
  border-radius: 8px;
  background: #f7f8fa;
  border: 2px solid transparent;
  color: #333;
  font-size: 14px;

  &.is-selected {
    border-color: #4a90e2;
    background: #f0f7ff;
    color: #4a90e2;
  }
}

.preview-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  margin: 24px -16px 0;
  background: linear-gradient(180deg, #fff 0%, #f7f8fa 100%);
}

.preview-container {
  width: 240px;
  height: 280px;

  :deep(.van-image) {
    width: 100%;
    height: 100%;
  }
}
</style>
```

### 7.7 确认页

```vue
<!-- src/pages/confirm/ConfirmPage.vue -->
<template>
  <div class="confirm-page">
    <!-- 标题 -->
    <header class="header">
      <h1 class="title">确认你的专属 T 恤</h1>
    </header>

    <!-- 最终预览 -->
    <div class="preview-section">
      <div class="preview-container" v-html="finalPreviewHtml">
        <!-- 这里可以放最终合成的预览图 -->
      </div>
    </div>

    <!-- 信息卡片 -->
    <div class="info-card">
      <div class="info-row">
        <span class="info-label">图案类别</span>
        <span class="info-value">{{ categoryName }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">图案主题</span>
        <span class="info-value">{{ designStore.draft.theme }}</span>
      </div>
      <div class="info-row" v-if="designStore.draft.customText">
        <span class="info-label">定制文字</span>
        <span class="info-value">{{ designStore.draft.customText }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">风格</span>
        <span class="info-value">{{ styleName }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">服装颜色</span>
        <span class="info-value">{{ colorName }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">尺码</span>
        <span class="info-value">{{ designStore.draft.garment?.size }}</span>
      </div>
    </div>

    <!-- 提示文案 -->
    <div class="tips">
      <van-icon name="info-o" />
      <p>确认后我们会根据该设计进行生产</p>
    </div>

    <!-- 底部按钮 -->
    <BottomActionBar>
      <van-button 
        type="primary" 
        block 
        :loading="isSubmitting"
        @click="handleSubmit"
      >
        确认并提交
      </van-button>
      <van-button 
        plain 
        block 
        @click="handleBack"
      >
        返回修改
      </van-button>
    </BottomActionBar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { useDesignStore } from '@/stores/design';
import { submitDesign } from '@/services/api/design';
import BottomActionBar from '@/components/common/BottomActionBar.vue';

const router = useRouter();
const designStore = useDesignStore();

// 提交状态
const isSubmitting = ref(false);

// 类别名称
const categoryNames: Record<string, string> = {
  'food': '食物',
  'zodiac': '生肖',
  'pet': '宠物',
  'portrait': '人像',
  'hot': '热点'
};
const categoryName = computed(() => {
  return categoryNames[designStore.draft.category || ''] || designStore.draft.category;
});

// 风格名称
const styleNames: Record<string, string> = {
  'cute_sticker': '可爱贴纸风',
  'retro_american': '复古美式风',
  'graffiti': '潮流涂鸦风',
  'dreamy_dessert': '梦幻甜品风',
  'minimalist': '极简高级风'
};
const styleName = computed(() => {
  return styleNames[designStore.draft.style || ''] || designStore.draft.style;
});

// 颜色名称
const colorNames: Record<string, string> = {
  'white': '白色',
  'black': '黑色',
  'gray': '灰色',
  'beige': '米色',
  'pink': '粉色',
  'blue': '蓝色'
};
const colorName = computed(() => {
  return colorNames[designStore.draft.garment?.color || ''] || designStore.draft.garment?.color;
});

// 最终预览 HTML (使用 CSS 合成)
const finalPreviewHtml = computed(() => {
  const color = designStore.draft.garment?.color || 'white';
  const placement = designStore.draft.placement;
  
  return `
    <div class="final-preview">
      <div class="mockup" style="background-color: ${color === 'white' ? '#f8f8f8' : color === 'black' ? '#1a1a1a' : color};">
        <div class="pattern" style="
          transform: translate(${placement.x}px, ${placement.y}px) scale(${placement.scale}) rotate(${placement.rotation}deg);
        ">
          <img src="${designStore.selectedDesign?.imageUrl}" alt="图案" />
        </div>
      </div>
    </div>
  `;
});

// 提交
async function handleSubmit() {
  if (isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    const response = await submitDesign({
      category: designStore.draft.category!,
      theme: designStore.draft.theme!,
      customText: designStore.draft.customText || undefined,
      style: designStore.draft.style!,
      extraPrompt: designStore.draft.extraPrompt || undefined,
      designImageUrl: designStore.selectedDesign?.imageUrl!,
      garmentColor: designStore.draft.garment!.color,
      size: designStore.draft.garment!.size,
      placement: designStore.draft.placement
    });

    showToast('提交成功！');
    
    // 清理状态并跳转
    designStore.resetAll();
    router.replace('/success');
  } catch (error: any) {
    showToast(error.message || '提交失败，请重试');
  } finally {
    isSubmitting.value = false;
  }
}

// 返回修改
function handleBack() {
  router.back();
}
</script>

<style scoped lang="scss">
.confirm-page {
  min-height: 100vh;
  padding: 16px 16px 120px;
  background: #fff;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  text-align: center;
}

.preview-section {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.preview-container {
  width: 280px;
  height: 320px;
  
  :deep(.final-preview) {
    width: 100%;
    height: 100%;
    
    .mockup {
      width: 100%;
      height: 100%;
      border-radius: 16px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    
    .pattern {
      position: absolute;
      left: 50%;
      top: 20%;
      transform-origin: center center;
      
      img {
        width: 180px;
        height: auto;
      }
    }
  }
}

.info-card {
  background: #f7f8fa;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 24px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #eee;

  &:last-child {
    border-bottom: none;
  }
}

.info-label {
  font-size: 14px;
  color: #666;
}

.info-value {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 500;
}

.tips {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fff7e6;
  border-radius: 8px;
  margin-bottom: 24px;

  .van-icon {
    color: #faad14;
    font-size: 18px;
  }

  p {
    font-size: 13px;
    color: #ad6800;
    margin: 0;
  }
}
</style>
```

---

## 9. 组件库实现

### 8.1 步骤进度条组件

```vue
<!-- src/components/design/StepProgress.vue -->
<template>
  <div class="step-progress">
    <div class="progress-bar">
      <div 
        class="progress-fill" 
        :style="{ width: progressPercent + '%' }"
      />
    </div>
    <div class="step-dots">
      <div
        v-for="step in totalSteps"
        :key="step"
        class="step-dot"
        :class="{
          'is-completed': step < currentStep,
          'is-active': step === currentStep
        }"
      >
        <van-icon v-if="step < currentStep" name="success" />
        <span v-else>{{ step }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  currentStep: number;
  totalSteps: number;
}>();

const progressPercent = computed(() => {
  return ((props.currentStep - 1) / (props.totalSteps - 1)) * 100;
});
</script>

<style scoped lang="scss">
.step-progress {
  padding: 8px 24px 24px;
}

.progress-bar {
  height: 4px;
  background: #e6e6e6;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4a90e2, #67b1ff);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.step-dots {
  display: flex;
  justify-content: space-between;
}

.step-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
  transition: all 0.3s;

  &.is-completed {
    background: #52c41a;
    color: #fff;
  }

  &.is-active {
    background: #4a90e2;
    color: #fff;
    box-shadow: 0 2px 8px rgba(74, 144, 226, 0.4);
  }
}
</style>
```

### 8.2 类别卡片组件

```vue
<!-- src/components/design/CategoryCard.vue -->
<template>
  <div 
    class="category-card"
    :class="{ 'is-available': category.status === 'available' }"
  >
    <div class="card-icon">
      <img v-if="category.icon" :src="category.icon" :alt="category.name" />
      <span v-else>{{ getDefaultEmoji(category.id) }}</span>
    </div>
    <div class="card-content">
      <h3 class="card-title">{{ category.name }}</h3>
      <p class="card-desc">{{ category.description }}</p>
      <div class="card-tags" v-if="category.tags?.length">
        <span 
          v-for="tag in category.tags" 
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </span>
      </div>
    </div>
    <div v-if="category.status !== 'available'" class="coming-soon">
      即将上线
    </div>
  </div>
</template>

<script setup lang="ts">
interface Category {
  id: string;
  name: string;
  icon?: string;
  description: string;
  tags?: string[];
  status: 'available' | 'coming_soon';
}

defineProps<{
  category: Category;
}>();

const defaultEmojis: Record<string, string> = {
  'food': '🍔',
  'zodiac': '🐉',
  'pet': '🐶',
  'portrait': '👤',
  'hot': '🔥'
};

function getDefaultEmoji(id: string): string {
  return defaultEmojis[id] || '🎨';
}
</script>

<style scoped lang="scss">
.category-card {
  position: relative;
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.2s;
  cursor: pointer;
  overflow: hidden;

  &.is-available:active {
    transform: scale(0.98);
  }
}

.card-icon {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  font-size: 32px;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.card-desc {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  line-height: 1.4;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag {
  padding: 2px 6px;
  font-size: 10px;
  background: #fff7e6;
  color: #fa8c16;
  border-radius: 4px;
}

.coming-soon {
  position: absolute;
  top: 12px;
  right: -24px;
  width: 80px;
  padding: 4px 0;
  background: #999;
  color: #fff;
  font-size: 10px;
  text-align: center;
  transform: rotate(45deg);
}
</style>
```

### 8.3 风格选择卡片组件

```vue
<!-- src/components/design/StyleCard.vue -->
<template>
  <div 
    class="style-card"
    :class="{ 'is-selected': isSelected }"
    @click="$emit('click')"
  >
    <div class="style-preview">
      <img 
        v-if="styleData.preview" 
        :src="styleData.preview" 
        :alt="styleData.name"
      />
      <span v-else class="style-icon">{{ styleData.icon }}</span>
    </div>
    <div class="style-info">
      <h4 class="style-name">{{ styleData.name }}</h4>
      <p class="style-desc">{{ styleData.description }}</p>
    </div>
    <div v-if="isSelected" class="selected-indicator">
      <van-icon name="success" />
    </div>
  </div>
</template>

<script setup lang="ts">
interface StyleData {
  id: string;
  name: string;
  icon: string;
  description: string;
  preview?: string;
}

defineProps<{
  styleData: StyleData;
  isSelected: boolean;
}>();

defineEmits<{
  (e: 'click'): void;
}>();
</script>

<style scoped lang="scss">
.style-card {
  position: relative;
  background: #f7f8fa;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;

  &.is-selected {
    border-color: #4a90e2;
    background: #f0f7ff;
  }

  &:active {
    transform: scale(0.98);
  }
}

.style-preview {
  width: 100%;
  aspect-ratio: 1;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.style-icon {
  font-size: 32px;
}

.style-name {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 2px;
}

.style-desc {
  font-size: 11px;
  color: #999;
}

.selected-indicator {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: #4a90e2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
}
</style>
```

---

## 10. API 服务层

### 9.1 Axios 封装

```typescript
// src/services/api/index.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// 创建 axios 实例
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.example.com/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加会话 ID
    const sessionId = getSessionId();
    if (sessionId) {
      config.headers['X-Session-Id'] = sessionId;
    }

    // 添加设备 ID
    const deviceId = getDeviceId();
    if (deviceId) {
      config.headers['X-Device-Id'] = deviceId;
    }

    // 添加 Token (如果存在)
    const token = getToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;
    
    // 业务错误处理
    if (res.code !== 0) {
      const error = new Error(res.message || '请求失败') as any;
      error.code = res.code;
      error.data = res.data;
      error.errors = res.errors;
      return Promise.reject(error);
    }

    return response;
  },
  (error) => {
    // HTTP 错误处理
    if (error.response) {
      const status = error.response.status;
      
      switch (status) {
        case 401:
          // 未授权，跳转登录
          handleUnauthorized();
          break;
        case 403:
          // 权限不足
          error.message = '权限不足';
          break;
        case 404:
          error.message = '请求资源不存在';
          break;
        case 500:
          error.message = '服务器内部错误';
          break;
        case 502:
        case 503:
        case 504:
          error.message = '服务暂不可用，请稍后重试';
          break;
      }
    } else if (error.request) {
      error.message = '网络连接失败，请检查网络';
    }

    return Promise.reject(error);
  }
);

// 工具函数
function getSessionId(): string {
  let sessionId = localStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem('session_id', sessionId);
  }
  return sessionId;
}

function getDeviceId(): string {
  let deviceId = localStorage.getItem('device_id');
  if (!deviceId) {
    deviceId = 'dev_' + Math.random().toString(36).substring(2);
    localStorage.setItem('device_id', deviceId);
  }
  return deviceId;
}

function getToken(): string | null {
  return localStorage.getItem('token');
}

function handleUnauthorized() {
  // 清除登录状态
  localStorage.removeItem('token');
  // 触发重新登录事件
  window.dispatchEvent(new CustomEvent('unauthorized'));
}

export default apiClient;
```

### 9.2 设计服务 API

```typescript
// src/services/api/design.ts
import apiClient from './index';
import type { DesignResult } from '../types';

// 创建生成任务
export async function createGenerationTask(params: {
  category: string;
  theme: string;
  customText?: string;
  style: string;
  extraPrompt?: string;
  count?: number;
}) {
  const response = await apiClient.post('/design/generate', params);
  return response.data;
}

// 查询任务状态
export async function queryTaskStatus(taskId: string): Promise<{
  data: {
    taskId: string;
    status: 'pending' | 'generating' | 'success' | 'failed';
    progress?: number;
    results?: DesignResult[];
    error?: { code: string; message: string };
  };
}> {
  const response = await apiClient.get(`/design/generate/${taskId}`);
  return response.data;
}

// 保存草稿
export async function saveDraft(params: {
  sessionId: string;
  category: string;
  theme?: string;
  customText?: string;
  style?: string;
  extraPrompt?: string;
  selectedDesignId?: string;
  garment?: {
    type: string;
    color: string;
    size: string;
  };
  placement?: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
}) {
  const response = await apiClient.post('/design/draft', params);
  return response.data;
}

// 获取草稿
export async function getDraft(sessionId: string) {
  const response = await apiClient.get(`/design/draft/${sessionId}`);
  return response.data;
}

// 合成预览图
export async function composePreview(params: {
  designImageUrl: string;
  garmentType: 'tshirt' | 'hoodie';
  garmentColor: string;
  placement: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
}) {
  const response = await apiClient.post('/design/compose-preview', params);
  return response.data;
}

// 提交设计
export async function submitDesign(params: {
  category: string;
  theme: string;
  customText?: string;
  style: string;
  extraPrompt?: string;
  designImageUrl: string;
  garmentColor: string;
  size: string;
  placement: {
    x: number;
    y: number;
    scale: number;
    rotation: number;
  };
}) {
  const response = await apiClient.post('/order/submit', params);
  return response.data;
}
```

---

## 11. 环境配置

### 10.1 环境变量

```bash
# .env.development
VITE_API_BASE_URL=https://api-dev.example.com/v1
VITE_AI_SERVICE_URL=http://localhost:8000
VITE_CDN_BASE_URL=https://cdn-dev.example.com
VITE_ENABLE_MOCK=true
```

```bash
# .env.production
VITE_API_BASE_URL=https://api.example.com/v1
VITE_AI_SERVICE_URL=https://ai.example.com
VITE_CDN_BASE_URL=https://cdn.example.com
VITE_ENABLE_MOCK=false
```

### 10.2 TypeScript 类型定义

```typescript
// src/services/types/index.ts

// 图案结果
export interface DesignResult {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
  style: string;
  width?: number;
  height?: number;
  fileSize?: number;
}

// 类别配置
export interface Category {
  id: string;
  name: string;
  icon?: string;
  description: string;
  tags?: string[];
  status: 'available' | 'coming_soon';
}

// 风格配置
export interface Style {
  id: string;
  name: string;
  icon: string;
  description: string;
  preview?: string;
}

// 服装信息
export interface GarmentInfo {
  type: 'tshirt' | 'hoodie';
  color: string;
  size: string;
}

// 图案位置
export interface Placement {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

// API 错误
export interface ApiError {
  code: number;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}
```

---

## 12. 性能优化

### 11.1 图片优化策略

```typescript
// src/utils/image.ts

// 图片压缩
import Compressor from 'compressor.js';

export async function compressImage(
  file: File | Blob,
  options?: {
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
  }
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    new Compressor(file, {
      quality: options?.quality || 0.8,
      maxWidth: options?.maxWidth || 2048,
      maxHeight: options?.maxHeight || 2048,
      success(result) {
        resolve(result);
      },
      error(err) {
        reject(err);
      }
    });
  });
}

// 预加载图片
export function preloadImage(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = url;
  });
}

// 懒加载图片列表
export async function preloadImages(urls: string[]): Promise<void[]> {
  return Promise.all(urls.map(preloadImage));
}
```

### 11.2 路由懒加载

```typescript
// 使用动态导入实现路由懒加载
const routes = [
  {
    path: '/',
    component: () => import('@/pages/index/IndexPage.vue')
  },
  {
    path: '/food',
    component: () => import('@/pages/food/FoodSelectPage.vue')
  }
  // ... 其他路由
];
```

### 11.3 组件按需加载

```typescript
// 在 main.ts 中配置
import { Lazyload } from 'vant';

app.use(Lazyload, {
  lazyComponent: true,
  loading: '/images/placeholder.png',
  attempt: 3
});
```

---

## 13. 测试策略

### 12.1 单元测试 (Vitest)

```typescript
// tests/unit/stores/design.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useDesignStore } from '@/stores/design';

describe('Design Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should select category correctly', () => {
    const store = useDesignStore();
    
    store.selectCategory('food');
    
    expect(store.draft.category).toBe('food');
  });

  it('should reset from step correctly', () => {
    const store = useDesignStore();
    
    store.selectCategory('food');
    store.selectTheme('甜甜圈', false);
    store.setStyleInfo('cute_sticker', 'Luna', '');
    
    store.resetFromStep('style');
    
    expect(store.draft.category).toBe('food');
    expect(store.draft.theme).toBe('甜甜圈');
    expect(store.draft.style).toBeNull();
  });

  it('should calculate current step correctly', () => {
    const store = useDesignStore();
    
    expect(store.currentStep).toBe('category');
    
    store.selectCategory('food');
    expect(store.currentStep).toBe('theme');
    
    store.selectTheme('甜甜圈', false);
    expect(store.currentStep).toBe('style');
  });
});
```

### 12.2 E2E 测试 (Playwright)

```typescript
// tests/e2e/design-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('定制流程', () => {
  test('完整食物定制流程', async ({ page }) => {
    // 首页 - 选择类别
    await page.goto('/');
    await page.click('[data-testid="category-food"]');
    
    // 食物选择页
    await page.click('text=甜甜圈');
    await page.click('text=下一步');
    
    // 风格选择页
    await page.fill('[placeholder*="定制文字"]', 'Luna');
    await page.click('[data-testid="style-cute_sticker"]');
    await page.click('text=生成我的图案');
    
    // 生成中页 - 等待完成
    await page.waitForURL('**/result', { timeout: 60000 });
    
    // 结果选择页
    await page.click('.result-card:first-child');
    await page.click('text=放到衣服上看看');
    
    // 服装选择页
    await page.click('[data-testid="color-white"]');
    await page.click('[data-testid="size-M"]');
    await page.click('text=进入预览');
    
    // 编辑页
    await page.click('text=确认设计');
    
    // 确认页
    await page.click('text=确认并提交');
    
    // 成功页
    await page.waitForSelector('text=提交成功');
  });
});
```

---

## 14. 部署方案

### 13.1 Docker 配置

```dockerfile
# Dockerfile (后端)
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ai_custom
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  # 后端 API
  api:
    build: ./api
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://app:${DB_PASSWORD}@postgres:5432/ai_custom
      REDIS_URL: redis://redis:6379
    depends_on:
      - postgres
      - redis

  # AI 服务
  ai-service:
    build: ./ai-service
    ports:
      - "8000:8000"
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]

  # 前端 H5
  web:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./web/dist:/usr/share/nginx/html
      - ./web/nginx.conf:/etc/nginx/conf.d/default.conf

volumes:
  postgres_data:
  redis_data:
```

```nginx
# web/nginx.conf
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API 代理
    location /api {
        proxy_pass http://api:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 上传文件大小限制
    client_max_body_size 10M;
}
```

---

## 15. 开发规范

### 14.1 Git 提交规范

```
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式（不影响功能）
refactor: 重构
perf: 性能优化
test: 测试相关
chore: 构建/工具相关
```

提交示例：

```
feat: 添加食物类别图案生成功能

- 实现 Stable Diffusion 图案生成
- 添加 Canvas 图案编辑器
- 集成 Vant UI 组件库
- 实现完整定制流程

Close #123
```

### 14.2 代码规范

- 使用 TypeScript 严格模式
- Vue 组件使用 Composition API
- 使用 ESLint + Prettier
- CSS 使用 SCSS，预处理器变量命名遵循 BEM 规范
- API 响应处理统一错误捕获

---

## 16. 里程碑计划

| 阶段 | 内容 | 预计工时 |
|------|------|---------|
| Phase 1 | 项目初始化、架构搭建、数据库设计 | 3 天 |
| Phase 2 | 后端 API 开发、Mock 数据 | 5 天 |
| Phase 3 | 前端页面开发（首页到确认页） | 5 天 |
| Phase 4 | AI 图案生成服务集成 | 5 天 |
| Phase 5 | Canvas 图案编辑器 | 3 天 |
| Phase 6 | 测试、Bug 修复 | 3 天 |
| Phase 7 | 部署、上线 | 2 天 |

**总计：约 26 个工作日**

---

## 附录

### A. Mockup 模板制作指南

T 恤 Mockup 需要准备：
1. PNG 透明底模板图（正面）
2. 建议尺寸：1200x1400px
3. 图案放置区域：居中偏上，约占整体 60%
4. 提供多色版本：白、黑、灰、米、粉、蓝

### B. 第三方依赖

| 依赖 | 用途 | 许可 |
|------|------|------|
| Vant 4 | 移动端 UI 组件 | MIT |
| Fabric.js | Canvas 图形编辑 | MIT |
| Pinia | 状态管理 | MIT |
| Axios | HTTP 客户端 | MIT |
| Compressor.js | 图片压缩 | MIT |
| Stable Diffusion | AI 图案生成 | CreativeML Open RAIL-M |

### C. 参考资料

- [Vant 组件库文档](https://vant.pro/vant)
- [Fabric.js 官方文档](http://fabricjs.com/)
- [Pinia 状态管理](https://pinia.vuejs.org/)
- [Stable Diffusion WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui)
