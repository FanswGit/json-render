/**
 * 内容渲染器 - 支持文本、图片、视频
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 高效渲染各种内容类型
 * - 响应式适配
 * - 错误处理和加载状态
 */

import React, { useMemo, useState } from 'react';
import { ContentConfig, TextContent, ImageContent, VideoContent } from '@/types/layout';

interface ContentRendererProps {
  content: ContentConfig;
}

/**
 * 文本内容渲染器
 */
const TextRenderer: React.FC<{ content: TextContent }> = ({ content }) => {
  const textStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      fontSize: content.fontSize ? `${content.fontSize}px` : '14px',
      color: content.fontColor || '#ffffff',
      fontWeight: content.fontWeight || 'normal',
      textAlign: (content.textAlign || 'left') as React.CSSProperties['textAlign'],
      lineHeight: content.lineHeight || 1.5,
      letterSpacing: content.letterSpacing ? `${content.letterSpacing}px` : undefined,
      margin: 0,
      padding: 0,
      wordBreak: 'break-word',
      whiteSpace: 'pre-wrap',
    };
    
    // 移除 undefined 值
    Object.keys(style).forEach(key => {
      if (style[key as keyof React.CSSProperties] === undefined) {
        delete style[key as keyof React.CSSProperties];
      }
    });
    
    return style;
  }, [content]);

  return (
    <div style={textStyle} data-content-type="text">
      {content.text}
    </div>
  );
};

/**
 * 图片内容渲染器
 */
const ImageRenderer: React.FC<{ content: ImageContent }> = ({ content }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const imageStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      objectFit: (content.objectFit || 'cover') as React.CSSProperties['objectFit'],
      objectPosition: content.objectPosition || 'center',
    };
    return style;
  }, [content]);

  const containerStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#2d2d2d',
      position: 'relative',
      overflow: 'hidden',
    };
    return style;
  }, []);

  if (hasError) {
    return (
      <div style={containerStyle} data-content-type="image-error">
        <div style={{ color: '#b0b0b0', fontSize: '14px', textAlign: 'center' }}>
          <div>图片加载失败</div>
          <div style={{ fontSize: '12px', marginTop: '8px', color: '#808080' }}>
            {content.src}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle} data-content-type="image">
      {isLoading && (
        <div style={{ color: '#b0b0b0', fontSize: '14px' }}>
          加载中...
        </div>
      )}
      <img
        src={content.src}
        alt={content.alt || '图片'}
        style={{
          ...imageStyle,
          opacity: isLoading ? 0 : 1,
          transition: 'opacity 0.3s ease-in-out',
        }}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
    </div>
  );
};

/**
 * 视频内容渲染器
 */
const VideoRenderer: React.FC<{ content: VideoContent }> = ({ content }) => {
  const [hasError, setHasError] = useState(false);

  const videoStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      backgroundColor: '#000000',
    };
    return style;
  }, []);

  const containerStyle = useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#1a1a1a',
      position: 'relative',
      overflow: 'hidden',
    };
    return style;
  }, []);

  if (hasError) {
    return (
      <div style={containerStyle} data-content-type="video-error">
        <div style={{ color: '#b0b0b0', fontSize: '14px', textAlign: 'center' }}>
          <div>视频加载失败</div>
          <div style={{ fontSize: '12px', marginTop: '8px', color: '#808080' }}>
            {content.src}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle} data-content-type="video">
      <video
        style={videoStyle}
        poster={content.poster}
        autoPlay={content.autoplay !== false}
        loop={content.loop !== false}
        muted={content.muted !== false}
        controls={content.controls !== false}
        onError={() => setHasError(true)}
      >
        <source src={content.src} />
        您的浏览器不支持视频播放
      </video>
    </div>
  );
};

/**
 * 主内容渲染器
 */
const ContentRenderer: React.FC<ContentRendererProps> = ({ content }) => {
  if (!content) {
    return (
      <div style={{ color: '#b0b0b0', fontSize: '12px' }}>
        无内容
      </div>
    );
  }

  switch (content.type) {
    case 'text':
      return <TextRenderer content={content as TextContent} />;
    case 'image':
      return <ImageRenderer content={content as ImageContent} />;
    case 'video':
      return <VideoRenderer content={content as VideoContent} />;
    default:
      return (
        <div style={{ color: '#b0b0b0', fontSize: '12px' }}>
          未知的内容类型
        </div>
      );
  }
};

export default ContentRenderer;
