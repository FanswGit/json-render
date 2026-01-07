import { z } from 'zod';
import { publicProcedure, router } from './_core/trpc';
import { RootLayout } from '../client/src/types/layout';
import { validateRootLayout } from '../client/src/lib/layoutValidator';

/**
 * 布局管理路由
 * 
 * 提供布局的创建、验证和管理功能
 */
export const layoutRouter = router({
  /**
   * 验证布局配置
   */
  validate: publicProcedure
    .input(z.any())
    .mutation(({ input }) => {
      const validation = validateRootLayout(input as unknown as RootLayout);
      return {
        valid: validation.valid,
        errors: validation.errors,
        warnings: validation.warnings,
      };
    }),

  /**
   * 获取示例布局
   */
  getExample: publicProcedure
    .query(() => {
      const exampleLayout: RootLayout = {
        id: 'root',
        type: 'container',
        layout: 'row',
        width: '100%',
        height: '100vh',
        backgroundColor: '#1a1a1a',
        children: [
          {
            id: 'left',
            type: 'content',
            flex: 1,
            backgroundColor: '#0066cc',
            content: {
              type: 'text',
              text: '左侧内容区域',
              fontSize: 24,
              fontColor: '#ffffff',
              textAlign: 'center',
            },
          },
          {
            id: 'right',
            type: 'content',
            flex: 1,
            backgroundColor: '#00cc66',
            content: {
              type: 'text',
              text: '右侧内容区域',
              fontSize: 24,
              fontColor: '#ffffff',
              textAlign: 'center',
            },
          },
        ],
      };

      return exampleLayout;
    }),
});
