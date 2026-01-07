/**
 * 预览面板组件
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 实时展示渲染结果
 * - 支持全屏预览
 * - 清晰的布局展示
 */

import React, { useMemo } from 'react';
import { RootLayout } from '@/types/layout';
import LayoutRenderer from './LayoutRenderer';

interface PreviewPanelProps {
  layout: RootLayout | null;
  isLoading?: boolean;
  error?: string | null;
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({
  layout,
  isLoading = false,
  error,
}) => {
  const containerStyle = useMemo<React.CSSProperties>(() => {
    return {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #3d3d3d',
    };
  }, []);

  const headerStyle = useMemo<React.CSSProperties>(() => {
    return {
      padding: '12px 16px',
      backgroundColor: '#2d2d2d',
      borderBottom: '1px solid #3d3d3d',
      fontSize: '14px',
      fontWeight: 600,
      color: '#ffffff',
    };
  }, []);

  const contentStyle = useMemo<React.CSSProperties>(() => {
    return {
      flex: 1,
      overflow: 'auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#1a1a1a',
    };
  }, []);

  const renderAreaStyle = useMemo<React.CSSProperties>(() => {
    return {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    };
  }, []);

  const placeholderStyle = useMemo<React.CSSProperties>(() => {
    return {
      textAlign: 'center',
      color: '#b0b0b0',
      fontSize: '14px',
    };
  }, []);

  const errorStyle = useMemo<React.CSSProperties>(() => {
    return {
      padding: '16px',
      backgroundColor: '#3d1a1a',
      color: '#ff3333',
      fontSize: '12px',
      fontFamily: 'Fira Code, monospace',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      borderRadius: '4px',
      margin: '16px',
      maxWidth: '90%',
    };
  }, []);

  const loadingStyle = useMemo<React.CSSProperties>(() => {
    return {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      color: '#b0b0b0',
    };
  }, []);

  const spinnerStyle = useMemo<React.CSSProperties>(() => {
    return {
      width: '32px',
      height: '32px',
      border: '2px solid #3d3d3d',
      borderTop: '2px solid #0066cc',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    };
  }, []);

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div style={headerStyle}>预览</div>

      <div style={contentStyle}>
        {isLoading ? (
          <div style={loadingStyle}>
            <div style={spinnerStyle} />
            <span>渲染中...</span>
          </div>
        ) : error ? (
          <div style={errorStyle}>{error}</div>
        ) : layout ? (
          <div style={renderAreaStyle}>
            <LayoutRenderer layout={layout} />
          </div>
        ) : (
          <div style={placeholderStyle}>
            <div>请输入有效的 JSON 配置</div>
            <div style={{ fontSize: '12px', marginTop: '8px', color: '#808080' }}>
              编辑左侧的 JSON 开始
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;
