import { useEffect, useRef, useState, useCallback } from 'react';
import { RootLayout, ValidationResult } from '@/types/layout';
import { validateRootLayout } from '@/lib/layoutValidator';

export interface WebSocketMessage {
  type: 'layout' | 'error' | 'ping' | 'pong';
  data?: RootLayout;
  error?: string;
  timestamp?: number;
}

interface UseWebSocketOptions {
  url?: string;
  autoConnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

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

/**
 * WebSocket Hook - 用于连接后端服务并接收实时的 JSON 布局配置
 * 
 * 使用示例：
 * ```tsx
 * const { layout, validation, isConnected } = useWebSocket({
 *   url: 'ws://localhost:3000/api/ws/layout',
 *   autoConnect: true,
 * });
 * ```
 */
export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const {
    url = 'ws://127.0.0.1:9011/ws/debug',
    autoConnect = false,
    reconnectInterval = 3000,
    maxReconnectAttempts = 2, // 减少重连次数，更快显示错误
  } = options;

  const [layout, setLayout] = useState<RootLayout | null>(null);
  const [validation, setValidation] = useState<ValidationResult>({
    valid: true,
    errors: [],
    warnings: [],
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  /**
   * 处理接收到的消息
   */
  const handleMessage = useCallback((event: MessageEvent) => {
    if (!isMountedRef.current) return;

    try {
      const message: WebSocketMessage = JSON.parse(event.data);

      switch (message.type) {
        case 'layout':
          if (message.data) {
            const validation = validateRootLayout(message.data);
            setLayout(message.data);
            setValidation(validation);
            setError(null);
            reconnectCountRef.current = 0; // 重置重连计数
          }
          break;

        case 'error':
          setError(message.error || '未知错误');
          break;

        case 'pong':
          // 心跳响应，不需要特殊处理
          break;

        default:
          console.warn('[WebSocket] 未知的消息类型:', message.type);
      }
    } catch (err) {
      console.error('[WebSocket] 消息解析失败:', err);
      setError('消息解析失败');
    }
  }, []);

  /**
   * 处理连接打开
   */
  const handleOpen = useCallback(() => {
    if (!isMountedRef.current) return;

    console.log('[WebSocket] 已连接');
    setIsConnected(true);
    setIsConnecting(false);
    setError(null);
    reconnectCountRef.current = 0;

    // 启动心跳
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
    }
    pingIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000); // 每 30 秒发送一次心跳
  }, []);

  /**
   * 处理连接关闭
   */
  const handleClose = useCallback(() => {
    if (!isMountedRef.current) return;

    console.log('[WebSocket] 连接已关闭');
    setIsConnected(false);
    setIsConnecting(false);

    // 清除心跳
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
    }

    // 尝试重新连接
    if (reconnectCountRef.current < maxReconnectAttempts) {
      reconnectCountRef.current += 1;
      console.log(`[WebSocket] 将在 ${reconnectInterval}ms 后进行第 ${reconnectCountRef.current} 次重连...`);
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          connect();
        }
      }, reconnectInterval);
    } else {
      setError(`连接失败：已达到最大重连次数 (${maxReconnectAttempts} 次)。无法连接到 ws://127.0.0.1:9011/ws/debug，请确保 Java WebSocket 服务已启动`);
    }
  }, [reconnectInterval, maxReconnectAttempts]);

  /**
   * 处理连接错误
   */
  const handleError = useCallback((event: Event) => {
    if (!isMountedRef.current) return;

    const errorMsg = `WebSocket 连接失败: 无法连接到 ws://127.0.0.1:9011/ws/debug，请确保 Java 服务已启动并运行在 127.0.0.1:9011`;
    console.error('[WebSocket] 连接错误:', event);
    setError(errorMsg);
    setIsConnecting(false);
    setIsConnected(false);
  }, []);

  /**
   * 连接到 WebSocket 服务器
   */
  const connect = useCallback(() => {
    if (!isMountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN || isConnecting) {
      return;
    }

    try {
      setIsConnecting(true);
      console.log('[WebSocket] 正在连接到:', url);
      
      // 清理旧连接
      if (wsRef.current) {
        try {
          wsRef.current.removeEventListener('open', handleOpen);
          wsRef.current.removeEventListener('message', handleMessage);
          wsRef.current.removeEventListener('close', handleClose);
          wsRef.current.removeEventListener('error', handleError);
          if (wsRef.current.readyState !== WebSocket.CLOSED) {
            wsRef.current.close();
          }
        } catch (e) {
          console.warn('[WebSocket] 清理旧连接时出错:', e);
        }
      }
      
      wsRef.current = new WebSocket(url);
      wsRef.current.addEventListener('open', handleOpen);
      wsRef.current.addEventListener('message', handleMessage);
      wsRef.current.addEventListener('close', handleClose);
      wsRef.current.addEventListener('error', handleError);
    } catch (err) {
      console.error('[WebSocket] 连接失败:', err);
      setError(err instanceof Error ? err.message : '连接失败');
      setIsConnecting(false);
    }
  }, [url, isConnecting, handleOpen, handleMessage, handleClose, handleError]);

  /**
   * 断开连接
   */
  const disconnect = useCallback(() => {
    isMountedRef.current = false;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
    }
    if (wsRef.current) {
      try {
        wsRef.current.removeEventListener('open', handleOpen);
        wsRef.current.removeEventListener('message', handleMessage);
        wsRef.current.removeEventListener('close', handleClose);
        wsRef.current.removeEventListener('error', handleError);
        wsRef.current.close();
      } catch (e) {
        console.warn('[WebSocket] 断开连接时出错:', e);
      }
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    reconnectCountRef.current = 0;
  }, [handleOpen, handleMessage, handleClose, handleError]);

  /**
   * 发送消息到服务器
   */
  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('[WebSocket] 连接未建立，无法发送消息');
    }
  }, []);

  /**
   * 自动连接和清理
   */
  useEffect(() => {
    isMountedRef.current = true;

    if (autoConnect) {
      connect();
    }

    return () => {
      isMountedRef.current = false;
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return {
    layout,
    validation,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendMessage,
  };
}
