/**
 * 主页面 - JSON 动态渲染框架
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 左右分割布局：编辑器与预览并行
 * - 清晰的视觉层级
 * - 高效的用户交互
 * - WebSocket 实时同步支持
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import JSONEditor from '@/components/JSONEditor';
import PreviewPanel from '@/components/PreviewPanel';
import { RootLayout, ValidationResult } from '@/types/layout';
import { generateDefaultLayout, validateRootLayout } from '@/lib/layoutValidator';

export default function Home() {
  // WebSocket 连接状态
  const {
    layout: wsLayout,
    validation: wsValidation,
    isConnected,
    isConnecting,
    error: wsError,
  } = useWebSocket({
    autoConnect: false,
  });

  // 本地编辑状态
  const [layout, setLayout] = useState<RootLayout | null>(generateDefaultLayout());
  const [validation, setValidation] = useState<ValidationResult>({
    valid: true,
    errors: [],
    warnings: [],
  });
  const [isLoading, setIsLoading] = useState(false);

  // 当 WebSocket 接收到新布局时，更新本地状态
  useEffect(() => {
    if (wsLayout && wsValidation.valid) {
      setLayout(wsLayout);
      setValidation(wsValidation);
    }
  }, [wsLayout, wsValidation]);

  const handleJSONChange = useCallback(
    (newLayout: RootLayout | null, newValidation: ValidationResult) => {
      setLayout(newLayout);
      setValidation(newValidation);
      setIsLoading(false);
    },
    []
  );

  // 样式定义
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    backgroundColor: '#2d2d2d',
    borderBottom: '1px solid #3d3d3d',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '20px',
    fontWeight: 700,
    margin: 0,
    fontFamily: 'Roboto Mono, monospace',
    letterSpacing: '-0.5px',
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#b0b0b0',
    fontWeight: 400,
    marginLeft: '12px',
  };

  const titleGroupStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
  };

  const headerRightStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '12px',
  };

  const wsStatusStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    backgroundColor: isConnected ? 'rgba(0, 204, 102, 0.1)' : 'rgba(255, 153, 0, 0.1)',
    borderRadius: '4px',
    color: isConnected ? '#00cc66' : '#ff9900',
    fontSize: '11px',
  };

  const wsIndicatorStyle: React.CSSProperties = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: isConnected ? '#00cc66' : '#ff9900',
    animation: isConnecting ? 'pulse 1s infinite' : 'none',
  };

  const contentStyle: React.CSSProperties = {
    display: 'flex',
    flex: 1,
    gap: '16px',
    padding: '16px',
    overflow: 'hidden',
  };

  const panelStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  };

  const infoStyle: React.CSSProperties = {
    padding: '12px 16px',
    backgroundColor: '#2d2d2d',
    borderRadius: '4px',
    fontSize: '12px',
    color: '#b0b0b0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const statusIndicatorStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    backgroundColor: validation.valid ? 'rgba(0, 204, 102, 0.1)' : 'rgba(255, 51, 51, 0.1)',
    borderRadius: '4px',
    fontSize: '11px',
    color: validation.valid ? '#00cc66' : '#ff3333',
  };

  const dotStyle: React.CSSProperties = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: validation.valid ? '#00cc66' : '#ff3333',
  };

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* 头部 */}
      <header style={headerStyle}>
        <div style={titleGroupStyle}>
          <h1 style={titleStyle}>JSON 动态渲染框架</h1>
          <span style={subtitleStyle}>v1.0.0</span>
        </div>

        <div style={headerRightStyle}>
          {wsError && (
            <div style={{ color: '#ff3333', fontSize: '11px' }}>
              ⚠️ {wsError}
            </div>
          )}
          <div style={wsStatusStyle}>
            <div style={wsIndicatorStyle} />
            {isConnecting ? '连接中...' : isConnected ? '已连接' : '未连接'}
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <div style={contentStyle}>
        {/* 左侧：编辑器 */}
        <div style={{ ...panelStyle, flex: '0 0 45%' }}>
          <JSONEditor
            initialValue={layout || undefined}
            onChange={handleJSONChange}
          />
          <div style={{ ...infoStyle, marginTop: '12px' }}>
            <span>
              {validation.valid
                ? `✓ 配置有效 (${layout?.children?.length || 0} 个子元素)`
                : `✗ 配置错误 (${validation.errors.length} 个错误)`}
            </span>
            <div style={statusIndicatorStyle}>
              <div style={dotStyle} />
              {validation.valid ? '就绪' : '错误'}
            </div>
          </div>
        </div>

        {/* 右侧：预览 */}
        <div style={{ ...panelStyle, flex: '0 0 55%' }}>
          <PreviewPanel
            layout={validation.valid ? layout : null}
            isLoading={isLoading}
            error={validation.errors.length > 0 ? validation.errors[0] : null}
          />
          <div style={{ ...infoStyle, marginTop: '12px', fontSize: '11px' }}>
            <span>
              {layout
                ? `分辨率: ${typeof layout.width === 'string' ? layout.width : layout.width + 'px'} × ${typeof layout.height === 'string' ? layout.height : layout.height + 'px'}`
                : '等待配置...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
