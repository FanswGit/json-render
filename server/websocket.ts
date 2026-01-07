import { WebSocket, WebSocketServer } from 'ws';
import { Server as HTTPServer } from 'http';
import { validateRootLayout } from '../client/src/lib/layoutValidator';
import { RootLayout } from '../client/src/types/layout';

export interface WebSocketMessage {
  type: 'layout' | 'error' | 'ping' | 'pong';
  data?: RootLayout;
  error?: string;
  timestamp?: number;
}

interface ClientConnection {
  ws: WebSocket;
  id: string;
  createdAt: Date;
}

/**
 * WebSocket 服务器管理器
 * 
 * 用于管理客户端连接和广播布局配置更新
 */
export class LayoutWebSocketServer {
  private wss: WebSocketServer;
  private clients: Map<string, ClientConnection> = new Map();
  private clientIdCounter = 0;

  constructor(server: HTTPServer) {
    this.wss = new WebSocketServer({ server, path: '/api/ws/layout' });
    this.setupConnectionHandler();
  }

  /**
   * 设置连接处理器
   */
  private setupConnectionHandler() {
    this.wss.on('connection', (ws: WebSocket) => {
      const clientId = `client-${++this.clientIdCounter}`;
      const connection: ClientConnection = {
        ws,
        id: clientId,
        createdAt: new Date(),
      };

      this.clients.set(clientId, connection);
      console.log(`[WebSocket] 客户端连接: ${clientId} (总连接数: ${this.clients.size})`);

      // 处理消息
      ws.on('message', (data: Buffer) => {
        this.handleMessage(clientId, data);
      });

      // 处理关闭
      ws.on('close', () => {
        this.clients.delete(clientId);
        console.log(`[WebSocket] 客户端断开: ${clientId} (总连接数: ${this.clients.size})`);
      });

      // 处理错误
      ws.on('error', (error: Error) => {
        console.error(`[WebSocket] 客户端错误 ${clientId}:`, error.message);
      });
    });
  }

  /**
   * 处理来自客户端的消息
   */
  private handleMessage(clientId: string, data: Buffer) {
    try {
      const message: WebSocketMessage = JSON.parse(data.toString());

      switch (message.type) {
        case 'ping':
          this.sendToClient(clientId, { type: 'pong' });
          break;

        case 'layout':
          // 客户端发送布局配置，可用于验证或存储
          if (message.data) {
            const validation = validateRootLayout(message.data);
            if (!validation.valid) {
              this.sendToClient(clientId, {
                type: 'error',
                error: `布局配置无效: ${validation.errors.join(', ')}`,
              });
            } else {
              console.log(`[WebSocket] 客户端 ${clientId} 发送了有效的布局配置`);
            }
          }
          break;

        default:
          console.warn(`[WebSocket] 未知的消息类型: ${message.type}`);
      }
    } catch (error) {
      console.error(`[WebSocket] 消息处理失败:`, error);
      this.sendToClient(clientId, {
        type: 'error',
        error: '消息处理失败',
      });
    }
  }

  /**
   * 向特定客户端发送消息
   */
  public sendToClient(clientId: string, message: WebSocketMessage) {
    const connection = this.clients.get(clientId);
    if (connection && connection.ws.readyState === WebSocket.OPEN) {
      connection.ws.send(JSON.stringify({
        ...message,
        timestamp: Date.now(),
      }));
    }
  }

  /**
   * 向所有客户端广播消息
   */
  public broadcast(message: WebSocketMessage) {
    const payload = JSON.stringify({
      ...message,
      timestamp: Date.now(),
    });

    this.clients.forEach((connection) => {
      if (connection.ws.readyState === WebSocket.OPEN) {
        connection.ws.send(payload);
      }
    });

    console.log(`[WebSocket] 广播消息到 ${this.clients.size} 个客户端`);
  }

  /**
   * 向特定客户端发送布局配置
   */
  public sendLayout(clientId: string, layout: RootLayout) {
    this.sendToClient(clientId, {
      type: 'layout',
      data: layout,
    });
  }

  /**
   * 向所有客户端广播布局配置
   */
  public broadcastLayout(layout: RootLayout) {
    const validation = validateRootLayout(layout);
    if (!validation.valid) {
      console.error('[WebSocket] 无法广播无效的布局配置:', validation.errors);
      return;
    }

    this.broadcast({
      type: 'layout',
      data: layout,
    });
  }

  /**
   * 获取连接的客户端数量
   */
  public getClientCount(): number {
    return this.clients.size;
  }

  /**
   * 获取所有客户端信息
   */
  public getClients() {
    return Array.from(this.clients.values()).map(conn => ({
      id: conn.id,
      createdAt: conn.createdAt,
    }));
  }

  /**
   * 关闭服务器
   */
  public close() {
    this.wss.close();
    console.log('[WebSocket] 服务器已关闭');
  }
}
