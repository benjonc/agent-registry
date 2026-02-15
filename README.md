# Agent Registry

Agent 仓库 - 存储和管理各类 Agent 描述。

## 功能

- 创建、读取、更新、删除 Agent 定义
- Markdown 格式存储，便于版本控制
- CLI 工具管理
- 类型安全的 TypeScript 支持

## 快速开始

```bash
# 安装依赖
npm install

# 编译
npm run build

# 创建 Agent
npm run dev -- create -i my-agent -n "我的Agent" -t child -d "这是一个示例Agent"

# 列出所有 Agent
npm run dev -- list

# 查看 Agent
npm run dev -- show my-agent

# 搜索 Agent
npm run dev -- search code

# 删除 Agent
npm run dev -- delete my-agent
```

## Agent 定义格式

每个 Agent 是一个 Markdown 文件，包含 YAML frontmatter 和正文：

```markdown
---
id: agent-id
name: Agent名称
type: child
version: "1.0.0"
createdAt: 2026-02-15T08:30:00.000Z
updatedAt: 2026-02-15T08:30:00.000Z
---

# Agent名称

## 描述

Agent的详细描述...

## 人格

Agent的人格定义...

## 任务范围

Agent可以执行的任务类型...

## 工作流

1. 步骤一
2. 步骤二
3. 步骤三

## 规则

- 规则一
- 规则二

## 技能

- 技能一
- 技能二
```

## 示例 Agent

- `code-writer` - 代码编写助手
- `task-decomposer` - 任务拆解专家

## 类型定义

- `root` - 根Agent，负责任务拆解和协调
- `child` - 子Agent，执行具体任务
- `leaf` - 叶子Agent，执行最细粒度的任务