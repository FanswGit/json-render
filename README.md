# JSON 动态渲染 HTML 框架

一个高度灵活的前端渲染引擎，能够根据服务推送的 JSON 配置动态构建界面。支持无限层级的屏幕分割、多种内容类型（文本、图片、视频）以及丰富的样式自定义。

## 核心特性

- **递归布局切分**：支持无限层级的屏幕分割，灵活构建复杂布局
- **多种内容类型**：支持文本、图片、视频内容的动态渲染
- **样式自定义**：背景颜色、文本样式、边框、间距等全面可定制
- **实时预览**：JSON 编辑器与实时渲染同步，即时反馈
- **验证机制**：严格的 JSON 验证，清晰的错误提示
- **响应式设计**：支持灵活的弹性布局和响应式尺寸

## 项目结构

```
client/
├── src/
│   ├── components/
│   │   ├── LayoutRenderer.tsx      # 核心布局渲染器（递归）
│   │   ├── ContentRenderer.tsx     # 内容渲染器（文本、图片、视频）
│   │   ├── JSONEditor.tsx          # JSON 编辑器
│   │   └── PreviewPanel.tsx        # 预览面板
│   ├── pages/
│   │   └── Home.tsx                # 主页面
│   ├── types/
│   │   └── layout.ts               # TypeScript 类型定义
│   ├── lib/
│   │   └── layoutValidator.ts      # JSON 验证和工具函数
│   ├── App.tsx                     # 应用入口
│   ├── main.tsx                    # React 入口
│   └── index.css                   # 全局样式（极简主义 + 深灰色调）
├── public/
│   └── examples.json               # 示例配置
└── index.html                      # HTML 模板
```

## JSON 协议规范

### 根布局配置

```typescript
interface RootLayout {
  id: string;                    // 唯一标识
  type: 'container';             // 必须是 container
  layout: 'row' | 'column';      // 排列方向
  width: string | number;        // 必须指定（px 或 %）
  height: string | number;       // 必须指定（px 或 %）
  backgroundColor?: string;      // 背景颜色（CSS 值）
  padding?: number | string;     // 内边距
  gap?: number | string;         // 子元素间距
  children: LayoutConfig[];      // 子元素数组
}
```

### 布局配置

布局分为两种类型：

#### 1. 容器布局（Container）

```typescript
interface ContainerLayout {
  id: string;
  type: 'container';
  layout: 'row' | 'column';
  backgroundColor?: string;
  width?: string | number;
  height?: string | number;
  padding?: number | string;
  gap?: number | string;
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  flex?: number | string;
  minHeight?: string | number;
  minWidth?: string | number;
  border?: {
    width?: number;
    color?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    radius?: number;
  };
  children: LayoutConfig[];
}
```

#### 2. 内容布局（Content）

```typescript
interface ContentLayout {
  id: string;
  type: 'content';
  content: ContentConfig;
  backgroundColor?: string;
  width?: string | number;
  height?: string | number;
  padding?: number | string;
  flex?: number | string;
  minHeight?: string | number;
  minWidth?: string | number;
  border?: {
    width?: number;
    color?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    radius?: number;
  };
}
```

### 内容配置

#### 文本内容

```typescript
interface TextContent {
  type: 'text';
  text: string;
  fontSize?: number;                    // px, default: 14
  fontColor?: string;                   // CSS color, default: #ffffff
  fontWeight?: 'normal' | 'bold' | ...;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;                  // default: 1.5
  letterSpacing?: number;               // px
}
```

#### 图片内容

```typescript
interface ImageContent {
  type: 'image';
  src: string;                          // 图片 URL
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  objectPosition?: string;              // CSS object-position
}
```

#### 视频内容

```typescript
interface VideoContent {
  type: 'video';
  src: string;                          // 视频 URL
  poster?: string;                      // 封面图片 URL
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
}
```

## 使用示例

### 基础布局示例

```json
{
  "id": "root",
  "type": "container",
  "layout": "column",
  "width": "100%",
  "height": "100vh",
  "backgroundColor": "#1a1a1a",
  "children": [
    {
      "id": "header",
      "type": "content",
      "backgroundColor": "#0066cc",
      "height": 80,
      "content": {
        "type": "text",
        "text": "欢迎使用 JSON 动态渲染框架",
        "fontSize": 28,
        "fontColor": "#ffffff",
        "fontWeight": "bold",
        "textAlign": "center"
      }
    },
    {
      "id": "content",
      "type": "container",
      "layout": "row",
      "flex": 1,
      "gap": 16,
      "padding": 16,
      "children": [
        {
          "id": "left",
          "type": "content",
          "flex": 1,
          "backgroundColor": "#2d2d2d",
          "content": {
            "type": "text",
            "text": "左侧内容",
            "fontSize": 18,
            "fontColor": "#ffffff",
            "textAlign": "center"
          }
        },
        {
          "id": "right",
          "type": "content",
          "flex": 1,
          "backgroundColor": "#2d2d2d",
          "content": {
            "type": "text",
            "text": "右侧内容",
            "fontSize": 18,
            "fontColor": "#ffffff",
            "textAlign": "center"
          }
        }
      ]
    }
  ]
}
```

### 三列网格示例

```json
{
  "id": "root",
  "type": "container",
  "layout": "row",
  "width": "100%",
  "height": "100vh",
  "backgroundColor": "#1a1a1a",
  "gap": 12,
  "padding": 12,
  "children": [
    {
      "id": "col1",
      "type": "content",
      "flex": 1,
      "backgroundColor": "#0066cc",
      "content": {
        "type": "text",
        "text": "列 1",
        "fontSize": 16,
        "fontColor": "#ffffff",
        "textAlign": "center"
      }
    },
    {
      "id": "col2",
      "type": "content",
      "flex": 1,
      "backgroundColor": "#00cc66",
      "content": {
        "type": "text",
        "text": "列 2",
        "fontSize": 16,
        "fontColor": "#ffffff",
        "textAlign": "center"
      }
    },
    {
      "id": "col3",
      "type": "content",
      "flex": 1,
      "backgroundColor": "#ffaa00",
      "content": {
        "type": "text",
        "text": "列 3",
        "fontSize": 16,
        "fontColor": "#ffffff",
        "textAlign": "center"
      }
    }
  ]
}
```

## 设计理念

本项目采用**极简主义 + 深灰色调**的设计方案，强调内容优先和功能清晰。

### 配色方案

- **背景**：深灰色 (#1a1a1a)
- **卡片**：#2d2d2d
- **文本**：白色 (#ffffff)
- **强调色**：冷蓝色 (#0066cc)
- **成功色**：绿色 (#00cc66)
- **警告色**：橙色 (#ffaa00)
- **错误色**：红色 (#ff3333)

### 排版系统

- **标题**：Roboto Mono, Bold（技术感）
- **正文**：Inter, Regular（易读性）
- **代码**：Fira Code, Regular（代码展示）

### 交互原则

- 快速响应，所有操作即时反馈
- 平滑过渡，提升用户体验
- 清晰的错误提示，帮助用户调试

## 开发指南

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

```bash
pnpm dev
```

访问 `http://localhost:3000` 查看应用。

### 构建生产版本

```bash
pnpm build
```

### 运行生产版本

```bash
pnpm start
```

## API 集成

该框架可以轻松集成到任何后端服务。服务只需要推送一个有效的 JSON 配置即可：

```javascript
// 示例：从服务器获取布局配置
fetch('/api/layout')
  .then(res => res.json())
  .then(layout => {
    // 将 layout 传递给渲染器
  });
```

## 验证和错误处理

框架提供了严格的 JSON 验证机制：

```typescript
import { validateRootLayout, parseLayoutJSON } from '@/lib/layoutValidator';

const { data, error } = parseLayoutJSON(jsonString);
if (error) {
  console.error('JSON 解析失败:', error);
  return;
}

const validation = validateRootLayout(data);
if (!validation.valid) {
  console.error('验证失败:', validation.errors);
  return;
}
```

## 常见问题

### 如何添加新的内容类型？

1. 在 `types/layout.ts` 中定义新的内容类型
2. 在 `ContentRenderer.tsx` 中添加对应的渲染器
3. 更新验证函数

### 如何自定义样式？

修改 `index.css` 中的 CSS 变量和组件样式。所有颜色、间距、圆角等都可以自定义。

### 如何处理响应式设计？

使用 `flex` 属性进行灵活布局，使用百分比宽度和 `minWidth`/`minHeight` 进行响应式设计。

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

