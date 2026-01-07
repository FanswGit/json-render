# 认证逻辑梳理文档

## 概述

项目采用 **OAuth 2.0 授权码流程** + **JWT Session Token** 的认证方案，支持多种登录方式（Email、Google、GitHub、Apple、Microsoft 等），通过 Cookie 存储会话，后端使用 tRPC 进行类型安全的 API 调用。

---

## 认证架构

```
┌─────────────────────────────────────────────────────────────┐
│                     认证架构层次                              │
└─────────────────────────────────────────────────────────────┘

1. OAuth 服务层 (外部 OAuth 服务器)
   ├─ 授权端点: /app-auth
   └─ Token 交换端点: ExchangeToken

2. SDK 服务层 (server/_core/sdk.ts)
   ├─ OAuthService: OAuth 交互
   ├─ Session 管理: JWT 创建/验证
   └─ 用户认证: authenticateRequest

3. Context 层 (server/_core/context.ts)
   └─ 为每个 tRPC 请求创建上下文（包含 user）

4. 路由层 (server/routers.ts)
   └─ auth 路由: me, logout

5. 前端 Hook (client/src/_core/hooks/useAuth.ts)
   └─ useAuth: 获取用户信息、登出
```

---

## OAuth 登录流程

### 完整流程图

```
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│  用户     │         │  前端     │         │  后端     │         │ OAuth    │
│          │         │          │         │          │         │ 服务器    │
└────┬─────┘         └────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │                    │
     │ 1. 点击登录         │                    │                    │
     ├───────────────────>│                    │                    │
     │                    │                    │                    │
     │                    │ 2. 生成登录 URL    │                    │
     │                    │    getLoginUrl()   │                    │
     │                    │                    │                    │
     │                    │ 3. 跳转到 OAuth    │                    │
     │                    ├───────────────────────────────────────>│
     │                    │                    │                    │
     │                    │ 4. 用户授权        │                    │
     │                    │<───────────────────────────────────────┤
     │                    │                    │                    │
     │                    │ 5. 重定向到回调    │                    │
     │                    │    /api/oauth/     │                    │
     │                    │    callback?code=  │                    │
     │                    ├───────────────────>│                    │
     │                    │                    │                    │
     │                    │                    │ 6. 交换 Token      │
     │                    │                    │    exchangeCode    │
     │                    │                    │    ForToken        │
     │                    │                    ├───────────────────>│
     │                    │                    │<───────────────────┤
     │                    │                    │ accessToken        │
     │                    │                    │                    │
     │                    │                    │ 7. 获取用户信息    │
     │                    │                    │    getUserInfo     │
     │                    │                    ├───────────────────>│
     │                    │                    │<───────────────────┤
     │                    │                    │ userInfo           │
     │                    │                    │                    │
     │                    │                    │ 8. 保存/更新用户   │
     │                    │                    │    db.upsertUser   │
     │                    │                    │                    │
     │                    │                    │ 9. 创建 Session    │
     │                    │                    │    createSession   │
     │                    │                    │    Token (JWT)     │
     │                    │                    │                    │
     │                    │ 10. 设置 Cookie    │                    │
     │                    │     Set-Cookie     │                    │
     │                    │<───────────────────┤                    │
     │                    │                    │                    │
     │ 11. 重定向到首页    │                    │                    │
     │<───────────────────┤                    │                    │
     │                    │                    │                    │
```

---

## 核心组件详解

### 1. OAuth 回调处理

**位置**: `server/_core/oauth.ts`

**功能**: 处理 OAuth 服务器回调，完成用户登录

**流程**:
```typescript
1. 接收回调参数: code, state
2. 验证参数完整性
3. 交换授权码获取 Access Token
4. 使用 Access Token 获取用户信息
5. 保存/更新用户到数据库
6. 创建 JWT Session Token
7. 设置 Cookie
8. 重定向到首页
```

**关键代码**:
```typescript
app.get("/api/oauth/callback", async (req, res) => {
  // 1. 获取参数
  const code = getQueryParam(req, "code");
  const state = getQueryParam(req, "state");
  
  // 2. 交换 Token
  const tokenResponse = await sdk.exchangeCodeForToken(code, state);
  
  // 3. 获取用户信息
  const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
  
  // 4. 保存用户
  await db.upsertUser({
    openId: userInfo.openId,
    name: userInfo.name || null,
    email: userInfo.email ?? null,
    loginMethod: userInfo.loginMethod ?? null,
    lastSignedIn: new Date(),
  });
  
  // 5. 创建 Session Token
  const sessionToken = await sdk.createSessionToken(userInfo.openId, {
    name: userInfo.name || "",
    expiresInMs: ONE_YEAR_MS, // 1年
  });
  
  // 6. 设置 Cookie
  res.cookie(COOKIE_NAME, sessionToken, {
    ...cookieOptions,
    maxAge: ONE_YEAR_MS,
  });
  
  // 7. 重定向
  res.redirect(302, "/");
});
```

---

### 2. SDK 服务层

**位置**: `server/_core/sdk.ts`

#### 2.1 OAuthService

**功能**: 与 OAuth 服务器交互

**方法**:
- `getTokenByCode(code, state)`: 交换授权码获取 Access Token
- `getUserInfoByToken(token)`: 使用 Access Token 获取用户信息

#### 2.2 Session 管理

**JWT Token 结构**:
```typescript
{
  openId: string;    // 用户唯一标识
  appId: string;     // 应用 ID
  name: string;      // 用户名称
  exp: number;       // 过期时间（秒）
}
```

**关键方法**:

##### `createSessionToken(openId, options)`
- 创建 JWT Token
- 默认过期时间: 1年
- 使用 HS256 算法签名

##### `verifySession(cookieValue)`
- 验证 JWT Token
- 检查签名、过期时间
- 验证必需字段

##### `authenticateRequest(req)`
- **核心认证方法**
- 从请求 Cookie 中提取 Session Token
- 验证 Token 有效性
- 从数据库查询用户
- 如果用户不存在，自动从 OAuth 服务器同步
- 更新最后登录时间

**完整流程**:
```typescript
async authenticateRequest(req: Request): Promise<User> {
  // 1. 解析 Cookie
  const cookies = this.parseCookies(req.headers.cookie);
  const sessionCookie = cookies.get(COOKIE_NAME);
  
  // 2. 验证 Session Token
  const session = await this.verifySession(sessionCookie);
  if (!session) {
    throw ForbiddenError("Invalid session cookie");
  }
  
  // 3. 从数据库查询用户
  let user = await db.getUserByOpenId(session.openId);
  
  // 4. 如果用户不存在，从 OAuth 服务器同步
  if (!user) {
    const userInfo = await this.getUserInfoWithJwt(sessionCookie);
    await db.upsertUser({
      openId: userInfo.openId,
      name: userInfo.name || null,
      email: userInfo.email ?? null,
      loginMethod: userInfo.loginMethod ?? null,
      lastSignedIn: new Date(),
    });
    user = await db.getUserByOpenId(userInfo.openId);
  }
  
  // 5. 更新最后登录时间
  await db.upsertUser({
    openId: user.openId,
    lastSignedIn: new Date(),
  });
  
  return user;
}
```

---

### 3. tRPC Context 创建

**位置**: `server/_core/context.ts`

**功能**: 为每个 tRPC 请求创建上下文，包含用户信息

**流程**:
```typescript
export async function createContext(opts: CreateExpressContextOptions) {
  let user: User | null = null;
  
  try {
    // 尝试认证（可选，失败不抛出异常）
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // 认证失败，设置为 null（公开接口允许未认证）
    user = null;
  }
  
  return {
    req: opts.req,
    res: opts.res,
    user,  // 可能为 null
  };
}
```

**特点**:
- ✅ 认证是可选的（publicProcedure 允许未认证）
- ✅ 认证失败不会中断请求
- ✅ 每个请求都会尝试认证

---

### 4. tRPC 路由保护

**位置**: `server/_core/trpc.ts`

#### 4.1 publicProcedure

**特点**: 公开接口，不需要认证

**使用场景**:
- `auth.me`: 获取当前用户（未登录返回 null）
- `auth.logout`: 登出（无需认证）
- `layout.*`: 布局相关接口（公开）

#### 4.2 protectedProcedure

**功能**: 需要认证的接口

**实现**:
```typescript
const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;
  
  if (!ctx.user) {
    throw new TRPCError({ 
      code: "UNAUTHORIZED", 
      message: UNAUTHED_ERR_MSG 
    });
  }
  
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,  // 确保 user 不为 null
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);
```

#### 4.3 adminProcedure

**功能**: 需要管理员权限的接口

**实现**:
```typescript
export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;
    
    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ 
        code: "FORBIDDEN", 
        message: NOT_ADMIN_ERR_MSG 
      });
    }
    
    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
```

---

### 5. 前端认证 Hook

**位置**: `client/src/_core/hooks/useAuth.ts`

**功能**: React Hook，提供认证状态和操作

**返回**:
```typescript
{
  user: User | null;           // 当前用户信息
  loading: boolean;            // 是否加载中
  error: Error | null;         // 错误信息
  isAuthenticated: boolean;    // 是否已认证
  refresh: () => void;         // 刷新用户信息
  logout: () => Promise<void>; // 登出
}
```

**核心功能**:

##### 5.1 获取用户信息
```typescript
const meQuery = trpc.auth.me.useQuery(undefined, {
  retry: false,
  refetchOnWindowFocus: false,
});
```

##### 5.2 登出
```typescript
const logout = useCallback(async () => {
  try {
    await logoutMutation.mutateAsync();
  } catch (error) {
    // 忽略 UNAUTHORIZED 错误（可能已经登出）
  } finally {
    // 清理本地状态
    utils.auth.me.setData(undefined, null);
    await utils.auth.me.invalidate();
  }
}, [logoutMutation, utils]);
```

##### 5.3 自动重定向
```typescript
useEffect(() => {
  if (!redirectOnUnauthenticated) return;
  if (meQuery.isLoading) return;
  if (state.user) return;  // 已登录，不需要重定向
  
  // 未登录，重定向到登录页
  window.location.href = redirectPath;
}, [redirectOnUnauthenticated, state.user, ...]);
```

##### 5.4 本地存储同步
```typescript
localStorage.setItem(
  "manus-runtime-user-info",
  JSON.stringify(meQuery.data)
);
```

---

### 6. 登录 URL 生成

**位置**: `client/src/const.ts`

**功能**: 动态生成 OAuth 登录 URL

**参数**:
- `oauthPortalUrl`: OAuth 服务器地址（环境变量）
- `appId`: 应用 ID（环境变量）
- `redirectUri`: 回调地址（当前域名 + `/api/oauth/callback`）
- `state`: Base64 编码的 redirectUri（用于验证）

**实现**:
```typescript
export const getLoginUrl = () => {
  const oauthPortalUrl = import.meta.env.VITE_OAUTH_PORTAL_URL;
  const appId = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);  // Base64 编码
  
  const url = new URL(`${oauthPortalUrl}/app-auth`);
  url.searchParams.set("appId", appId);
  url.searchParams.set("redirectUri", redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("type", "signIn");
  
  return url.toString();
};
```

---

### 7. Cookie 配置

**位置**: `server/_core/cookies.ts`

**Cookie 选项**:
```typescript
{
  httpOnly: true,      // 防止 XSS 攻击
  path: "/",           // 全站有效
  sameSite: "none",    // 跨站请求允许
  secure: boolean,     // HTTPS 时启用（生产环境）
  maxAge: ONE_YEAR_MS  // 1年有效期
}
```

**安全特性**:
- ✅ `httpOnly`: JavaScript 无法访问，防止 XSS
- ✅ `secure`: HTTPS 传输，防止中间人攻击
- ✅ `sameSite`: 防止 CSRF 攻击

---

### 8. 数据库用户管理

**位置**: `server/db.ts`

**用户表结构** (drizzle/schema.ts):
```typescript
{
  id: number;              // 自增主键
  openId: string;          // OAuth 唯一标识（唯一）
  name: string | null;     // 用户名称
  email: string | null;    // 邮箱
  loginMethod: string | null; // 登录方式（email/google/github等）
  role: 'user' | 'admin';  // 角色
  createdAt: Date;         // 创建时间
  updatedAt: Date;         // 更新时间
  lastSignedIn: Date;      // 最后登录时间
}
```

**关键方法**:

##### `upsertUser(user)`
- 插入或更新用户
- 如果 openId 匹配 `ENV.ownerOpenId`，自动设置为 admin
- 自动更新 `lastSignedIn` 时间

##### `getUserByOpenId(openId)`
- 根据 openId 查询用户
- 返回单个用户或 undefined

---

## 认证流程场景

### 场景 1: 用户登录

```
1. 用户点击登录按钮
   ↓
2. 前端调用 getLoginUrl() 生成登录 URL
   ↓
3. 跳转到 OAuth 服务器
   ↓
4. 用户完成授权（选择登录方式）
   ↓
5. OAuth 服务器重定向到 /api/oauth/callback?code=xxx&state=xxx
   ↓
6. 后端处理回调:
   - 交换 Token
   - 获取用户信息
   - 保存/更新用户
   - 创建 Session Token
   - 设置 Cookie
   ↓
7. 重定向到首页
   ↓
8. 前端自动加载用户信息（useAuth）
```

### 场景 2: API 请求认证

```
1. 前端发送 tRPC 请求（自动携带 Cookie）
   ↓
2. 后端 createContext 执行:
   - 解析 Cookie
   - 验证 JWT Token
   - 查询用户信息
   ↓
3. 如果 protectedProcedure:
   - 检查 ctx.user
   - 如果为 null，抛出 UNAUTHORIZED
   ↓
4. 执行业务逻辑（ctx.user 已设置）
```

### 场景 3: 用户登出

```
1. 用户点击登出按钮
   ↓
2. 前端调用 logout()
   ↓
3. 发送 tRPC auth.logout 请求
   ↓
4. 后端清除 Cookie:
   res.clearCookie(COOKIE_NAME, { maxAge: -1 })
   ↓
5. 前端清理本地状态:
   - 清除 tRPC 缓存
   - 清除 localStorage
```

### 场景 4: 自动同步用户

```
1. 用户首次登录或数据库中没有用户记录
   ↓
2. authenticateRequest 检测到用户不存在
   ↓
3. 调用 getUserInfoWithJwt(sessionToken)
   - 使用 JWT Token 从 OAuth 服务器获取最新用户信息
   ↓
4. 自动保存用户到数据库
   ↓
5. 继续认证流程
```

---

## 安全机制

### 1. JWT Token 安全

- ✅ **签名验证**: 使用 HS256 算法 + 密钥签名
- ✅ **过期时间**: 默认 1年，可配置
- ✅ **字段验证**: 验证必需字段（openId, appId, name）

### 2. Cookie 安全

- ✅ **HttpOnly**: 防止 XSS 攻击
- ✅ **Secure**: HTTPS 传输
- ✅ **SameSite**: 防止 CSRF 攻击

### 3. OAuth 流程安全

- ✅ **State 验证**: 防止 CSRF 攻击
- ✅ **授权码一次性**: 授权码只能使用一次
- ✅ **Token 过期**: Access Token 有时效性

### 4. 权限控制

- ✅ **公开接口**: publicProcedure（无需认证）
- ✅ **受保护接口**: protectedProcedure（需要认证）
- ✅ **管理员接口**: adminProcedure（需要 admin 角色）

---

## 环境变量配置

### 后端环境变量

```bash
# OAuth 服务器地址
OAUTH_SERVER_URL=https://oauth.example.com

# 应用 ID
APP_ID=your-app-id

# Cookie 签名密钥
COOKIE_SECRET=your-secret-key

# 所有者 OpenID（自动设为 admin）
OWNER_OPEN_ID=your-open-id

# 数据库连接
DATABASE_URL=mysql://user:password@host:port/database
```

### 前端环境变量

```bash
# OAuth 门户地址
VITE_OAUTH_PORTAL_URL=https://oauth.example.com

# 应用 ID
VITE_APP_ID=your-app-id
```

---

## 错误处理

### 认证失败处理

**前端** (`client/src/main.tsx`):
```typescript
// 监听 tRPC 错误
queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    
    // 如果是 UNAUTHORIZED 错误，重定向到登录页
    if (error.message === UNAUTHED_ERR_MSG) {
      window.location.href = getLoginUrl();
    }
  }
});
```

**后端**:
- `ForbiddenError`: 无效的 Session Cookie
- `TRPCError(UNAUTHORIZED)`: 需要登录
- `TRPCError(FORBIDDEN)`: 权限不足（非管理员）

---

## 总结

### 认证特点

1. ✅ **OAuth 2.0**: 标准授权码流程
2. ✅ **JWT Session**: 基于 JWT 的会话管理
3. ✅ **多登录方式**: 支持 Email、Google、GitHub 等
4. ✅ **自动同步**: 自动从 OAuth 服务器同步用户信息
5. ✅ **类型安全**: tRPC 提供端到端类型安全
6. ✅ **权限控制**: 公开、受保护、管理员三级权限
7. ✅ **安全可靠**: HttpOnly Cookie、签名验证、CSRF 防护

### 关键流程

1. **登录**: OAuth 授权码 → Token 交换 → 用户信息 → JWT Session → Cookie
2. **认证**: Cookie → JWT 验证 → 用户查询 → Context
3. **授权**: Context.user → 权限检查 → 业务逻辑
4. **登出**: 清除 Cookie → 清理状态

---

## 扩展点

### 1. 添加新的登录方式

在 `sdk.ts` 的 `deriveLoginMethod` 方法中添加新的平台标识。

### 2. 添加权限级别

在 `schema.ts` 中扩展 `role` 枚举，在 `trpc.ts` 中添加对应的 middleware。

### 3. Token 刷新

可以添加 Refresh Token 机制，在 Token 即将过期时自动刷新。

### 4. 会话管理

可以添加会话列表功能，允许用户查看和管理所有活跃会话。
