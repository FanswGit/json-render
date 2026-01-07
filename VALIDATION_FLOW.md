# 验证流程可视化

## 快速流程图

```
┌─────────────────────────────────────────────────────────────┐
│                   验证入口点                                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────┐
        │  1. parseLayoutJSON               │
        │  (JSON 语法验证)                   │
        └───────────────────────────────────┘
                    ↓              ↓
              ✅ 成功          ❌ 失败
                    ↓              ↓
        ┌───────────────────┐  返回错误信息
        │  2. validateRootLayout │
        │  (根布局验证)      │
        └───────────────────┘
                    ↓
        ┌───────────────────────────────────┐
        │  根布局检查:                       │
        │  ✓ 必须存在                        │
        │  ✓ type = 'container'             │
        │  ✓ width 和 height 必须存在       │
        │  ✓ width 和 height 值有效        │
        └───────────────────────────────────┘
                    ↓
        ┌───────────────────────────────────┐
        │  3. validateLayout                │
        │  (递归验证布局树)                  │
        └───────────────────────────────────┘
                    ↓
        ┌───────────────────────────────────┐
        │  通用属性验证:                     │
        │  ✓ id 必须存在                    │
        │  ✓ type 必须是 container/content │
        │  ✓ backgroundColor 颜色有效      │
        │  ✓ backgroundImage 配置有效      │
        │  ✓ width/height 尺寸有效         │
        └───────────────────────────────────┘
            ↓                    ↓
    ┌──────────────┐      ┌──────────────┐
    │ Container    │      │ Content      │
    └──────────────┘      └──────────────┘
            ↓                    ↓
    ┌──────────────┐      ┌──────────────┐
    │ layout 验证  │      │ 4. validateContent │
    │ children 验证│      │ (内容验证)    │
    │ 递归验证子元素│      └──────────────┘
    └──────────────┘              ↓
            ↓              ┌──────────────┐
    ┌──────────────┐      │ 内容类型验证: │
    │ 继续递归     │      │ ✓ text       │
    │ 遍历 children│      │ ✓ image      │
    └──────────────┘      │ ✓ video      │
                          └──────────────┘
```

---

## 验证函数调用链

```typescript
validateRootLayout(rootLayout)
  │
  ├─→ 检查根布局基础属性
  │     ├─ type === 'container'
  │     ├─ width 存在且有效
  │     └─ height 存在且有效
  │
  └─→ validateLayout(rootLayout, 'root')
        │
        ├─→ 验证通用属性
        │     ├─ id 存在
        │     ├─ type 有效
        │     ├─ backgroundColor 颜色 (isValidColor)
        │     ├─ backgroundImage (validateBackgroundImage)
        │     └─ width/height 尺寸 (isValidSize)
        │
        ├─→ 如果是 container
        │     ├─ layout === 'row' | 'column'
        │     ├─ children 是数组且不为空
        │     └─ 递归: children.forEach(child => 
        │           validateLayout(child, `${path}.children[${index}]`)
        │
        └─→ 如果是 content
              └─ validateContent(content, `${path}.content`)
                    │
                    ├─→ 基础检查
                    │     ├─ content 是对象
                    │     ├─ type 存在
                    │     └─ type 是 'text' | 'image' | 'video'
                    │
                    ├─→ 如果是 text
                    │     ├─ text 字段存在
                    │     ├─ fontSize 是数字 (可选)
                    │     └─ fontColor 颜色有效 (可选)
                    │
                    ├─→ 如果是 image
                    │     └─ src 字段存在
                    │
                    └─→ 如果是 video
                          └─ src 字段存在
```

---

## 验证场景

### 场景 A: JSON 编辑器

```
用户输入 JSON 文本
    ↓
JSONEditor.handleChange
    ↓
parseLayoutJSON(jsonText)
    ├─→ ❌ JSON 语法错误 → 显示错误，返回
    └─→ ✅ 解析成功 → 继续
            ↓
validateRootLayout(parsedData)
    ├─→ ❌ 验证失败 → 显示错误，不更新预览
    └─→ ✅ 验证成功 → 更新预览面板
```

### 场景 B: WebSocket 接收

```
WebSocket 收到 layout 消息
    ↓
handleMessage
    ↓
validateRootLayout(message.data)
    ├─→ ❌ 验证失败 → 发送 error 消息给客户端
    └─→ ✅ 验证成功 → 记录日志
```

### 场景 C: WebSocket 广播

```
服务器调用 broadcastLayout(layout)
    ↓
validateRootLayout(layout)
    ├─→ ❌ 验证失败 → 拒绝广播，记录错误
    └─→ ✅ 验证成功 → 广播到所有客户端
```

### 场景 D: tRPC API

```
客户端调用 layout.validate.mutate(input)
    ↓
tRPC 处理程序
    ↓
validateRootLayout(input)
    ↓
返回 { valid, errors, warnings }
```

---

## 错误收集机制

验证过程中，错误会通过**路径字符串**精确记录位置：

```typescript
errors = []

// 根布局错误
errors.push('根布局必须是 container 类型')

// 第一层错误
errors.push('root.children[0]: 缺少有效的 id 字段')

// 嵌套错误
errors.push('root.children[0].children[1]: 无效的布局类型 "grid"')

// 内容错误
errors.push('root.children[0].content: 文本内容必须提供 text 字段')

// 背景图片错误
errors.push('root.children[0].backgroundImage: url 字段必须存在')
```

最终返回：
```typescript
{
  valid: errors.length === 0,
  errors: errors,        // 所有错误列表
  warnings: []           // 警告列表（预留）
}
```

---

## 工具函数依赖关系

```
validateRootLayout
    │
    ├─→ validateLayout
    │     │
    │     ├─→ isValidColor (验证颜色)
    │     │
    │     ├─→ isValidSize (验证尺寸)
    │     │
    │     ├─→ validateBackgroundImage (验证背景图)
    │     │     └─→ 独立的验证逻辑
    │     │
    │     └─→ validateContent (递归调用自身)
    │           │
    │           └─→ isValidColor (验证 fontColor)
    │
    └─→ isValidSize (验证根布局尺寸)
```

---

## 验证优先级

### 优先级 1: JSON 语法 (必须通过)
- 如果失败，无法继续验证

### 优先级 2: 根布局结构 (必须通过)
- type 必须是 container
- width 和 height 必须存在

### 优先级 3: 布局树结构 (必须通过)
- 每个节点必须有 id
- 每个节点必须有有效的 type
- 容器必须有 children
- 内容必须有 content

### 优先级 4: 值有效性 (影响渲染)
- 颜色值格式
- 尺寸值格式
- 枚举值范围

---

## 验证性能优化建议

### 当前实现
- ✅ 早期返回：发现致命错误立即停止
- ✅ 递归优化：只验证必要字段

### 可优化项
- ⚠️ 编辑器场景：添加防抖（300ms）
- ⚠️ 大配置：添加深度限制检查
- ⚠️ 缓存验证结果：相同配置不重复验证
