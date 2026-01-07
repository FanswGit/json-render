# 背景图片 API 文档

本文档详细说明如何在 JSON 动态渲染框架中使用背景图片功能。

---

## 目录

1. [概述](#概述)
2. [背景图片配置](#背景图片配置)
3. [属性详解](#属性详解)
4. [使用示例](#使用示例)
5. [最佳实践](#最佳实践)
6. [常见问题](#常见问题)

---

## 概述

背景图片功能允许您为任何布局元素（容器或内容）设置背景图片。支持丰富的样式控制，包括适配方式、位置、重复、透明度等。

### 支持的元素类型

- **容器布局**（Container）：可以设置背景图片
- **内容布局**（Content）：可以设置背景图片

### 浏览器兼容性

所有现代浏览器都支持背景图片功能（Chrome、Firefox、Safari、Edge）。

---

## 背景图片配置

### 类型定义

```typescript
interface BackgroundImage {
  url: string;                                    // 图片 URL（必需）
  fit?: 'cover' | 'contain' | 'fill' | 'scale-down'; // 适配方式
  position?: string;                              // 背景位置
  attachment?: 'scroll' | 'fixed';                // 附着方式
  repeat?: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat'; // 重复方式
  opacity?: number;                               // 透明度（0-1）
}
```

### 在布局中使用

```typescript
interface ContainerLayout {
  id: string;
  type: 'container';
  backgroundImage?: BackgroundImage;
  // ... 其他属性
}

interface ContentLayout {
  id: string;
  type: 'content';
  backgroundImage?: BackgroundImage;
  // ... 其他属性
}
```

---

## 属性详解

### 1. url（必需）

背景图片的 URL 地址。

| 属性 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `url` | string | ✅ | 图片的完整 URL |

#### 支持的图片格式

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)
- SVG (.svg)

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg"
  }
}
```

### 2. fit（可选）

控制背景图片如何适配容器。

| 值 | 说明 | 使用场景 |
|-----|------|---------|
| `"cover"` | 保持宽高比，填充容器（可能裁剪） | 默认值，适合大多数场景 |
| `"contain"` | 保持宽高比，完整显示（可能留白） | 需要完整显示整个图片 |
| `"fill"` | 填充容器（可能变形） | 需要填满容器，不在意变形 |
| `"scale-down"` | 取 contain 和原始大小中较小的 | 不超过原始尺寸 |

#### 视觉对比

```
原始图片: 1920x1080
容器: 400x300

cover:      [裁剪] → 400x300（完全填充）
contain:    [留白] → 400x225（保持比例）
fill:       [变形] → 400x300（填充容器）
scale-down: [缩小] → 400x225（保持比例）
```

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://bpic.588ku.com/photo_water_img/24/03/20/5fef267c979336ae9d86e01ee553f1f5.jpg",
    "fit": "cover"
  }
}
```

### 3. position（可选）

背景图片在容器中的位置。默认值：`"center"`

#### 支持的值

```
水平方向: left | center | right | <percentage> | <length>
垂直方向: top | center | bottom | <percentage> | <length>
```

#### 常用组合

| 值 | 说明 |
|-----|------|
| `"center"` | 居中 |
| `"top center"` | 顶部居中 |
| `"bottom center"` | 底部居中 |
| `"left center"` | 左侧居中 |
| `"right center"` | 右侧居中 |
| `"top left"` | 左上角 |
| `"top right"` | 右上角 |
| `"bottom left"` | 左下角 |
| `"bottom right"` | 右下角 |
| `"50% 50%"` | 自定义百分比位置 |

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "position": "top center"
  }
}
```

### 4. attachment（可选）

背景图片的附着方式。默认值：`"scroll"`

| 值 | 说明 | 效果 |
|-----|------|------|
| `"scroll"` | 随内容滚动 | 正常滚动行为 |
| `"fixed"` | 固定不动 | 视差效果 |

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "attachment": "fixed"
  }
}
```

### 5. repeat（可选）

背景图片的重复方式。默认值：`"no-repeat"`

| 值 | 说明 | 效果 |
|-----|------|------|
| `"no-repeat"` | 不重复 | 显示一次 |
| `"repeat"` | 水平和垂直重复 | 铺满整个容器 |
| `"repeat-x"` | 水平重复 | 横向铺满 |
| `"repeat-y"` | 垂直重复 | 纵向铺满 |

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://bpic.588ku.com/photo_water_img/24/03/20/5fef267c979336ae9d86e01ee553f1f5.jpg",
    "repeat": "repeat"
  }
}
```

### 6. opacity（可选）

背景图片的透明度。默认值：`1`

| 范围 | 说明 |
|------|------|
| `0` | 完全透明（不可见） |
| `0.5` | 半透明 |
| `1` | 完全不透明（默认） |

#### 示例

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "opacity": 0.5
  }
}
```

---

## 使用示例

### 示例 1：简单的背景图片

```json
{
  "id": "hero",
  "type": "content",
  "width": "100%",
  "height": 400,
  "backgroundImage": {
    "url": "https://example.com/hero.jpg",
    "fit": "cover",
    "position": "center"
  },
  "content": {
    "type": "text",
    "text": "欢迎来到我们的网站",
    "fontSize": 48,
    "fontColor": "#ffffff",
    "fontWeight": "bold"
  }
}
```

### 示例 2：带透明度的背景图片

```json
{
  "id": "card",
  "type": "content",
  "width": "100%",
  "height": 300,
  "backgroundColor": "#2d2d2d",
  "backgroundImage": {
    "url": "https://example.com/pattern.png",
    "opacity": 0.3,
    "repeat": "repeat"
  },
  "border": {
    "radius": 8
  },
  "content": {
    "type": "text",
    "text": "卡片内容",
    "fontSize": 20,
    "fontColor": "#ffffff"
  }
}
```

### 示例 3：全屏背景图片

```json
{
  "id": "root",
  "type": "container",
  "layout": "column",
  "width": "100%",
  "height": "100vh",
  "backgroundImage": {
    "url": "https://example.com/background.jpg",
    "fit": "cover",
    "position": "center",
    "attachment": "fixed"
  },
  "children": [
    {
      "id": "overlay",
      "type": "content",
      "width": "100%",
      "height": "100%",
      "backgroundColor": "rgba(0, 0, 0, 0.5)",
      "content": {
        "type": "text",
        "text": "全屏背景示例",
        "fontSize": 48,
        "fontColor": "#ffffff"
      }
    }
  ]
}
```

### 示例 4：多层背景图片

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
      "id": "header",
      "type": "content",
      "height": 300,
      "backgroundImage": {
        "url": "https://example.com/header.jpg",
        "fit": "cover"
      },
      "content": {
        "type": "text",
        "text": "页面标题",
        "fontSize": 36,
        "fontColor": "#ffffff"
      }
    },
    {
      "id": "content",
      "type": "container",
      "layout": "row",
      "flex": 1,
      "gap": 16,
      "children": [
        {
          "id": "left",
          "type": "content",
          "flex": 1,
          "backgroundImage": {
            "url": "https://example.com/left.jpg",
            "fit": "cover",
            "opacity": 0.5
          },
          "content": {
            "type": "text",
            "text": "左侧内容",
            "fontSize": 20,
            "fontColor": "#ffffff"
          }
        },
        {
          "id": "right",
          "type": "content",
          "flex": 1,
          "backgroundImage": {
            "url": "https://example.com/right.jpg",
            "fit": "cover",
            "opacity": 0.5
          },
          "content": {
            "type": "text",
            "text": "右侧内容",
            "fontSize": 20,
            "fontColor": "#ffffff"
          }
        }
      ]
    }
  ]
}
```

### 示例 5：背景图片与颜色叠加

```json
{
  "id": "banner",
  "type": "content",
  "width": "100%",
  "height": 400,
  "backgroundColor": "#0066cc",
  "backgroundImage": {
    "url": "https://example.com/banner.jpg",
    "fit": "cover",
    "opacity": 0.7
  },
  "content": {
    "type": "text",
    "text": "蓝色叠加效果",
    "fontSize": 36,
    "fontColor": "#ffffff",
    "textAlign": "center"
  }
}
```

---

## 最佳实践

### 1. 图片优化

**✅ 推荐**：使用优化过的图片

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg?w=1920&h=1080&q=80",
    "fit": "cover"
  }
}
```

**❌ 避免**：使用过大的原始图片

```json
{
  "backgroundImage": {
    "url": "https://example.com/original-4k-image.jpg"
  }
}
```

### 2. 文本可读性

**✅ 推荐**：在背景图片上添加半透明遮罩

```json
{
  "id": "hero",
  "type": "container",
  "layout": "column",
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "fit": "cover"
  },
  "children": [
    {
      "id": "overlay",
      "type": "content",
      "flex": 1,
      "backgroundColor": "rgba(0, 0, 0, 0.4)",
      "content": {
        "type": "text",
        "text": "清晰可读的文本",
        "fontColor": "#ffffff"
      }
    }
  ]
}
```

**❌ 避免**：直接在背景图片上放置深色文本

```json
{
  "backgroundImage": {
    "url": "https://example.com/light-image.jpg"
  },
  "content": {
    "type": "text",
    "text": "难以阅读",
    "fontColor": "#000000"
  }
}
```

### 3. 响应式设计

**✅ 推荐**：使用响应式尺寸

```json
{
  "width": "100%",
  "height": "50vh",
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "fit": "cover"
  }
}
```

**❌ 避免**：固定尺寸

```json
{
  "width": 1920,
  "height": 1080,
  "backgroundImage": {
    "url": "https://example.com/image.jpg"
  }
}
```

### 4. 性能考虑

**✅ 推荐**：使用 CDN 和图片优化服务

```json
{
  "backgroundImage": {
    "url": "https://cdn.example.com/image.jpg?w=1920&format=webp"
  }
}
```

**❌ 避免**：直接使用大文件

```json
{
  "backgroundImage": {
    "url": "https://example.com/unoptimized-image.jpg"
  }
}
```

### 5. 颜色搭配

**✅ 推荐**：背景图片和背景颜色搭配

```json
{
  "backgroundColor": "#1a1a1a",
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "opacity": 0.8
  }
}
```

**❌ 避免**：冲突的颜色

```json
{
  "backgroundColor": "#ff00ff",
  "backgroundImage": {
    "url": "https://example.com/bright-image.jpg"
  }
}
```

---

## 常见问题

### Q1: 背景图片不显示

**原因**：
- URL 不正确或无法访问
- 跨域限制（CORS）
- 图片格式不支持

**解决方案**：
1. 检查 URL 是否正确
2. 使用支持 CORS 的图片源
3. 检查浏览器控制台的错误信息

### Q2: 背景图片加载很慢

**原因**：
- 图片文件过大
- 网络连接慢
- 没有使用 CDN

**解决方案**：
1. 压缩图片文件
2. 使用图片优化服务（如 Cloudinary、Imgix）
3. 使用 CDN 加速
4. 使用 WebP 格式

### Q3: 背景图片看起来模糊

**原因**：
- 图片分辨率太低
- 使用了 `contain` 或 `scale-down` 导致缩小
- 浏览器缩放

**解决方案**：
1. 使用更高分辨率的图片
2. 使用 `cover` 适配方式
3. 检查容器尺寸

### Q4: 如何实现视差效果

使用 `attachment: "fixed"` 实现视差效果：

```json
{
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "attachment": "fixed",
    "fit": "cover"
  }
}
```

### Q5: 如何在背景图片上叠加渐变色

使用背景颜色和透明度组合：

```json
{
  "backgroundColor": "#0066cc",
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "opacity": 0.6
  }
}
```

### Q6: 支持多个背景图片吗

目前不支持在单个元素上设置多个背景图片。可以使用嵌套容器实现类似效果：

```json
{
  "id": "container",
  "type": "container",
  "backgroundImage": {
    "url": "https://example.com/image1.jpg"
  },
  "children": [
    {
      "id": "inner",
      "type": "content",
      "backgroundImage": {
        "url": "https://example.com/image2.jpg",
        "opacity": 0.5
      }
    }
  ]
}
```

### Q7: 如何处理不同屏幕尺寸的背景图片

使用响应式尺寸和 `cover` 适配方式：

```json
{
  "width": "100%",
  "height": "100vh",
  "backgroundImage": {
    "url": "https://example.com/image.jpg",
    "fit": "cover",
    "position": "center"
  }
}
```

---

## 验证规则

背景图片配置会进行以下验证：

1. **URL 必需**：`url` 字段必须提供且是有效的字符串
2. **fit 值验证**：必须是 `cover`、`contain`、`fill` 或 `scale-down`
3. **attachment 值验证**：必须是 `scroll` 或 `fixed`
4. **repeat 值验证**：必须是 `repeat`、`repeat-x`、`repeat-y` 或 `no-repeat`
5. **opacity 范围**：必须是 0 到 1 之间的数字

---

## 浏览器兼容性

| 浏览器 | 支持版本 |
|--------|---------|
| Chrome | 1+ |
| Firefox | 1+ |
| Safari | 1+ |
| Edge | 12+ |
| IE | 9+ |

---

## 性能建议

1. **图片大小**：保持在 500KB 以下
2. **分辨率**：根据容器大小选择合适的分辨率
3. **格式**：优先使用 WebP，其次 JPEG
4. **CDN**：使用 CDN 加速图片加载
5. **缓存**：启用浏览器缓存

---

## 更新日志

### v1.0.0 (2024-01-06)

- ✅ 添加背景图片功能
- ✅ 支持多种适配方式
- ✅ 支持透明度控制
- ✅ 支持视差效果

