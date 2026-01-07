/**
 * 编辑器页面
 * 
 * 用于调试和编辑 JSON 配置
 * 可通过 ?mode=editor 访问
 */

import React, { useState, useCallback } from 'react';
import JSONEditor from '@/components/JSONEditor';
import PreviewPanel from '@/components/PreviewPanel';
import { RootLayout, ValidationResult } from '@/types/layout';
import { generateDefaultLayout } from '@/lib/layoutValidator';

export default function Editor() {
  const [layout, setLayout] = useState<RootLayout | null>(generateDefaultLayout());
  const [validation, setValidation] = useState<ValidationResult>({
    valid: true,
    errors: [],
    warnings: [],
  });
  const [isLoading, setIsLoading] = useState(false);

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

  const backButtonStyle: React.CSSProperties = {
    padding: '8px 12px',
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    border: '1px solid #3d3d3d',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  const handleBackClick = () => {
    window.location.href = '/';
  };

  return (
    <div style={containerStyle}>
      {/* 头部 */}
      <header style={headerStyle}>
        <div style={titleGroupStyle}>
          <h1 style={titleStyle}>JSON 编辑器</h1>
          <span style={subtitleStyle}>v1.0.0</span>
        </div>

        <div style={headerRightStyle}>
          <button
            style={backButtonStyle}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#3d3d3d';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2d2d2d';
            }}
            onClick={handleBackClick}
          >
            ← 返回查看器
          </button>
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
