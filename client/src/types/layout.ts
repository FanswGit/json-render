/**
 * JSON 动态渲染框架 - 类型定义
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 清晰的类型系统支持递归布局
 * - 灵活的内容配置支持多种媒体类型
 * - 强类型保证数据安全性
 */

/**
 * 布局方向
 */
export type LayoutDirection = 'row' | 'column';

/**
 * 对齐方式
 */
export type AlignmentType = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';

/**
 * 文本对齐
 */
export type TextAlign = 'left' | 'center' | 'right' | 'justify';

/**
 * 对象适配方式
 */
export type ObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down';

/**
 * 背景图片配置
 */
export interface BackgroundImage {
  url: string; // 图片 URL
  fit?: ObjectFit; // 图片适配方式，默认 'cover'
  position?: string; // 背景位置，默认 'center'，支持 CSS background-position 值
  attachment?: 'scroll' | 'fixed'; // 背景附着方式，默认 'scroll'
  repeat?: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat'; // 重复方式，默认 'no-repeat'
  opacity?: number; // 透明度 0-1，默认 1
}

/**
 * 内容类型
 */
export type ContentType = 'text' | 'image' | 'video';

/**
 * 布局类型
 */
export type LayoutType = 'container' | 'content';

/**
 * 文本内容配置
 */
export interface TextContent {
  type: 'text';
  text: string;
  fontSize?: number; // px, default: 14
  fontColor?: string; // CSS color, default: #ffffff
  fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  textAlign?: TextAlign;
  lineHeight?: number; // default: 1.5
  letterSpacing?: number; // px
}

/**
 * 图片内容配置
 */
export interface ImageContent {
  type: 'image';
  src: string; // 图片 URL
  alt?: string;
  objectFit?: ObjectFit;
  objectPosition?: string; // CSS object-position, default: 'center'
}

/**
 * 视频内容配置
 */
export interface VideoContent {
  type: 'video';
  src: string; // 视频 URL
  poster?: string; // 封面图片 URL
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  objectFit?: ObjectFit;
}

/**
 * 内容配置（联合类型）
 */
export type ContentConfig = TextContent | ImageContent | VideoContent;

/**
 * 布局配置 - 容器类型
 */
export interface ContainerLayout {
  id: string;
  type: 'container';
  layout: LayoutDirection;
  backgroundColor?: string; // CSS color, default: 'transparent'
  backgroundImage?: BackgroundImage; // 背景图片配置
  width?: string | number; // px or %, default: '100%'
  height?: string | number; // px or %, default: 'auto'
  padding?: number | string; // px or %, default: 0
  gap?: number | string; // px or %, default: 0
  alignItems?: AlignmentType; // default: 'flex-start'
  justifyContent?: AlignmentType; // default: 'flex-start'
  flex?: number | string; // flex grow, default: '0'
  minHeight?: string | number; // 最小高度
  minWidth?: string | number; // 最小宽度
  border?: {
    width?: number;
    color?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    radius?: number;
  };
  children: LayoutConfig[];
}

/**
 * 布局配置 - 内容类型
 */
export interface ContentLayout {
  id: string;
  type: 'content';
  content: ContentConfig;
  backgroundColor?: string;
  backgroundImage?: BackgroundImage; // 背景图片配置
  width?: string | number;
  height?: string | number;
  padding?: string | number;
  flex?: number | string;
  minHeight?: string | number;
  minWidth?: string | number;
  border?: {
    width?: number;
    color?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    radius?: number;
  };
}

/**
 * 布局配置（联合类型）
 */
export type LayoutConfig = ContainerLayout | ContentLayout;

/**
 * 根布局配置
 */
export interface RootLayout {
  id: string;
  type: 'container';
  layout: LayoutDirection;
  width: string | number; // 必须指定
  height: string | number; // 必须指定
  backgroundColor?: string;
  children: LayoutConfig[];
}

/**
 * 渲染上下文
 */
export interface RenderContext {
  parentWidth?: number;
  parentHeight?: number;
  pixelRatio?: number;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
