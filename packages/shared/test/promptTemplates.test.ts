import { describe, it, expect } from 'vitest';
import { fillTemplate, buildSystemMessage, LAYA_SYSTEM_PROMPT } from '../src/prompts/promptTemplates';

describe('Prompt 模板', () => {
  it('fillTemplate 变量注入', () => {
    expect(fillTemplate('你好 {{name}}', { name: '张三' })).toBe('你好 张三');
  });

  it('未知占位符保持不变', () => {
    expect(fillTemplate('{{a}} {{b}}', { a: '1' })).toBe('1 {{b}}');
  });

  it('buildSystemMessage 注入并保留指令锁定', () => {
    const msg = buildSystemMessage('laya', { visible_info: '{}', npc_profile: '{}', candidate_actions: '[]', meta: '{}' });
    expect(msg).toContain('反歧视硬规则');
    expect(msg).not.toContain('{{');
  });

  it('Laya 系统提示含指令优先级锁定标记', () => {
    expect(LAYA_SYSTEM_PROMPT.priority_locked).toBe(true);
  });
});
