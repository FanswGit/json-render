/**
 * 布局渲染器 - 核心组件
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 递归渲染布局树
 * - 支持灵活的样式配置
 * - 高性能的内容渲染
 */

import React, { useMemo } from 'react';
import { LayoutConfig, ContainerLayout, ContentLayout } from '@/types/layout';
import ContentRenderer from './ContentRenderer';

interface LayoutRendererProps {
  layout: LayoutConfig;
  parentWidth?: number;
  parentHeight?: number;
}

/**
 * 转换尺寸值为 CSS 值
 */
function normalizeDimension(value: string | number | undefined, defaultValue: string = 'auto'): string {
  if (value === undefined) return defaultValue;
  if (typeof value === 'number') return `${value}px`;
  return String(value);
}

/**
 * 转换间距值为 CSS 值
 */
function normalizeSpacing(value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number') return `${value}px`;
  return String(value);
}

/**
 * 转换边框样式
 */
function getBorderStyle(border: any): React.CSSProperties {
  if (!border) return {};
  
  return {
    borderWidth: border.width ? `${border.width}px` : undefined,
    borderColor: border.color || undefined,
    borderStyle: border.style || 'solid',
    borderRadius: border.radius ? `${border.radius}px` : undefined,
  };
}

/**
 * 转换背景图片样式
 */
function getBackgroundImageStyle(bgImage: any): React.CSSProperties {
  if (!bgImage || !bgImage.url) return {};
  
  const style: React.CSSProperties = {
    backgroundImage: `url('${bgImage.url}')`,
    backgroundPosition: bgImage.position || 'center',
    backgroundAttachment: bgImage.attachment || 'scroll',
    backgroundRepeat: bgImage.repeat || 'no-repeat',
  };
  
  // 处理 backgroundSize（对应 fit 属性）
  switch (bgImage.fit) {
    case 'cover':
      style.backgroundSize = 'cover';
      break;
    case 'contain':
      style.backgroundSize = 'contain';
      break;
    case 'fill':
      style.backgroundSize = '100% 100%';
      break;
    case 'scale-down':
      style.backgroundSize = 'auto';
      break;
    default:
      style.backgroundSize = 'cover';
  }
  
  // 处理透明度
  if (bgImage.opacity !== undefined) {
    style.opacity = bgImage.opacity;
  }
  
  return style;
}

/**
 * 容器布局渲染器
 */
const ContainerRenderer: React.FC<LayoutRendererProps & { layout: ContainerLayout }> = ({
  layout,
  parentWidth,
  parentHeight,
}) => {
  const containerStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      display: 'flex',
      flexDirection: layout.layout === 'row' ? 'row' : 'column',
      width: normalizeDimension(layout.width, '100%'),
      height: normalizeDimension(layout.height, 'auto'),
      backgroundColor: layout.backgroundColor || 'transparent',
      padding: normalizeSpacing(layout.padding),
      gap: normalizeSpacing(layout.gap),
      alignItems: layout.alignItems || 'flex-start',
      justifyContent: layout.justifyContent || 'flex-start',
      flex: typeof layout.flex === 'number' ? layout.flex : (layout.flex ? layout.flex : undefined),
      minHeight: normalizeSpacing(layout.minHeight),
      minWidth: normalizeSpacing(layout.minWidth),
      overflow: 'hidden',
      ...getBorderStyle(layout.border),
      ...getBackgroundImageStyle(layout.backgroundImage),
    };
    
    // 移除 undefined 值
    Object.keys(style).forEach(key => {
      if (style[key as keyof React.CSSProperties] === undefined) {
        delete style[key as keyof React.CSSProperties];
      }
    });
    
    return style;
  }, [layout]);

  return (
    <div
      key={layout.id}
      style={containerStyle}
      data-layout-id={layout.id}
      data-layout-type="container"
    >
      {layout.children.map(child => (
        <LayoutRenderer
          key={child.id}
          layout={child}
          parentWidth={parentWidth}
          parentHeight={parentHeight}
        />
      ))}
    </div>
  );
};

/**
 * 内容布局渲染器
 */
const ContentLayoutRenderer: React.FC<LayoutRendererProps & { layout: ContentLayout }> = ({
  layout,
  parentWidth,
  parentHeight,
}) => {
  const containerStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: normalizeDimension(layout.width, '100%'),
      height: normalizeDimension(layout.height, 'auto'),
      backgroundColor: layout.backgroundColor || 'transparent',
      padding: normalizeSpacing(layout.padding),
      flex: typeof layout.flex === 'number' ? layout.flex : (layout.flex ? layout.flex : undefined),
      minHeight: normalizeSpacing(layout.minHeight),
      minWidth: normalizeSpacing(layout.minWidth),
      overflow: 'hidden',
      ...getBorderStyle(layout.border),
      ...getBackgroundImageStyle(layout.backgroundImage),
    };
    
    // 移除 undefined 值
    Object.keys(style).forEach(key => {
      if (style[key as keyof React.CSSProperties] === undefined) {
        delete style[key as keyof React.CSSProperties];
      }
    });
    
    return style;
  }, [layout]);

  return (
    <div
      key={layout.id}
      style={containerStyle}
      data-layout-id={layout.id}
      data-layout-type="content"
    >
      <ContentRenderer content={layout.content} />
    </div>
  );
};

/**
 * 主渲染器组件
 */
const LayoutRenderer: React.FC<LayoutRendererProps> = ({
  layout,
  parentWidth,
  parentHeight,
}) => {
  if (layout.type === 'container') {
    return (
      <ContainerRenderer
        layout={layout as ContainerLayout}
        parentWidth={parentWidth}
        parentHeight={parentHeight}
      />
    );
  } else if (layout.type === 'content') {
    return (
      <ContentLayoutRenderer
        layout={layout as ContentLayout}
        parentWidth={parentWidth}
        parentHeight={parentHeight}
      />
    );
  }

  return null;
};

export default LayoutRenderer;
