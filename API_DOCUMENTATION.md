# JSON 动态渲染框架 - API 文档

完整的 JSON 协议规范和 API 参考文档。

---

## 目录

1. [概述](#概述)
2. [根布局配置](#根布局配置)
3. [布局类型](#布局类型)
4. [内容类型](#内容类型)
5. [通用属性](#通用属性)
6. [完整示例](#完整示例)
7. [验证规则](#验证规则)
8. [错误处理](#错误处理)
9. [最佳实践](#最佳实践)

---

## 概述

JSON 动态渲染框架通过 JSON 配置文件来定义界面布局和内容。整个配置是一个树形结构，从根容器开始递归定义子元素。

### 基本原则

- **树形结构**：所有配置都是树形的，根节点必须是 `container` 类型
- **唯一 ID**：每个元素都必须有唯一的 `id` 标识
- **类型安全**：所有字段都有明确的类型定义和验证规则
- **灵活布局**：支持 Flexbox 布局，提供丰富的对齐和间距选项
- **响应式设计**：支持百分比、像素、以及 flex 弹性布局

### 尺寸单位

支持以下尺寸单位：

| 单位 | 说明 | 示例 |
|------|------|------|
| `px` | 像素 | `"100px"`, `100` |
| `%` | 百分比 | `"50%"` |
| `vh` | 视口高度 | `"100vh"` |
| `vw` | 视口宽度 | `"100vw"` |
| `em` | 相对字体大小 | `"2em"` |
| `rem` | 相对根字体大小 | `"2rem"` |

**注意**：数字类型自动转换为 `px`，如 `100` 等同于 `"100px"`。

### 颜色值

支持以下颜色格式：

| 格式 | 说明 | 示例 |
|------|------|------|
| 十六进制 | 6 位或 8 位 | `"#ffffff"`, `"#fff"`, `"#ffffff80"` |
| RGB | 红绿蓝 | `"rgb(255, 255, 255)"` |
| RGBA | 带透明度 | `"rgba(255, 255, 255, 0.5)"` |
| 命名颜色 | CSS 颜色名 | `"white"`, `"transparent"` |

---

## 根布局配置

根布局是整个界面的顶级容器，必须满足以下要求：

```typescript
interface RootLayout {
  id: string;                    // 唯一标识，通常为 "root"
  type: "container";             // 必须是 container
  layout: "row" | "column";      // 排列方向
  width: string | number;        // 必须指定，支持 px、%、vh、vw 等
  height: string | number;       // 必须指定，支持 px、%、vh、vw 等
  backgroundColor?: string;      // 背景颜色，默认 transparent
  padding?: number | string;     // 内边距
  gap?: number | string;         // 子元素间距
  alignItems?: AlignmentType;    // 垂直对齐（row 时）或水平对齐（column 时）
  justifyContent?: AlignmentType; // 水平对齐（row 时）或垂直对齐（column 时）
  children: LayoutConfig[];      // 子元素数组，必须至少有一个
}
```

### 必需字段

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `id` | string | 唯一标识符 | `"root"` |
| `type` | string | 必须为 `"container"` | `"container"` |
| `layout` | string | 排列方向 | `"column"` 或 `"row"` |
| `width` | string \| number | 宽度 | `"100%"` 或 `1920` |
| `height` | string \| number | 高度 | `"100vh"` 或 `1080` |
| `children` | array | 子元素数组 | `[...]` |

### 可选字段

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `backgroundColor` | string | `"transparent"` | 背景颜色 |
| `padding` | number \| string | `0` | 内边距 |
| `gap` | number \| string | `0` | 子元素间距 |
| `alignItems` | string | `"flex-start"` | 交叉轴对齐 |
| `justifyContent` | string | `"flex-start"` | 主轴对齐 |

### 示例

```json
{
  "id": "root",
  "type": "container",
  "layout": "column",
  "width": "100%",
  "height": "100vh",
  "backgroundColor": "#1a1a1a",
  "padding": 16,
  "gap": 12,
  "children": [
    {
      "id": "header",
      "type": "content",
      "height": 80,
      "backgroundColor": "#0066cc",
      "content": {
        "type": "text",
        "text": "页面标题"
      }
    }
  ]
}
```

---

## 布局类型

### 1. 容器布局 (Container)

容器用于组织和排列子元素。

```typescript
interface ContainerLayout {
  id: string;
  type: "container";
  layout: "row" | "column";
  backgroundColor?: string;
  width?: string | number;
  height?: string | number;
  padding?: number | string;
  gap?: number | string;
  alignItems?: AlignmentType;
  justifyContent?: AlignmentType;
  flex?: number | string;
  minHeight?: string | number;
  minWidth?: string | number;
  border?: BorderConfig;
  children: LayoutConfig[];
}
```

#### 布局方向

| 值 | 说明 | 子元素排列 |
|-----|------|----------|
| `"row"` | 行布局 | 从左到右 |
| `"column"` | 列布局 | 从上到下 |

#### 对齐方式

```typescript
type AlignmentType = 
  | "flex-start"      // 起始位置
  | "center"          // 居中
  | "flex-end"        // 结束位置
  | "space-between"   // 两端对齐
  | "space-around";   // 均匀分布
```

#### 容器示例

```json
{
  "id": "main-container",
  "type": "container",
  "layout": "row",
  "width": "100%",
  "height": "500px",
  "backgroundColor": "#2d2d2d",
  "padding": 16,
  "gap": 12,
  "alignItems": "center",
  "justifyContent": "space-between",
  "children": [
    {
      "id": "item1",
      "type": "content",
      "flex": 1,
      "content": {
        "type": "text",
        "text": "项目 1"
      }
    },
    {
      "id": "item2",
      "type": "content",
      "flex": 1,
      "content": {
        "type": "text",
        "text": "项目 2"
      }
    }
  ]
}
```

### 2. 内容布局 (Content)

内容布局用于展示具体的内容（文本、图片、视频）。

```typescript
interface ContentLayout {
  id: string;
  type: "content";
  content: ContentConfig;
  backgroundColor?: string;
  width?: string | number;
  height?: string | number;
  padding?: number | string;
  flex?: number | string;
  minHeight?: string | number;
  minWidth?: string | number;
  border?: BorderConfig;
}
```

#### 内容布局示例

```json
{
  "id": "text-box",
  "type": "content",
  "width": "100%",
  "height": 100,
  "backgroundColor": "#0066cc",
  "padding": 16,
  "content": {
    "type": "text",
    "text": "这是一个文本框",
    "fontSize": 18,
    "fontColor": "#ffffff"
  }
}
```

---

## 内容类型

### 1. 文本内容 (Text)

用于展示文本内容。

```typescript
interface TextContent {
  type: "text";
  text: string;
  fontSize?: number;
  fontColor?: string;
  fontWeight?: FontWeight;
  textAlign?: TextAlign;
  lineHeight?: number;
  letterSpacing?: number;
}

type FontWeight = 
  | "normal"
  | "bold"
  | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";

type TextAlign = "left" | "center" | "right" | "justify";
```

#### 属性说明

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `type` | string | - | 必须为 `"text"` |
| `text` | string | - | 文本内容（必需） |
| `fontSize` | number | `14` | 字体大小（像素） |
| `fontColor` | string | `"#ffffff"` | 字体颜色 |
| `fontWeight` | string | `"normal"` | 字体粗细 |
| `textAlign` | string | `"left"` | 文本对齐方式 |
| `lineHeight` | number | `1.5` | 行高（相对值） |
| `letterSpacing` | number | `0` | 字母间距（像素） |

#### 文本示例

```json
{
  "type": "text",
  "text": "这是一个标题",
  "fontSize": 28,
  "fontColor": "#ffffff",
  "fontWeight": "bold",
  "textAlign": "center",
  "lineHeight": 1.6,
  "letterSpacing": 1
}
```

### 2. 图片内容 (Image)

用于展示图片。

```typescript
interface ImageContent {
  type: "image";
  src: string;
  alt?: string;
  objectFit?: ObjectFit;
  objectPosition?: string;
}

type ObjectFit = "cover" | "contain" | "fill" | "scale-down";
```

#### 属性说明

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `type` | string | - | 必须为 `"image"` |
| `src` | string | - | 图片 URL（必需） |
| `alt` | string | `"图片"` | 替代文本 |
| `objectFit` | string | `"cover"` | 图片适配方式 |
| `objectPosition` | string | `"center"` | 图片位置 |

#### 对象适配方式

| 值 | 说明 |
|-----|------|
| `"cover"` | 保持宽高比，填充容器（可能裁剪） |
| `"contain"` | 保持宽高比，完整显示（可能留白） |
| `"fill"` | 填充容器（可能变形） |
| `"scale-down"` | 取 contain 和原始大小中较小的 |

#### 图片示例

```json
{
  "type": "image",
  "src": "https://example.com/image.jpg",
  "alt": "示例图片",
  "objectFit": "cover",
  "objectPosition": "center"
}
```

### 3. 视频内容 (Video)

用于展示视频。

```typescript
interface VideoContent {
  type: "video";
  src: string;
  poster?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  objectFit?: ObjectFit;
}
```

#### 属性说明

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `type` | string | - | 必须为 `"video"` |
| `src` | string | - | 视频 URL（必需） |
| `poster` | string | - | 封面图片 URL |
| `autoplay` | boolean | `true` | 自动播放 |
| `loop` | boolean | `true` | 循环播放 |
| `muted` | boolean | `true` | 静音 |
| `controls` | boolean | `true` | 显示控制条 |
| `objectFit` | string | `"cover"` | 视频适配方式 |

#### 视频示例

```json
{
  "type": "video",
  "src": "https://example.com/video.mp4",
  "poster": "https://example.com/poster.jpg",
  "autoplay": true,
  "loop": true,
  "muted": true,
  "controls": true,
  "objectFit": "cover"
}
```

---

## 通用属性

### 尺寸属性

所有布局元素都支持以下尺寸属性：

```typescript
interface SizeProperties {
  width?: string | number;      // 宽度
  height?: string | number;     // 高度
  minWidth?: string | number;   // 最小宽度
  minHeight?: string | number;  // 最小高度
  flex?: number | string;       // flex 增长因子
}
```

#### 尺寸示例

```json
{
  "id": "flexible-box",
  "type": "content",
  "width": "100%",
  "height": "50%",
  "minHeight": "200px",
  "flex": 1,
  "content": {
    "type": "text",
    "text": "灵活的盒子"
  }
}
```

### 间距属性

```typescript
interface SpacingProperties {
  padding?: number | string;    // 内边距
  gap?: number | string;        // 子元素间距（仅容器）
}
```

#### 间距说明

| 属性 | 适用于 | 说明 |
|------|--------|------|
| `padding` | 所有元素 | 元素内部的空白 |
| `gap` | 容器 | 子元素之间的空白 |

#### 间距示例

```json
{
  "id": "padded-container",
  "type": "container",
  "layout": "column",
  "width": "100%",
  "height": "auto",
  "padding": 24,
  "gap": 16,
  "children": [
    {
      "id": "item1",
      "type": "content",
      "content": {
        "type": "text",
        "text": "项目 1"
      }
    }
  ]
}
```

### 边框属性

```typescript
interface BorderConfig {
  width?: number;               // 边框宽度（像素）
  color?: string;               // 边框颜色
  style?: BorderStyle;          // 边框样式
  radius?: number;              // 圆角半径（像素）
}

type BorderStyle = "solid" | "dashed" | "dotted";
```

#### 边框示例

```json
{
  "id": "bordered-box",
  "type": "content",
  "width": "100%",
  "height": 100,
  "border": {
    "width": 2,
    "color": "#0066cc",
    "style": "solid",
    "radius": 8
  },
  "content": {
    "type": "text",
    "text": "带边框的盒子"
  }
}
```

### 颜色属性

所有元素都支持 `backgroundColor` 属性：

```typescript
interface ColorProperties {
  backgroundColor?: string;     // 背景颜色
}
```

#### 颜色示例

```json
{
  "id": "colored-box",
  "type": "content",
  "width": "100%",
  "height": 100,
  "backgroundColor": "#0066cc",
  "content": {
    "type": "text",
    "text": "蓝色背景"
  }
}
```

---

## 完整示例

### 示例 1：简单的两列布局

```json
{
  "id": "root",
  "type": "container",
  "layout": "row",
  "width": "100%",
  "height": "100vh",
  "backgroundColor": "#1a1a1a",
  "gap": 16,
  "padding": 16,
  "children": [
    {
      "id": "left-column",
      "type": "content",
      "flex": 1,
      "backgroundColor": "#0066cc",
      "border": {
        "width": 1,
        "color": "#0052a3",
        "radius": 8
      },
      "content": {
        "type": "text",
        "text": "左列",
        "fontSize": 20,
        "fontColor": "#ffffff",
        "textAlign": "center"
      }
    },
    {
      "id": "right-column",
      "type": "content",
      "flex": 1,
      "backgroundColor": "#00cc66",
      "border": {
        "width": 1,
        "color": "#00a352",
        "radius": 8
      },
      "content": {
        "type": "text",
        "text": "右列",
        "fontSize": 20,
        "fontColor": "#ffffff",
        "textAlign": "center"
      }
    }
  ]
}
```

### 示例 2：复杂的嵌套布局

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
      "height": 80,
      "backgroundColor": "#2d2d2d",
      "padding": 16,
      "border": {
        "width": 1,
        "color": "#3d3d3d"
      },
      "content": {
        "type": "text",
        "text": "页面标题",
        "fontSize": 28,
        "fontColor": "#ffffff",
        "fontWeight": "bold"
      }
    },
    {
      "id": "main-content",
      "type": "container",
      "layout": "row",
      "flex": 1,
      "gap": 16,
      "padding": 16,
      "children": [
        {
          "id": "sidebar",
          "type": "content",
          "width": 250,
          "backgroundColor": "#2d2d2d",
          "border": {
            "width": 1,
            "color": "#3d3d3d",
            "radius": 8
          },
          "content": {
            "type": "text",
            "text": "侧边栏",
            "fontSize": 14,
            "fontColor": "#b0b0b0"
          }
        },
        {
          "id": "content-area",
          "type": "container",
          "layout": "column",
          "flex": 1,
          "gap": 16,
          "children": [
            {
              "id": "card1",
              "type": "content",
              "flex": 1,
              "backgroundColor": "#0066cc",
              "border": {
                "width": 1,
                "color": "#0052a3",
                "radius": 8
              },
              "content": {
                "type": "text",
                "text": "卡片 1",
                "fontSize": 18,
                "fontColor": "#ffffff",
                "textAlign": "center"
              }
            },
            {
              "id": "card2",
              "type": "content",
              "flex": 1,
              "backgroundColor": "#00cc66",
              "border": {
                "width": 1,
                "color": "#00a352",
                "radius": 8
              },
              "content": {
                "type": "text",
                "text": "卡片 2",
                "fontSize": 18,
                "fontColor": "#ffffff",
                "textAlign": "center"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "footer",
      "type": "content",
      "height": 60,
      "backgroundColor": "#2d2d2d",
      "border": {
        "width": 1,
        "color": "#3d3d3d"
      },
      "content": {
        "type": "text",
        "text": "© 2024 JSON 动态渲染框架",
        "fontSize": 12,
        "fontColor": "#b0b0b0",
        "textAlign": "center"
      }
    }
  ]
}
```

### 示例 3：带图片和视频的混合布局

```json
{
  "id": "root",
  "type": "container",
  "layout": "column",
  "width": "100%",
  "height": "100vh",
  "backgroundColor": "#1a1a1a",
  "gap": 16,
  "padding": 16,
  "children": [
    {
      "id": "banner",
      "type": "content",
      "height": 300,
      "backgroundColor": "#000000",
      "content": {
        "type": "image",
        "src": "https://example.com/banner.jpg",
        "alt": "页面横幅",
        "objectFit": "cover"
      }
    },
    {
      "id": "content-grid",
      "type": "container",
      "layout": "row",
      "flex": 1,
      "gap": 16,
      "children": [
        {
          "id": "video-section",
          "type": "content",
          "flex": 1,
          "backgroundColor": "#000000",
          "border": {
            "width": 1,
            "color": "#3d3d3d",
            "radius": 8
          },
          "content": {
            "type": "video",
            "src": "https://example.com/video.mp4",
            "poster": "https://example.com/poster.jpg",
            "autoplay": true,
            "loop": true,
            "muted": true,
            "controls": true
          }
        },
        {
          "id": "text-section",
          "type": "container",
          "layout": "column",
          "flex": 1,
          "gap": 12,
          "children": [
            {
              "id": "title",
              "type": "content",
              "height": 60,
              "backgroundColor": "#2d2d2d",
              "border": {
                "width": 1,
                "color": "#3d3d3d",
                "radius": 8
              },
              "content": {
                "type": "text",
                "text": "内容标题",
                "fontSize": 24,
                "fontColor": "#ffffff",
                "fontWeight": "bold",
                "textAlign": "center"
              }
            },
            {
              "id": "description",
              "type": "content",
              "flex": 1,
              "backgroundColor": "#2d2d2d",
              "padding": 16,
              "border": {
                "width": 1,
                "color": "#3d3d3d",
                "radius": 8
              },
              "content": {
                "type": "text",
                "text": "这是一个详细的描述文本。可以包含多行内容，支持自动换行。",
                "fontSize": 14,
                "fontColor": "#b0b0b0",
                "lineHeight": 1.6
              }
            }
          ]
        }
      ]
    }
  ]
}
```

---

## 验证规则

### 必需字段验证

| 元素类型 | 必需字段 |
|---------|---------|
| 根布局 | `id`, `type`, `layout`, `width`, `height`, `children` |
| 容器 | `id`, `type`, `layout`, `children` |
| 内容 | `id`, `type`, `content` |
| 文本内容 | `type`, `text` |
| 图片内容 | `type`, `src` |
| 视频内容 | `type`, `src` |

### 字段类型验证

- **字符串字段**：必须是有效的字符串
- **数字字段**：必须是非负数
- **颜色字段**：必须是有效的 CSS 颜色值
- **尺寸字段**：必须是有效的 CSS 尺寸值
- **数组字段**：必须是数组，不能为空

### ID 唯一性验证

- 所有元素的 `id` 在整个配置中必须唯一
- `id` 只能包含字母、数字、下划线和连字符

### 布局验证

- 容器必须至少有一个子元素
- 根布局必须指定 `width` 和 `height`
- `layout` 值只能是 `"row"` 或 `"column"`

---

## 错误处理

### 常见错误

#### 1. JSON 解析错误

```
错误：JSON 解析失败: Unexpected token
原因：JSON 格式不正确
解决：检查 JSON 语法，使用 JSON 验证工具
```

#### 2. 缺少必需字段

```
错误：缺少有效的 id 字段
原因：元素没有 id 或 id 为空
解决：为每个元素添加唯一的 id
```

#### 3. 无效的布局类型

```
错误：无效的布局类型 "grid"，必须是 container 或 content
原因：type 字段值不正确
解决：将 type 改为 "container" 或 "content"
```

#### 4. 重复的 ID

```
错误：ID "item1" 重复
原因：多个元素使用相同的 id
解决：为每个元素使用唯一的 id
```

#### 5. 无效的颜色值

```
错误：无效的 backgroundColor 值
原因：颜色值格式不正确
解决：使用有效的 CSS 颜色值，如 "#0066cc" 或 "rgb(0, 102, 204)"
```

#### 6. 无效的尺寸值

```
错误：无效的 width 值
原因：尺寸值格式不正确
解决：使用有效的尺寸值，如 "100px"、"50%" 或 "100vh"
```

### 调试技巧

1. **使用 JSON 验证工具**：在线 JSON 验证器可以帮助检查语法错误
2. **逐步构建**：从简单的配置开始，逐步添加复杂性
3. **查看错误信息**：框架会提供详细的错误信息，指出具体问题
4. **使用示例**：参考提供的示例配置
5. **验证每个字段**：确保所有字段值都符合规范

---

## 最佳实践

### 1. 结构设计

**✅ 推荐**：从大到小设计布局结构

```json
{
  "id": "root",
  "type": "container",
  "layout": "column",
  "children": [
    {
      "id": "header",
      "type": "content"
    },
    {
      "id": "main",
      "type": "container",
      "layout": "row",
      "children": [
        {
          "id": "sidebar",
          "type": "content"
        },
        {
          "id": "content",
          "type": "content"
        }
      ]
    }
  ]
}
```

**❌ 避免**：过度嵌套

```json
{
  "id": "root",
  "type": "container",
  "children": [
    {
      "id": "wrapper1",
      "type": "container",
      "children": [
        {
          "id": "wrapper2",
          "type": "container",
          "children": [
            {
              "id": "wrapper3",
              "type": "container",
              "children": [
                {
                  "id": "content",
                  "type": "content"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

### 2. ID 命名规范

**✅ 推荐**：使用有意义的、描述性的名称

```json
{
  "id": "main-header",
  "id": "sidebar-navigation",
  "id": "content-card-1",
  "id": "footer-copyright"
}
```

**❌ 避免**：过于简短或无意义的名称

```json
{
  "id": "a",
  "id": "div1",
  "id": "xxx",
  "id": "temp"
}
```

### 3. 响应式设计

**✅ 推荐**：使用 flex 和百分比实现响应式

```json
{
  "id": "grid",
  "type": "container",
  "layout": "row",
  "width": "100%",
  "gap": 16,
  "children": [
    {
      "id": "col1",
      "type": "content",
      "flex": 1
    },
    {
      "id": "col2",
      "type": "content",
      "flex": 1
    }
  ]
}
```

**❌ 避免**：硬编码固定尺寸

```json
{
  "id": "col1",
  "type": "content",
  "width": "500px",
  "height": "600px"
}
```

### 4. 颜色一致性

**✅ 推荐**：使用一致的配色方案

```json
{
  "backgroundColor": "#0066cc",
  "content": {
    "type": "text",
    "fontColor": "#ffffff"
  }
}
```

**❌ 避免**：随意使用不协调的颜色

```json
{
  "backgroundColor": "#ff00ff",
  "content": {
    "type": "text",
    "fontColor": "#00ff00"
  }
}
```

### 5. 间距和对齐

**✅ 推荐**：使用一致的间距系统

```json
{
  "padding": 16,
  "gap": 16,
  "alignItems": "center",
  "justifyContent": "space-between"
}
```

**❌ 避免**：随意的间距

```json
{
  "padding": 7,
  "gap": 13,
  "padding": 23
}
```

### 6. 文本样式

**✅ 推荐**：使用清晰的排版层级

```json
{
  "id": "title",
  "type": "content",
  "content": {
    "type": "text",
    "text": "标题",
    "fontSize": 28,
    "fontWeight": "bold"
  }
},
{
  "id": "subtitle",
  "type": "content",
  "content": {
    "type": "text",
    "text": "副标题",
    "fontSize": 18,
    "fontWeight": "normal"
  }
},
{
  "id": "body",
  "type": "content",
  "content": {
    "type": "text",
    "text": "正文内容",
    "fontSize": 14,
    "fontWeight": "normal"
  }
}
```

**❌ 避免**：混乱的排版

```json
{
  "fontSize": 16,
  "fontSize": 20,
  "fontSize": 12,
  "fontSize": 24
}
```

### 7. 性能优化

**✅ 推荐**：合理使用 flex 布局

```json
{
  "id": "container",
  "type": "container",
  "layout": "row",
  "children": [
    {
      "id": "item1",
      "type": "content",
      "flex": 1
    },
    {
      "id": "item2",
      "type": "content",
      "flex": 2
    }
  ]
}
```

**❌ 避免**：过多的嵌套容器

```json
{
  "id": "wrapper1",
  "type": "container",
  "children": [
    {
      "id": "wrapper2",
      "type": "container",
      "children": [
        {
          "id": "wrapper3",
          "type": "container",
          "children": [
            {
              "id": "content",
              "type": "content"
            }
          ]
        }
      ]
    }
  ]
}
```

---

## 集成指南

### 前端集成

```javascript
import { validateRootLayout, parseLayoutJSON } from '@/lib/layoutValidator';
import LayoutRenderer from '@/components/LayoutRenderer';

// 1. 获取 JSON 配置
const jsonString = `{...}`;

// 2. 解析 JSON
const { data, error } = parseLayoutJSON(jsonString);
if (error) {
  console.error('解析失败:', error);
  return;
}

// 3. 验证配置
const validation = validateRootLayout(data);
if (!validation.valid) {
  console.error('验证失败:', validation.errors);
  return;
}

// 4. 渲染界面
<LayoutRenderer layout={data} />
```

### 后端集成

```javascript
// 后端应该返回有效的 JSON 配置
app.get('/api/layout', (req, res) => {
  const layout = {
    id: 'root',
    type: 'container',
    layout: 'column',
    width: '100%',
    height: '100vh',
    children: [
      // ...
    ]
  };
  
  res.json(layout);
});
```

---

## 更新日志

### v1.0.0 (2024-01-06)

- ✅ 初始版本发布
- ✅ 支持容器和内容两种布局类型
- ✅ 支持文本、图片、视频三种内容类型
- ✅ 完整的 JSON 验证机制
- ✅ 响应式布局支持
- ✅ 丰富的样式自定义选项

---

## 技术支持

如有问题或建议，请参考：

- **项目文档**：查看 README.md
- **示例配置**：查看 client/public/examples.json
- **源代码**：查看 client/src/ 目录

