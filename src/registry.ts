import { AgentDefinition } from './types';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as yaml from 'yaml';

/**
 * Agent 注册表
 * 管理 Agent 的增删改查
 */
export class Registry {
  private agentsDir: string;

  constructor(agentsDir: string = './agents') {
    this.agentsDir = agentsDir;
  }

  /**
   * 初始化存储目录
   */
  async initialize(): Promise<void> {
    await fs.mkdir(this.agentsDir, { recursive: true });
  }

  /**
   * 创建 Agent
   */
  async create(agent: Omit<AgentDefinition, 'createdAt' | 'updatedAt'>): Promise<AgentDefinition> {
    const now = new Date();
    const fullAgent: AgentDefinition = {
      ...agent,
      createdAt: now,
      updatedAt: now
    };

    const filePath = this.getFilePath(agent.id);
    const content = this.serialize(fullAgent);
    await fs.writeFile(filePath, content, 'utf-8');

    return fullAgent;
  }

  /**
   * 获取 Agent
   */
  async get(id: string): Promise<AgentDefinition | undefined> {
    try {
      const filePath = this.getFilePath(id);
      const content = await fs.readFile(filePath, 'utf-8');
      return this.parse(content);
    } catch {
      return undefined;
    }
  }

  /**
   * 更新 Agent
   */
  async update(id: string, updates: Partial<AgentDefinition>): Promise<AgentDefinition | undefined> {
    const agent = await this.get(id);
    if (!agent) return undefined;

    const updated: AgentDefinition = {
      ...agent,
      ...updates,
      updatedAt: new Date()
    };

    const filePath = this.getFilePath(id);
    const content = this.serialize(updated);
    await fs.writeFile(filePath, content, 'utf-8');

    return updated;
  }

  /**
   * 删除 Agent
   */
  async delete(id: string): Promise<boolean> {
    try {
      const filePath = this.getFilePath(id);
      await fs.unlink(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 列出所有 Agent
   */
  async list(): Promise<AgentDefinition[]> {
    try {
      const files = await fs.readdir(this.agentsDir);
      const agents: AgentDefinition[] = [];

      for (const file of files) {
        if (file.endsWith('.md')) {
          const id = file.replace('.md', '');
          const agent = await this.get(id);
          if (agent) agents.push(agent);
        }
      }

      return agents;
    } catch {
      return [];
    }
  }

  /**
   * 搜索 Agent
   */
  async search(query: string): Promise<AgentDefinition[]> {
    const agents = await this.list();
    const lowerQuery = query.toLowerCase();

    return agents.filter(agent =>
      agent.name.toLowerCase().includes(lowerQuery) ||
      agent.description.toLowerCase().includes(lowerQuery) ||
      agent.id.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 验证 Agent 格式
   */
  validate(agent: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!agent.id) errors.push('缺少 id');
    if (!agent.name) errors.push('缺少 name');
    if (!agent.type) errors.push('缺少 type');
    if (!agent.description) errors.push('缺少 description');
    if (!agent.version) errors.push('缺少 version');

    const validTypes = ['root', 'child', 'leaf'];
    if (agent.type && !validTypes.includes(agent.type)) {
      errors.push(`type 必须是 ${validTypes.join(', ')} 之一`);
    }

    return { valid: errors.length === 0, errors };
  }

  private getFilePath(id: string): string {
    return path.join(this.agentsDir, `${id}.md`);
  }

  /**
   * 序列化为 Markdown
   */
  private serialize(agent: AgentDefinition): string {
    const frontmatter = {
      id: agent.id,
      name: agent.name,
      type: agent.type,
      version: agent.version,
      createdAt: agent.createdAt.toISOString(),
      updatedAt: agent.updatedAt.toISOString(),
      ...(agent.metadata || {})
    };

    let content = `---\n${yaml.stringify(frontmatter)}---\n\n`;
    content += `# ${agent.name}\n\n`;
    content += `## 描述\n\n${agent.description}\n\n`;

    if (agent.persona) {
      content += `## 人格\n\n${agent.persona}\n\n`;
    }

    if (agent.taskScope) {
      content += `## 任务范围\n\n${agent.taskScope}\n\n`;
    }

    if (agent.workflow && agent.workflow.length > 0) {
      content += `## 工作流\n\n`;
      for (const step of agent.workflow) {
        content += `${step.step}. **${step.name}**: ${step.description}\n`;
        if (step.output) {
          content += `   - 输出: ${step.output}\n`;
        }
      }
      content += '\n';
    }

    if (agent.rules && agent.rules.length > 0) {
      content += `## 规则\n\n`;
      for (const rule of agent.rules) {
        content += `- ${rule}\n`;
      }
      content += '\n';
    }

    if (agent.skills && agent.skills.length > 0) {
      content += `## 技能\n\n`;
      for (const skill of agent.skills) {
        content += `- ${skill}\n`;
      }
      content += '\n';
    }

    if (agent.examples && agent.examples.length > 0) {
      content += `## 示例对话\n\n`;
      for (const example of agent.examples) {
        content += `**用户**: ${example.user}\n\n`;
        content += `**Agent**: ${example.agent}\n\n`;
        if (example.context) {
          content += `*上下文: ${example.context}*\n\n`;
        }
        content += '---\n\n';
      }
    }

    return content;
  }

  /**
   * 解析 Markdown
   */
  private parse(content: string): AgentDefinition {
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    
    if (!frontmatterMatch) {
      throw new Error('Invalid agent file format');
    }

    const frontmatter = yaml.parse(frontmatterMatch[1]);
    const body = frontmatterMatch[2];

    // 解析正文内容
    const descriptionMatch = body.match(/## 描述\n\n([\s\S]*?)(?=\n## |$)/);
    const personaMatch = body.match(/## 人格\n\n([\s\S]*?)(?=\n## |$)/);
    const taskScopeMatch = body.match(/## 任务范围\n\n([\s\S]*?)(?=\n## |$)/);

    return {
      id: frontmatter.id,
      name: frontmatter.name,
      type: frontmatter.type,
      description: descriptionMatch ? descriptionMatch[1].trim() : '',
      version: frontmatter.version,
      createdAt: new Date(frontmatter.createdAt),
      updatedAt: new Date(frontmatter.updatedAt),
      persona: personaMatch ? personaMatch[1].trim() : undefined,
      taskScope: taskScopeMatch ? taskScopeMatch[1].trim() : undefined,
      metadata: frontmatter
    };
  }
}