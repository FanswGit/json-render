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

  // 监听 WebSocket 错误
  useEffect(() => {
    if (wsError) {
      setDisplayError(wsError);
    }
  }, [wsError]);

  // 如果还在连接中或者还没有获取到布局，显示加载状态
  if (!isConnected || !layout || !validation.valid) {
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
