# WebSocket 集成指南

本文档说明如何使用 WebSocket 功能实现后端推送 JSON 配置到前端，实现实时动态渲染。

---

## 目录

1. [概述](#概述)
2. [架构](#架构)
3. [前端集成](#前端集成)
4. [后端集成](#后端集成)
5. [使用示例](#使用示例)
6. [API 参考](#api-参考)
7. [常见问题](#常见问题)

---

## 概述

WebSocket 集成允许后端服务实时推送 JSON 布局配置到前端，前端自动接收并更新页面内容。这对于以下场景非常有用：

- **实时仪表板**：动态更新显示内容
- **广告牌系统**：远程更新显示内容
- **协作编辑**：多用户实时同步
- **内容管理系统**：后端推送新内容到前端

### 主要特性

- ✅ 自动重连机制（最多 5 次）
- ✅ 心跳保活（每 30 秒）
- ✅ 完整的错误处理
- ✅ 类型安全的消息格式
- ✅ 配置验证

---

## 架构

### 系统流程

```
后端服务器
    ↓
WebSocket 服务器 (ws://localhost:3000/api/ws/layout)
    ↓
前端客户端 (useWebSocket Hook)
    ↓
JSON 编辑器 & 预览面板
```

### 消息格式

所有 WebSocket 消息都遵循以下格式：

```typescript
interface WebSocketMessage {
  type: 'layout' | 'error' | 'ping' | 'pong';
  data?: RootLayout;        // 布局配置（仅 layout 类型）
  error?: string;            // 错误信息（仅 error 类型）
  timestamp?: number;        // 消息时间戳（自动添加）
}
```

---

## 前端集成

### 使用 useWebSocket Hook

在任何 React 组件中使用 `useWebSocket` Hook 来连接 WebSocket 服务器：

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';

function MyComponent() {
  const {
    layout,           // 接收到的布局配置
    validation,       // 验证结果
    isConnected,      // 连接状态
    isConnecting,     // 连接中状态
    error,            // 错误信息
    connect,          // 手动连接
    disconnect,       // 手动断开
    sendMessage,      // 发送消息
  } = useWebSocket({
    url: 'ws://localhost:3000/api/ws/layout',  // WebSocket 地址（可选，默认自动）
    autoConnect: true,                          // 自动连接（可选，默认 true）
    reconnectInterval: 3000,                    // 重连间隔（毫秒）
    maxReconnectAttempts: 5,                    // 最大重连次数
  });

  return (
    <div>
      <p>连接状态: {isConnected ? '已连接' : '未连接'}</p>
      {error && <p style={{ color: 'red' }}>错误: {error}</p>}
      {layout && <p>收到布局配置</p>}
    </div>
  );
}
```

### Hook 返回值

| 属性 | 类型 | 说明 |
|------|------|------|
| `layout` | `RootLayout \| null` | 接收到的布局配置 |
| `validation` | `ValidationResult` | 布局验证结果 |
| `isConnected` | `boolean` | 是否已连接 |
| `isConnecting` | `boolean` | 是否正在连接 |
| `error` | `string \| null` | 错误信息 |
| `connect` | `() => void` | 手动连接 |
| `disconnect` | `() => void` | 手动断开 |
| `sendMessage` | `(msg) => void` | 发送消息 |

### Hook 配置选项

| 选项 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `url` | `string` | 自动 | WebSocket 服务器地址 |
| `autoConnect` | `boolean` | `true` | 是否自动连接 |
| `reconnectInterval` | `number` | `3000` | 重连间隔（毫秒） |
| `maxReconnectAttempts` | `number` | `5` | 最大重连次数 |

---

## 后端集成

### 使用 LayoutWebSocketServer

在服务器启动时创建 WebSocket 服务器实例：

```typescript
import { LayoutWebSocketServer } from './server/websocket';
import { createServer } from 'http';

const server = createServer(app);
const layoutWss = new LayoutWebSocketServer(server);

server.listen(3000);
```

### 广播布局配置

向所有连接的客户端广播布局配置：

```typescript
import { RootLayout } from '@/types/layout';

const layout: RootLayout = {
  id: 'root',
  type: 'container',
  layout: 'row',
  width: '100%',
  height: '100vh',
  children: [
    // ... 子元素
  ],
};

// 广播给所有客户端
layoutWss.broadcastLayout(layout);
```

### 向特定客户端发送

```typescript
// 向特定客户端发送
layoutWss.sendLayout('client-id', layout);

// 发送自定义消息
layoutWss.sendToClient('client-id', {
  type: 'error',
  error: '配置无效',
});
```

### 获取连接信息

```typescript
// 获取连接的客户端数量
const count = layoutWss.getClientCount();
console.log(`当前连接数: ${count}`);

// 获取所有客户端信息
const clients = layoutWss.getClients();
clients.forEach(client => {
  console.log(`客户端 ${client.id} 连接于 ${client.createdAt}`);
});
```

### 关闭服务器

```typescript
layoutWss.close();
```

---

## 使用示例

### 示例 1：实时仪表板

后端每 5 秒更新一次仪表板内容：

```typescript
// 后端代码
setInterval(() => {
  const layout: RootLayout = {
    id: 'root',
    type: 'container',
    layout: 'column',
    width: '100%',
    height: '100vh',
    children: [
      {
        id: 'metric-1',
        type: 'content',
        flex: 1,
        backgroundColor: '#0066cc',
        content: {
          type: 'text',
          text: `当前时间: ${new Date().toLocaleTimeString()}`,
          fontSize: 24,
          fontColor: '#ffffff',
        },
      },
    ],
  };

  layoutWss.broadcastLayout(layout);
}, 5000);
```

前端自动接收并显示：

```typescript
// 前端代码
function Dashboard() {
  const { layout, isConnected } = useWebSocket();

  return (
    <div>
      {isConnected ? (
        <LayoutRenderer layout={layout} />
      ) : (
        <p>连接中...</p>
      )}
    </div>
  );
}
```

### 示例 2：广告牌系统

后端根据时间推送不同的广告内容：

```typescript
// 后端代码
function getAdLayout(hour: number): RootLayout {
  const ads = {
    morning: { text: '早上好！今天天气很好', color: '#FFD700' },
    afternoon: { text: '下午好！记得休息一下', color: '#FF6347' },
    evening: { text: '晚上好！准备下班了吗？', color: '#4169E1' },
  };

  const period = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  const ad = ads[period];

  return {
    id: 'root',
    type: 'content',
    width: '100%',
    height: '100vh',
    backgroundColor: ad.color,
    content: {
      type: 'text',
      text: ad.text,
      fontSize: 48,
      fontColor: '#ffffff',
      textAlign: 'center',
    },
  };
}

// 每小时更新一次
setInterval(() => {
  const hour = new Date().getHours();
  const layout = getAdLayout(hour);
  layoutWss.broadcastLayout(layout);
}, 3600000);
```

### 示例 3：协作编辑

多个用户编辑同一个布局配置，实时同步：

```typescript
// 后端代码 - 存储当前布局
let currentLayout: RootLayout = generateDefaultLayout();

// 当客户端发送布局更新时
layoutWss.on('message', (clientId, message) => {
  if (message.type === 'layout') {
    currentLayout = message.data;
    // 广播给所有其他客户端
    layoutWss.broadcastLayout(currentLayout);
  }
});

// 新客户端连接时，发送当前布局
layoutWss.on('connection', (clientId) => {
  layoutWss.sendLayout(clientId, currentLayout);
});
```

---

## API 参考

### LayoutWebSocketServer

#### 构造函数

```typescript
constructor(server: HTTPServer)
```

创建一个新的 WebSocket 服务器实例。

#### 方法

##### `broadcastLayout(layout: RootLayout): void`

向所有连接的客户端广播布局配置。

```typescript
layoutWss.broadcastLayout(layout);
```

##### `sendLayout(clientId: string, layout: RootLayout): void`

向特定客户端发送布局配置。

```typescript
layoutWss.sendLayout('client-1', layout);
```

##### `sendToClient(clientId: string, message: WebSocketMessage): void`

向特定客户端发送自定义消息。

```typescript
layoutWss.sendToClient('client-1', {
  type: 'error',
  error: '配置无效',
});
```

##### `broadcast(message: WebSocketMessage): void`

向所有客户端广播自定义消息。

```typescript
layoutWss.broadcast({
  type: 'ping',
});
```

##### `getClientCount(): number`

获取当前连接的客户端数量。

```typescript
const count = layoutWss.getClientCount();
```

##### `getClients(): Array<{id: string, createdAt: Date}>`

获取所有连接的客户端信息。

```typescript
const clients = layoutWss.getClients();
```

##### `close(): void`

关闭 WebSocket 服务器。

```typescript
layoutWss.close();
```

### useWebSocket Hook

#### 签名

```typescript
function useWebSocket(options?: UseWebSocketOptions): UseWebSocketReturn
```

#### 参数

```typescript
interface UseWebSocketOptions {
  url?: string;                      // WebSocket 地址
  autoConnect?: boolean;              // 自动连接
  reconnectInterval?: number;         // 重连间隔
  maxReconnectAttempts?: number;     // 最大重连次数
}
```

#### 返回值

```typescript
interface UseWebSocketReturn {
  layout: RootLayout | null;
  validation: ValidationResult;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
  sendMessage: (message: WebSocketMessage) => void;
}
```

---

## 常见问题

### Q1: 如何在不同的端口上运行 WebSocket 服务器？

WebSocket 服务器与主 HTTP 服务器运行在同一端口上。如果需要不同的端口，可以创建单独的 HTTP 服务器：

```typescript
import { createServer } from 'http';
import { LayoutWebSocketServer } from './server/websocket';

const wsServer = createServer();
const layoutWss = new LayoutWebSocketServer(wsServer);

wsServer.listen(8080);
```

### Q2: 如何处理连接断开？

Hook 会自动处理重连。如果需要手动处理，可以监听 `isConnected` 状态：

```typescript
useEffect(() => {
  if (!isConnected) {
    console.log('连接已断开');
    // 显示重连提示
  }
}, [isConnected]);
```

### Q3: 如何发送消息到服务器？

使用 `sendMessage` 方法：

```typescript
const { sendMessage } = useWebSocket();

sendMessage({
  type: 'layout',
  data: myLayout,
});
```

### Q4: 消息大小有限制吗？

WebSocket 消息大小通常受到服务器配置的限制。默认情况下，大多数服务器允许 64MB 的消息。对于非常大的布局配置，建议分割成多个消息。

### Q5: 如何在生产环境中使用 WebSocket？

1. 确保使用 `wss://`（安全 WebSocket）而不是 `ws://`
2. 配置 SSL/TLS 证书
3. 设置适当的重连参数
4. 实现心跳机制（已内置）
5. 添加日志和监控

### Q6: 如何调试 WebSocket 连接？

在浏览器开发者工具中：

1. 打开 Network 标签
2. 过滤 WS（WebSocket）
3. 查看连接状态和消息

或使用控制台日志：

```typescript
const { layout, isConnected, error } = useWebSocket();

useEffect(() => {
  console.log('[WebSocket] 连接状态:', isConnected);
  console.log('[WebSocket] 错误:', error);
  console.log('[WebSocket] 布局:', layout);
}, [isConnected, error, layout]);
```

---

## 性能建议

1. **消息频率**：避免过于频繁的消息发送（建议不超过 1 次/秒）
2. **消息大小**：保持消息大小在合理范围内（建议 < 1MB）
3. **客户端数量**：对于大量客户端（> 1000），考虑使用消息队列
4. **心跳间隔**：默认 30 秒，可根据需要调整
5. **重连策略**：默认 5 次重连，可根据应用需求调整

---

## 更新日志

### v1.0.0 (2024-01-06)

- ✅ 实现 WebSocket 服务器
- ✅ 实现 useWebSocket Hook
- ✅ 自动重连机制
- ✅ 心跳保活
- ✅ 完整的错误处理
- ✅ 类型安全

