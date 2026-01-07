/**
 * 加载状态页面
 * 
 * 在 WebSocket 连接和 JSON 配置加载期间显示
 */

import React from 'react';

interface LoadingProps {
  isConnecting?: boolean;
  error?: string | null;
}

export default function Loading({ isConnecting = true, error = null }: LoadingProps) {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    fontFamily: 'Inter, sans-serif',
  };

  const contentStyle: React.CSSProperties = {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: 700,
    margin: 0,
    fontFamily: 'Roboto Mono, monospace',
    letterSpacing: '-0.5px',
  };

  const spinnerStyle: React.CSSProperties = {
    width: '48px',
    height: '48px',
    border: '3px solid rgba(255, 255, 255, 0.1)',
    borderTop: '3px solid #0066cc',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  };

  const statusStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#b0b0b0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const dotStyle: React.CSSProperties = {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#0066cc',
    animation: 'pulse 1.5s ease-in-out infinite',
  };

  const errorStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#ff3333',
    padding: '12px 16px',
    backgroundColor: 'rgba(255, 51, 51, 0.1)',
    borderRadius: '4px',
    maxWidth: '400px',
  };

  const retryButtonStyle: React.CSSProperties = {
    marginTop: '16px',
    padding: '10px 20px',
    backgroundColor: '#0066cc',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  };

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>

      <div style={contentStyle}>
        <h1 style={titleStyle}>JSON 动态渲染框架</h1>

        {error ? (
          <>
            <div style={errorStyle}>
              ⚠️ {error}
            </div>
            <button
              style={retryButtonStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#0052a3';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#0066cc';
              }}
              onClick={handleRetry}
            >
              重新连接
            </button>
          </>
        ) : (
          <>
            <div style={spinnerStyle} />
            <div style={statusStyle}>
              <div style={dotStyle} />
              {isConnecting ? '正在连接...' : '加载配置中...'}
            </div>
            <p style={{ fontSize: '12px', color: '#808080', margin: 0 }}>
              {isConnecting ? '连接到 WebSocket 服务器' : '等待服务器推送配置'}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
