# 验证逻辑梳理文档

## 概述

项目的验证逻辑采用了**分层验证**的设计，从 JSON 解析到结构验证，再到业务规则验证，确保配置数据的完整性和正确性。

---

## 验证流程架构

```
用户输入 JSON
    ↓
1. JSON 解析验证 (parseLayoutJSON)
    ↓ 成功
2. 根布局验证 (validateRootLayout)
    ↓
3. 递归布局验证 (validateLayout)
    ↓
4. 内容验证 (validateContent)
    ↓
5. 工具函数验证 (颜色、尺寸、背景图等)
    ↓
返回 ValidationResult
```

---

## 核心验证函数

### 1. `parseLayoutJSON(jsonString: string)`

**位置**: `client/src/lib/layoutValidator.ts:253-261`

**职责**: 第一层验证 - JSON 语法验证

**验证内容**:
- ✅ JSON 字符串格式是否正确
- ✅ 能否解析为 JavaScript 对象

**返回格式**:
```typescript
{
  data: RootLayout | null;    // 解析成功的数据
  error: string | null;        // 解析失败的错误信息
}
```

**使用场景**:
- JSON 编辑器实时输入时
- 从文件/API 加载配置时

**示例**:
```typescript
const { data, error } = parseLayoutJSON(jsonString);
if (error) {
  console.error('JSON 解析失败:', error);
  return;
}
```

---

### 2. `validateRootLayout(layout: RootLayout)`

**位置**: `client/src/lib/layoutValidator.ts:210-248`

**职责**: 根布局级别的验证

**验证内容**:
- ✅ 根布局必须存在
- ✅ 根布局类型必须是 `container`
- ✅ 根布局必须指定 `width` 和 `height`
- ✅ `width` 和 `height` 值必须有效
- ✅ 调用 `validateLayout` 递归验证整个布局树

**返回格式**:
```typescript
{
  valid: boolean;        // 验证是否通过
  errors: string[];      // 错误列表（详细路径）
  warnings: string[];    // 警告列表（预留）
}
```

**错误示例**:
```typescript
{
  valid: false,
  errors: [
    '根布局必须是 container 类型',
    '根布局必须指定 width',
    'root.children[0]: 缺少有效的 id 字段'
  ],
  warnings: []
}
```

---

### 3. `validateLayout(layout: LayoutConfig, path: string)`

**位置**: `client/src/lib/layoutValidator.ts:140-205`

**职责**: 递归验证布局配置（容器和内容）

**验证内容**:

#### 通用验证（所有布局类型）:
- ✅ `id` 字段必须存在且为字符串
- ✅ `type` 必须是 `container` 或 `content`
- ✅ `backgroundColor` 颜色值有效
- ✅ `backgroundImage` 配置有效（如有）
- ✅ `width` 和 `height` 尺寸值有效

#### 容器类型 (`container`) 验证:
- ✅ `layout` 必须是 `row` 或 `column`
- ✅ `children` 必须是数组
- ✅ `children` 数组不能为空
- ✅ 递归验证每个子元素（调用自身）

#### 内容类型 (`content`) 验证:
- ✅ 必须提供 `content` 字段
- ✅ 调用 `validateContent` 验证内容配置

**路径追踪**:
```typescript
// 验证时记录路径，便于定位错误
validateLayout(layout, 'root')
  → validateLayout(child, 'root.children[0]')
    → validateLayout(grandchild, 'root.children[0].children[1]')
```

---

### 4. `validateContent(content: ContentConfig, path: string)`

**位置**: `client/src/lib/layoutValidator.ts:91-135`

**职责**: 验证内容配置（文本/图片/视频）

**验证内容**:

#### 基础验证:
- ✅ `content` 必须是对象
- ✅ `type` 字段必须存在
- ✅ `type` 必须是 `text`、`image` 或 `video`

#### 文本内容 (`text`) 验证:
- ✅ `text` 字段必须存在且为字符串
- ✅ `fontSize` 必须是数字（如提供）
- ✅ `fontColor` 颜色值有效（如提供）

#### 图片内容 (`image`) 验证:
- ✅ `src` 字段必须存在且为字符串

#### 视频内容 (`video`) 验证:
- ✅ `src` 字段必须存在且为字符串

---

## 工具验证函数

### 5. `isValidColor(color: string)`

**位置**: `client/src/lib/layoutValidator.ts:47-68`

**职责**: 验证 CSS 颜色值

**支持的格式**:
- ✅ 十六进制: `#ffffff`, `#fff`, `#ffffff80`
- ✅ RGB/RGBA: `rgb(255, 255, 255)`, `rgba(255, 255, 255, 0.5)`
- ✅ 命名颜色: `white`, `black`, `transparent` 等

**正则表达式**:
```typescript
// Hex 颜色
/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}|[A-Fa-f0-9]{8})$/

// RGB/RGBA
/^rgba?\(/
```

---

### 6. `isValidSize(size: string | number | undefined)`

**位置**: `client/src/lib/layoutValidator.ts:73-86`

**职责**: 验证尺寸值

**支持的格式**:
- ✅ 数字: `100` (自动转换为 `px`)
- ✅ 像素: `"100px"`
- ✅ 百分比: `"50%"`
- ✅ 视口单位: `"100vh"`, `"100vw"`
- ✅ 相对单位: `"2em"`, `"2rem"`
- ✅ 其他单位: `cm`, `mm`, `in`, `pt`, `pc`

**验证规则**:
- 数字必须 >= 0
- 字符串必须匹配有效的 CSS 尺寸格式

**正则表达式**:
```typescript
/^(\d+(?:\.\d+)?)(px|%|vh|vw|em|rem|cm|mm|in|pt|pc)$/
```

---

### 7. `validateBackgroundImage(bgImage: any, path: string)`

**位置**: `client/src/lib/layoutValidator.ts:14-42`

**职责**: 验证背景图片配置

**验证内容**:
- ✅ `url` 字段必须存在且为字符串
- ✅ `fit` 必须是 `cover`、`contain`、`fill` 或 `scale-down`
- ✅ `attachment` 必须是 `scroll` 或 `fixed`
- ✅ `repeat` 必须是 `repeat`、`repeat-x`、`repeat-y` 或 `no-repeat`
- ✅ `opacity` 必须是 0 到 1 之间的数字

---

## 验证使用场景

### 场景 1: JSON 编辑器实时验证

**位置**: `client/src/components/JSONEditor.tsx:38-75`

**流程**:
```
用户输入
  ↓
handleChange 触发
  ↓
parseLayoutJSON (JSON 解析)
  ↓
validateRootLayout (结构验证)
  ↓
显示验证结果（✓/✗）
  ↓
调用 onChange 回调
```

**特点**:
- ⚡ 实时验证，即时反馈
- 🎯 显示第一个错误信息
- ✅ 验证通过才传递数据给父组件

---

### 场景 2: WebSocket 消息验证

**位置**: `server/websocket.ts:79-91` 和 `150-161`

**流程**:

#### 客户端发送布局时:
```
客户端发送 layout 消息
  ↓
服务器接收消息
  ↓
validateRootLayout (验证)
  ↓
验证失败 → 发送 error 消息
验证成功 → 记录日志
```

#### 服务器广播布局时:
```
服务器调用 broadcastLayout
  ↓
validateRootLayout (验证)
  ↓
验证失败 → 拒绝广播，记录错误
验证成功 → 广播到所有客户端
```

**特点**:
- 🛡️ 防止无效数据传播
- 📝 详细的错误日志
- 🔒 服务端二次验证保证数据安全

---

### 场景 3: tRPC API 验证

**位置**: `server/layoutRouter.ts:15-24`

**流程**:
```
客户端调用 layout.validate
  ↓
tRPC 接收 input
  ↓
validateRootLayout (验证)
  ↓
返回验证结果
```

**特点**:
- 🔄 支持服务端验证 API
- 🎯 可用于第三方集成
- 📊 统一的验证接口

---

### 场景 4: 前端实时预览验证

**位置**: `client/src/pages/Editor.tsx:23-30`

**流程**:
```
JSONEditor onChange
  ↓
获取 validation 结果
  ↓
PreviewPanel 接收 layout (仅当 valid=true)
  ↓
渲染或显示错误
```

**特点**:
- 👁️ 只有有效配置才渲染
- ⚠️ 错误时显示友好提示
- 🔄 实时同步验证状态

---

## 验证错误路径示例

验证函数使用**路径字符串**追踪错误位置，格式如下：

```typescript
// 根布局错误
'根布局必须是 container 类型'

// 第一层子元素错误
'root.children[0]: 缺少有效的 id 字段'

// 嵌套错误
'root.children[0].children[1]: 无效的布局类型'

// 内容错误
'root.children[0].content: 文本内容必须提供 text 字段'

// 背景图片错误
'root.children[0].backgroundImage: 背景图片必须提供有效的 url 字段'
```

---

## 验证性能考虑

### 优化策略

1. **早期返回**: 一旦发现致命错误，立即返回，不继续验证
2. **递归深度**: 理论上支持无限嵌套，但建议控制在合理深度
3. **验证缓存**: 当前未实现，但可以在编辑器场景下添加防抖

### 性能建议

```typescript
// 编辑器实时验证可以使用防抖
const debouncedValidate = useMemo(
  () => debounce((text: string) => {
    const { data, error } = parseLayoutJSON(text);
    if (data) validateRootLayout(data);
  }, 300),
  []
);
```

---

## 扩展验证

### 当前未验证但可扩展的内容

1. **ID 唯一性**: 
   - 已有 `checkDuplicateIds` 函数
   - 可集成到 `validateRootLayout` 中

2. **循环引用检测**:
   - 理论上不应该出现，但可以添加检测

3. **资源可访问性**:
   - 图片/视频 URL 是否可访问（需要异步验证）

4. **性能警告**:
   - 嵌套层级过深
   - 子元素数量过多
   - 图片尺寸过大

---

## 验证结果数据结构

```typescript
interface ValidationResult {
  valid: boolean;           // 是否通过验证
  errors: string[];         // 错误列表（按优先级排序）
  warnings: string[];       // 警告列表（预留，未来可扩展）
}
```

### 错误优先级

1. **致命错误** (阻止渲染):
   - JSON 解析失败
   - 缺少必需字段
   - 类型错误

2. **结构错误** (阻止渲染):
   - 无效的布局类型
   - 无效的内容类型
   - 缺少子元素

3. **值错误** (可能阻止渲染):
   - 无效的颜色值
   - 无效的尺寸值
   - 无效的配置选项

---

## 总结

验证逻辑采用了**分层、递归、路径追踪**的设计模式：

1. ✅ **分层验证**: JSON 解析 → 结构验证 → 值验证
2. ✅ **递归验证**: 深度遍历布局树，验证每个节点
3. ✅ **路径追踪**: 精确定位错误位置
4. ✅ **多场景支持**: 编辑器、WebSocket、API 等
5. ✅ **类型安全**: TypeScript 类型系统 + 运行时验证

这套验证机制确保了配置数据的**完整性、正确性和安全性**。
