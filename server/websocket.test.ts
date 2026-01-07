import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createServer, Server as HTTPServer } from 'http';
import { WebSocket } from 'ws';
import { LayoutWebSocketServer } from './websocket';
import { RootLayout } from '../client/src/types/layout';

describe('LayoutWebSocketServer', () => {
  let httpServer: HTTPServer;
  let wss: LayoutWebSocketServer;
  let clientSocket: WebSocket;

  beforeEach(() => {
    httpServer = createServer();
    wss = new LayoutWebSocketServer(httpServer);
    httpServer.listen(0); // 使用随机端口
  });

  afterEach(() => {
    if (clientSocket?.readyState === WebSocket.OPEN) {
      clientSocket.close();
    }
    wss.close();
    httpServer.close();
  });

  describe('连接管理', () => {
    it('应该接受客户端连接', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        expect(wss.getClientCount()).toBe(1);
        done();
      });
    });

    it('应该跟踪多个客户端连接', (done) => {
      const port = (httpServer.address() as any).port;
      let connectedCount = 0;

      const createClient = () => {
        const socket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);
        socket.on('open', () => {
          connectedCount++;
          if (connectedCount === 3) {
            expect(wss.getClientCount()).toBe(3);
            done();
          }
        });
      };

      createClient();
      createClient();
      createClient();
    });

    it('应该在客户端断开时移除连接', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        expect(wss.getClientCount()).toBe(1);
        clientSocket.close();
      });

      clientSocket.on('close', () => {
        setTimeout(() => {
          expect(wss.getClientCount()).toBe(0);
          done();
        }, 100);
      });
    });
  });

  describe('消息处理', () => {
    it('应该响应 ping 消息', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        clientSocket.send(JSON.stringify({ type: 'ping' }));
      });

      clientSocket.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        expect(message.type).toBe('pong');
        done();
      });
    });

    it('应该验证布局配置', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      const invalidLayout = {
        type: 'invalid',
        // 缺少必需的字段
      };

      clientSocket.on('open', () => {
        clientSocket.send(JSON.stringify({
          type: 'layout',
          data: invalidLayout,
        }));
      });

      clientSocket.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'error') {
          expect(message.error).toBeDefined();
          done();
        }
      });
    });
  });

  describe('广播功能', () => {
    it('应该向所有客户端广播布局', (done) => {
      const port = (httpServer.address() as any).port;
      let receivedCount = 0;

      const layout: RootLayout = {
        id: 'root',
        type: 'container',
        layout: 'row',
        width: '100%',
        height: '100vh',
        children: [],
      };

      const createClient = () => {
        const socket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);
        socket.on('message', (data: Buffer) => {
          const message = JSON.parse(data.toString());
          if (message.type === 'layout') {
            receivedCount++;
            if (receivedCount === 2) {
              done();
            }
          }
        });
      };

      createClient();
      createClient();

      setTimeout(() => {
        wss.broadcastLayout(layout);
      }, 100);
    });

    it('应该向特定客户端发送布局', (done) => {
      const port = (httpServer.address() as any).port;
      let clientId: string | null = null;

      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      const layout: RootLayout = {
        id: 'root',
        type: 'container',
        layout: 'row',
        width: '100%',
        height: '100vh',
        children: [],
      };

      clientSocket.on('open', () => {
        const clients = wss.getClients();
        if (clients.length > 0) {
          clientId = clients[0].id;
          wss.sendLayout(clientId, layout);
        }
      });

      clientSocket.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'layout') {
          expect(message.data).toEqual(layout);
          done();
        }
      });
    });
  });

  describe('客户端信息', () => {
    it('应该返回正确的客户端数量', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        expect(wss.getClientCount()).toBe(1);
        done();
      });
    });

    it('应该返回客户端列表', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        const clients = wss.getClients();
        expect(clients.length).toBe(1);
        expect(clients[0]).toHaveProperty('id');
        expect(clients[0]).toHaveProperty('createdAt');
        done();
      });
    });
  });

  describe('错误处理', () => {
    it('应该处理无效的 JSON 消息', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        clientSocket.send('invalid json {]');
      });

      clientSocket.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        if (message.type === 'error') {
          expect(message.error).toBeDefined();
          done();
        }
      });
    });

    it('应该处理未知的消息类型', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        clientSocket.send(JSON.stringify({ type: 'unknown' }));
      });

      // 不应该收到响应，等待一段时间后完成
      setTimeout(() => {
        expect(wss.getClientCount()).toBe(1);
        done();
      }, 200);
    });
  });

  describe('消息时间戳', () => {
    it('应该为消息添加时间戳', (done) => {
      const port = (httpServer.address() as any).port;
      clientSocket = new WebSocket(`ws://localhost:${port}/api/ws/layout`);

      clientSocket.on('open', () => {
        clientSocket.send(JSON.stringify({ type: 'ping' }));
      });

      clientSocket.on('message', (data: Buffer) => {
        const message = JSON.parse(data.toString());
        expect(message.timestamp).toBeDefined();
        expect(typeof message.timestamp).toBe('number');
        expect(message.timestamp).toBeGreaterThan(0);
        done();
      });
    });
  });
});
