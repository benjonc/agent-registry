/**
 * Agent 类型定义
 */

export type AgentType = 'root' | 'child' | 'leaf';

export interface AgentDefinition {
  /** 唯一标识 */
  id: string;
  /** 名称 */
  name: string;
  /** 类型 */
  type: AgentType;
  /** 描述 */
  description: string;
  /** 人格/角色定义 */
  persona?: string;
  /** 任务范围 */
  taskScope?: string;
  /** 工作流 */
  workflow?: WorkflowStep[];
  /** 规则/约束 */
  rules?: string[];
  /** 技能/工具 */
  skills?: string[];
  /** 示例对话 */
  examples?: ExampleConversation[];
  /** 版本 */
  version: string;
  /** 创建时间 */
  createdAt: Date;
  /** 更新时间 */
  updatedAt: Date;
  /** 元数据 */
  metadata?: Record<string, any>;
}

export interface WorkflowStep {
  step: number;
  name: string;
  description: string;
  output?: string;
}

export interface ExampleConversation {
  user: string;
  agent: string;
  context?: string;
}

export interface AgentRegistry {
  agents: Map<string, AgentDefinition>;
  
  create(agent: Omit<AgentDefinition, 'createdAt' | 'updatedAt'>): AgentDefinition;
  get(id: string): AgentDefinition | undefined;
  update(id: string, updates: Partial<AgentDefinition>): AgentDefinition | undefined;
  delete(id: string): boolean;
  list(): AgentDefinition[];
  search(query: string): AgentDefinition[];
  validate(agent: any): { valid: boolean; errors: string[] };
}