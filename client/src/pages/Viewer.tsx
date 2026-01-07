/**
 * 渲染展示页面
 * 
 * 仅显示通过 WebSocket 接收到的 JSON 配置渲染结果
 * 不显示编辑器，专注于内容展示
 */

import React, { useEffect, useState } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import LayoutRenderer from '@/components/LayoutRenderer';
import Loading from './Loading';

export default function Viewer() {
  const {
    layout,
    validation,
    isConnected,
    isConnecting,
    error: wsError,
  } = useWebSocket({
    autoConnect: true,
  });

  const [displayError, setDisplayError] = useState<string | null>(null);
  const [timeoutReached, setTimeoutReached] = useState(false);

  // 监听 WebSocket 错误
  useEffect(() => {
    if (wsError) {
      setDisplayError(wsError);
    }
  }, [wsError]);

  // 设置超时：5秒内如果还没有收到布局数据，显示错误
  useEffect(() => {
    if (layout) {
      return; // 如果已经有布局数据，不需要超时
    }

    const timeout = setTimeout(() => {
      if (!layout) {
        setTimeoutReached(true);
        if (!wsError && isConnected) {
          // 已连接但未收到数据
          setDisplayError('等待超时：WebSocket 已连接但未收到布局数据。请检查 Java 服务是否发送了 layout 类型的消息，消息格式应为：{"type":"layout","data":{...}}');
        } else if (!wsError && !isConnected && !isConnecting) {
          // 连接失败
          setDisplayError('连接失败：无法连接到 WebSocket 服务器 ws://127.0.0.1:9011/ws/debug，请确保 Java 服务已启动');
        }
      }
    }, 5000); // 5秒超时

    return () => clearTimeout(timeout);
  }, [layout, wsError, isConnected, isConnecting]);

  // 如果还没有获取到布局，显示加载状态
  // 不强制要求 WebSocket 连接成功，允许显示错误信息
  if (!layout || !validation.valid) {
    // 如果有错误且不是连接中的状态，显示错误信息
    if ((displayError || wsError) && !isConnecting) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          backgroundColor: '#1a1a1a',
          color: '#ffffff',
          padding: '24px',
        }}>
          <div style={{
            backgroundColor: '#2d2d2d',
            padding: '24px',
            borderRadius: '8px',
            maxWidth: '500px',
          }}>
            <h2 style={{ color: '#ff3333', marginTop: 0 }}>连接错误</h2>
            <p style={{ color: '#b0b0b0', marginBottom: '16px' }}>{displayError}</p>
            <p style={{ color: '#888', fontSize: '12px' }}>
              WebSocket 地址: ws://127.0.0.1:9011/ws/debug
            </p>
            <p style={{ color: '#888', fontSize: '12px' }}>
              请确保 Java WebSocket 服务已启动并可以访问
            </p>
          </div>
        </div>
      );
    }
    
    return (
      <Loading
        isConnecting={isConnecting}
        error={displayError || (validation.errors.length > 0 ? validation.errors[0] : null)}
      />
    );
  }

  // 显示渲染结果
  return (
    <div style={{ width: '100%', height: '100vh', overflow: 'hidden' }}>
      <LayoutRenderer layout={layout} />
    </div>
  );
}
