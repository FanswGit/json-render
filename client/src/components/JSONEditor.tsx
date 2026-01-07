/**
 * JSON 编辑器组件
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 清晰的代码编辑体验
 * - 实时验证和错误提示
 * - 支持格式化和美化
 */

import React, { useState, useCallback } from 'react';
import { RootLayout, ValidationResult } from '@/types/layout';
import { validateRootLayout, parseLayoutJSON } from '@/lib/layoutValidator';

interface JSONEditorProps {
  initialValue?: RootLayout;
  onChange: (layout: RootLayout | null, validation: ValidationResult) => void;
  onFormat?: () => void;
}

const JSONEditor: React.FC<JSONEditorProps> = ({
  initialValue,
  onChange,
  onFormat,
}) => {
  const [jsonText, setJsonText] = useState(() => {
    if (initialValue) {
      return JSON.stringify(initialValue, null, 2);
    }
    return '';
  });

  const [validation, setValidation] = useState<ValidationResult>({
    valid: true,
    errors: [],
    warnings: [],
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setJsonText(text);

    if (!text.trim()) {
      setValidation({ valid: false, errors: ['JSON 不能为空'], warnings: [] });
      onChange(null, { valid: false, errors: ['JSON 不能为空'], warnings: [] });
      return;
    }

    const { data, error } = parseLayoutJSON(text);

    if (error) {
      const result: ValidationResult = {
        valid: false,
        errors: [error],
        warnings: [],
      };
      setValidation(result);
      onChange(null, result);
      return;
    }

    if (!data) {
      const result: ValidationResult = {
        valid: false,
        errors: ['无效的 JSON'],
        warnings: [],
      };
      setValidation(result);
      onChange(null, result);
      return;
    }

    const validationResult = validateRootLayout(data);
    setValidation(validationResult);
    onChange(validationResult.valid ? data : null, validationResult);
  }, [onChange]);

  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(jsonText);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonText(formatted);
      onFormat?.();
    } catch (error) {
      // 格式化失败，保持原样
    }
  }, [jsonText, onFormat]);

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#2d2d2d',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid #3d3d3d',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: '#1a1a1a',
    borderBottom: '1px solid #3d3d3d',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    margin: 0,
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: 'flex',
    gap: '8px',
  };

  const buttonStyle: React.CSSProperties = {
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#ffffff',
    backgroundColor: '#0066cc',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
  };

  const textareaStyle: React.CSSProperties = {
    flex: 1,
    padding: '16px',
    backgroundColor: '#2d2d2d',
    color: '#ffffff',
    fontFamily: 'Fira Code, monospace',
    fontSize: '12px',
    lineHeight: '1.5',
    border: 'none',
    outline: 'none',
    resize: 'none',
  };

  const statusStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    backgroundColor: '#1a1a1a',
    borderTop: '1px solid #3d3d3d',
    fontSize: '12px',
    color: validation.valid ? '#00cc66' : '#ff3333',
  };

  const statusIndicatorStyle: React.CSSProperties = {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: validation.valid ? '#00cc66' : '#ff3333',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h3 style={titleStyle}>JSON 配置</h3>
        <div style={buttonGroupStyle}>
          <button
            style={buttonStyle}
            onClick={handleFormat}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.opacity = '1';
            }}
          >
            格式化
          </button>
        </div>
      </div>

      <textarea
        style={textareaStyle}
        value={jsonText}
        onChange={handleChange}
        spellCheck="false"
        placeholder="粘贴或编辑 JSON 配置..."
      />

      <div style={statusStyle}>
        <div style={statusIndicatorStyle} />
        <span>
          {validation.valid
            ? '✓ 配置有效'
            : validation.errors.length > 0
              ? `✗ ${validation.errors[0]}`
              : '检查中...'}
        </span>
      </div>
    </div>
  );
};

export default JSONEditor;
