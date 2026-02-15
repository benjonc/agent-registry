import { Command } from 'commander';
import { Registry } from './registry';

const program = new Command();
const registry = new Registry('./agents');

program
  .name('agent-registry')
  .description('Agent 仓库管理工具')
  .version('0.1.0');

// 创建 Agent
program
  .command('create')
  .description('创建新 Agent')
  .requiredOption('-i, --id <id>', 'Agent ID')
  .requiredOption('-n, --name <name>', 'Agent 名称')
  .requiredOption('-t, --type <type>', 'Agent 类型 (root/child/leaf)')
  .requiredOption('-d, --description <desc>', 'Agent 描述')
  .option('-v, --version <version>', '版本', '0.1.0')
  .action(async (options) => {
    await registry.initialize();
    
    const validation = registry.validate({
      id: options.id,
      name: options.name,
      type: options.type,
      description: options.description,
      version: options.version
    });

    if (!validation.valid) {
      console.error('验证失败:', validation.errors.join(', '));
      process.exit(1);
    }

    const agent = await registry.create({
      id: options.id,
      name: options.name,
      type: options.type,
      description: options.description,
      version: options.version
    });

    console.log(`✅ Agent 创建成功: ${agent.id}`);
    console.log(`📁 文件: agents/${agent.id}.md`);
  });

// 列出所有 Agent
program
  .command('list')
  .description('列出所有 Agent')
  .action(async () => {
    await registry.initialize();
    const agents = await registry.list();

    if (agents.length === 0) {
      console.log('暂无 Agent');
      return;
    }

    console.log(`\n找到 ${agents.length} 个 Agent:\n`);
    console.log('ID'.padEnd(20) + '名称'.padEnd(20) + '类型'.padEnd(10) + '版本');
    console.log('-'.repeat(60));
    
    for (const agent of agents) {
      console.log(
        agent.id.padEnd(20) +
        agent.name.padEnd(20) +
        agent.type.padEnd(10) +
        agent.version
      );
    }
    console.log();
  });

// 查看 Agent
program
  .command('show <id>')
  .description('查看 Agent 详情')
  .action(async (id) => {
    await registry.initialize();
    const agent = await registry.get(id);

    if (!agent) {
      console.error(`❌ Agent 不存在: ${id}`);
      process.exit(1);
    }

    console.log(`\n📋 Agent: ${agent.name}`);
    console.log('='.repeat(40));
    console.log(`ID: ${agent.id}`);
    console.log(`类型: ${agent.type}`);
    console.log(`版本: ${agent.version}`);
    console.log(`描述: ${agent.description}`);
    if (agent.persona) {
      console.log(`人格: ${agent.persona}`);
    }
    console.log(`创建时间: ${agent.createdAt.toLocaleString()}`);
    console.log(`更新时间: ${agent.updatedAt.toLocaleString()}`);
    console.log();
  });

// 搜索 Agent
program
  .command('search <query>')
  .description('搜索 Agent')
  .action(async (query) => {
    await registry.initialize();
    const agents = await registry.search(query);

    if (agents.length === 0) {
      console.log('未找到匹配的 Agent');
      return;
    }

    console.log(`\n找到 ${agents.length} 个匹配的 Agent:\n`);
    for (const agent of agents) {
      console.log(`- ${agent.name} (${agent.id}) [${agent.type}]`);
    }
    console.log();
  });

// 删除 Agent
program
  .command('delete <id>')
  .description('删除 Agent')
  .action(async (id) => {
    await registry.initialize();
    const success = await registry.delete(id);

    if (success) {
      console.log(`✅ Agent 已删除: ${id}`);
    } else {
      console.error(`❌ Agent 不存在: ${id}`);
      process.exit(1);
    }
  });

program.parse();