/**
 * 布局配置验证和工具函数
 * 
 * 设计理念：极简主义 + 深灰色调
 * - 严格的类型检查确保数据安全
 * - 清晰的错误消息帮助用户调试
 */

import { LayoutConfig, RootLayout, ValidationResult, ContentConfig } from '@/types/layout';

/**
 * 验证背景图片配置
 */
function validateBackgroundImage(bgImage: any, path: string): string[] {
  const errors: string[] = [];
  
  if (!bgImage) return errors;
  
  if (!bgImage.url || typeof bgImage.url !== 'string') {
    errors.push(`${path}: 背景图片必须提供有效的 url 字段`);
  }
  
  if (bgImage.fit && !['cover', 'contain', 'fill', 'scale-down'].includes(bgImage.fit)) {
    errors.push(`${path}: 无效的 fit 值，必须是 cover、contain、fill 或 scale-down`);
  }
  
  if (bgImage.attachment && !['scroll', 'fixed'].includes(bgImage.attachment)) {
    errors.push(`${path}: 无效的 attachment 值，必须是 scroll 或 fixed`);
  }
  
  if (bgImage.repeat && !['repeat', 'repeat-x', 'repeat-y', 'no-repeat'].includes(bgImage.repeat)) {
    errors.push(`${path}: 无效的 repeat 值`);
  }
  
  if (bgImage.opacity !== undefined) {
    if (typeof bgImage.opacity !== 'number' || bgImage.opacity < 0 || bgImage.opacity > 1) {
      errors.push(`${path}: opacity 必须是 0 到 1 之间的数字`);
    }
  }
  
  return errors;
}

/**
 * 验证颜色值是否有效
 */
function isValidColor(color: string): boolean {
  if (!color) return true; // 允许空值
  
  // 检查 hex 颜色
  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}|[A-Fa-f0-9]{8})$/.test(color)) {
    return true;
  }
  
  // 检查 rgb/rgba
  if (/^rgba?\(/.test(color)) {
    return true;
  }
  
  // 检查命名颜色
  const namedColors = [
    'transparent', 'white', 'black', 'red', 'green', 'blue', 'yellow', 'orange', 'purple',
    'pink', 'gray', 'grey', 'silver', 'gold', 'cyan', 'magenta', 'lime', 'navy', 'teal',
    'olive', 'maroon', 'aqua', 'fuchsia', 'currentColor', 'inherit'
  ];
  
  return namedColors.includes(color.toLowerCase());
}

/**
 * 验证尺寸值
 */
function isValidSize(size: string | number | undefined): boolean {
  if (size === undefined) return true;
  
  if (typeof size === 'number') {
    return size >= 0;
  }
  
  if (typeof size === 'string') {
    // 检查 px, %, vh, vw 等单位
    return /^(\d+(?:\.\d+)?)(px|%|vh|vw|em|rem|cm|mm|in|pt|pc)$/.test(size);
  }
  
  return false;
}

/**
 * 验证内容配置
 */
function validateContent(content: ContentConfig, path: string): string[] {
  const errors: string[] = [];
  
  if (!content || typeof content !== 'object') {
    errors.push(`${path}: 内容配置必须是对象`);
    return errors;
  }
  
  const { type } = content as any;
  
  if (!type) {
    errors.push(`${path}: 缺少 type 字段`);
    return errors;
  }
  
  if (!['text', 'image', 'video'].includes(type)) {
    errors.push(`${path}: 无效的内容类型 "${type}"，必须是 text、image 或 video`);
    return errors;
  }
  
  if (type === 'text') {
    const textContent = content as any;
    if (!textContent.text || typeof textContent.text !== 'string') {
      errors.push(`${path}: 文本内容必须提供 text 字段`);
    }
    if (textContent.fontSize && typeof textContent.fontSize !== 'number') {
      errors.push(`${path}: fontSize 必须是数字`);
    }
    if (textContent.fontColor && !isValidColor(textContent.fontColor)) {
      errors.push(`${path}: 无效的 fontColor 值`);
    }
  } else if (type === 'image') {
    const imageContent = content as any;
    if (!imageContent.src || typeof imageContent.src !== 'string') {
      errors.push(`${path}: 图片内容必须提供 src 字段`);
    }
  } else if (type === 'video') {
    const videoContent = content as any;
    if (!videoContent.src || typeof videoContent.src !== 'string') {
      errors.push(`${path}: 视频内容必须提供 src 字段`);
    }
  }
  
  return errors;
}

/**
 * 验证单个布局配置
 */
function validateLayout(layout: LayoutConfig, path: string): string[] {
  const errors: string[] = [];
  
  if (!layout || typeof layout !== 'object') {
    errors.push(`${path}: 布局配置必须是对象`);
    return errors;
  }
  
  const { id, type } = layout as any;
  
  if (!id || typeof id !== 'string') {
    errors.push(`${path}: 缺少有效的 id 字段`);
  }
  
  if (!type || !['container', 'content'].includes(type)) {
    errors.push(`${path}: 无效的布局类型 "${type}"，必须是 container 或 content`);
    return errors;
  }
  
  // 验证通用属性
  if ((layout as any).backgroundColor && !isValidColor((layout as any).backgroundColor)) {
    errors.push(`${path}: 无效的 backgroundColor 值`);
  }
  
  if ((layout as any).backgroundImage) {
    const bgErrors = validateBackgroundImage((layout as any).backgroundImage, `${path}.backgroundImage`);
    errors.push(...bgErrors);
  }
  
  if ((layout as any).width && !isValidSize((layout as any).width)) {
    errors.push(`${path}: 无效的 width 值`);
  }
  
  if ((layout as any).height && !isValidSize((layout as any).height)) {
    errors.push(`${path}: 无效的 height 值`);
  }
  
  if (type === 'container') {
    const container = layout as any;
    
    if (!container.layout || !['row', 'column'].includes(container.layout)) {
      errors.push(`${path}: 容器必须指定有效的 layout（row 或 column）`);
    }
    
    if (!Array.isArray(container.children)) {
      errors.push(`${path}: 容器必须有 children 数组`);
    } else if (container.children.length === 0) {
      errors.push(`${path}: 容器必须至少有一个子元素`);
    } else {
      container.children.forEach((child: LayoutConfig, index: number) => {
        const childErrors = validateLayout(child, `${path}.children[${index}]`);
        errors.push(...childErrors);
      });
    }
  } else if (type === 'content') {
    const content = (layout as any).content;
    if (!content) {
      errors.push(`${path}: 内容布局必须提供 content 字段`);
    } else {
      const contentErrors = validateContent(content, `${path}.content`);
      errors.push(...contentErrors);
    }
  }
  
  return errors;
}

/**
 * 验证根布局配置
 */
export function validateRootLayout(layout: RootLayout): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!layout) {
    return {
      valid: false,
      errors: ['根布局配置不能为空'],
      warnings: []
    };
  }
  
  // 验证根布局必须是容器
  if (layout.type !== 'container') {
    errors.push('根布局必须是 container 类型');
  }
  
  if (!layout.width) {
    errors.push('根布局必须指定 width');
  } else if (!isValidSize(layout.width)) {
    errors.push('根布局的 width 值无效');
  }
  
  if (!layout.height) {
    errors.push('根布局必须指定 height');
  } else if (!isValidSize(layout.height)) {
    errors.push('根布局的 height 值无效');
  }
  
  // 验证子布局
  const layoutErrors = validateLayout(layout, 'root');
  errors.push(...layoutErrors);
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * 尝试解析 JSON 字符串
 */
export function parseLayoutJSON(jsonString: string): { data: RootLayout | null; error: string | null } {
  try {
    const data = JSON.parse(jsonString) as RootLayout;
    return { data, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : '未知错误';
    return { data: null, error: `JSON 解析失败: ${message}` };
  }
}

/**
 * 生成默认的布局配置
 */
export function generateDefaultLayout(): RootLayout {
  return {
    id: 'root',
    type: 'container',
    layout: 'column',
    width: '100%',
    height: '100vh',
    backgroundColor: '#1a1a1a',
    children: [
      {
        id: 'header',
        type: 'content',
        backgroundColor: '#2d2d2d',
        height: 100,
        content: {
          type: 'text',
          text: '欢迎使用 JSON 动态渲染框架',
          fontSize: 24,
          fontColor: '#ffffff',
          fontWeight: 'bold',
          textAlign: 'center'
        }
      },
      {
        id: 'content',
        type: 'container',
        layout: 'row',
        flex: 1,
        gap: 16,
        padding: 16,
        children: [
          {
            id: 'left',
            type: 'content',
            flex: 1,
            backgroundColor: '#0066cc',
            content: {
              type: 'text',
              text: '左侧内容区域',
              fontSize: 18,
              fontColor: '#ffffff',
              textAlign: 'center'
            }
          },
          {
            id: 'right',
            type: 'content',
            flex: 1,
            backgroundColor: '#00cc66',
            content: {
              type: 'text',
              text: '右侧内容区域',
              fontSize: 18,
              fontColor: '#ffffff',
              textAlign: 'center'
            }
          }
        ]
      }
    ]
  };
}

/**
 * 生成唯一的 ID
 */
export function generateId(prefix: string = 'element'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 递归收集所有布局 ID
 */
export function collectLayoutIds(layout: LayoutConfig): string[] {
  const ids = [layout.id];
  
  if (layout.type === 'container') {
    const container = layout as any;
    if (Array.isArray(container.children)) {
      container.children.forEach((child: LayoutConfig) => {
        ids.push(...collectLayoutIds(child));
      });
    }
  }
  
  return ids;
}

/**
 * 检查 ID 是否重复
 */
export function checkDuplicateIds(layout: LayoutConfig): string[] {
  const ids = collectLayoutIds(layout);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  return Array.from(new Set(duplicates));
}
