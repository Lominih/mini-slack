# Mini Slack

轻量级团队即时通讯平台 — 参考 Slack 设计，基于 Express + Socket.io + Prisma + SQLite。

## 技术栈

- **后端**：Express.js + Prisma ORM + SQLite
- **实时通讯**：Socket.io
- **认证**：JWT
- **安全**：Helmet + CORS + Compression + Rate Limiting

## 核心功能

### 工作空间
- 创建/加入工作空间
- 成员管理（owner / admin / member）
- 自动创建 #general 频道

### 频道管理
- 公开/私有频道
- 创建/删除频道
- 消息计数

### 消息系统
- 发送/编辑/删除消息
- 嵌套回复（Thread）
- 消息分页加载

### 实时通讯
- Socket.io 实时推送
- 用户加入/离开通知
- 输入状态提示

## API 路由

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/auth/register` | POST | 注册 |
| `/api/auth/login` | POST | 登录 |
| `/api/workspaces` | GET/POST | 工作空间列表/创建 |
| `/api/workspaces/:id` | GET | 获取工作空间详情 |
| `/api/workspaces/:id/join` | POST | 加入工作空间 |
| `/api/channels/workspace/:id` | GET | 获取频道列表 |
| `/api/channels` | POST | 创建频道 |
| `/api/messages/channel/:id` | GET | 获取消息列表 |
| `/api/messages` | POST | 发送消息 |
| `/api/messages/:id` | PUT/DELETE | 编辑/删除消息 |
| Socket.io | WS | 实时通讯 |

## 快速开始

```bash
git clone https://github.com/Lominih/mini-slack.git
cd mini-slack
npm install
cp .env.example .env
npx prisma generate && npx prisma db push
npm run dev
```

## 测试

```bash
npm test
```

## Docker 部署

```bash
docker build -t mini-slack .
docker run -p 3000:3000 mini-slack
```

## 许可证

MIT