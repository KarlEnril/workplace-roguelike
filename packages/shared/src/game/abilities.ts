// 能力背包初始化（冻结 D18：能力初始由出身推导，赋予 2-4 个初始能力项）

import type { Ability, Background } from '../types/player';
import { createRng } from './rng';

const MAJOR_ABILITY: Record<string, string> = {
  计算机: '编程能力',
  软件工程: '软件开发',
  电子信息: '电子工程',
  机械工程: '机械设计',
  自动化: '自动化控制',
  经济管理: '经营管理',
  文学传媒: '内容创作',
  法学: '法律知识',
};

/** 从出身推导 2-4 个初始能力项 */
export function initialAbilities(background: Background, seed: string): Ability[] {
  const rng = createRng('abi:' + seed);
  const abilities: Ability[] = [];
  const add = (ability_id: string, name: string, source: string) => {
    if (abilities.length >= 4) return;
    abilities.push({
      ability_id,
      name,
      level: (1 + Math.floor(rng() * 2)) as 1 | 2 | 3 | 4 | 5,
      category: '通用',
      source,
      obtained_at: '第0轮',
      last_used_at: '',
    });
  };

  const majorAbility = MAJOR_ABILITY[background.major];
  if (majorAbility) add('major_' + background.major, majorAbility, '大学课程');
  add('edu_base', '专业基础', '学历教育');
  if (background.competition !== '无') add('competition', '竞赛经验', '比赛经历');
  if (background.research !== '无') add('research', '科研能力', '科研经历');
  if (background.internship === '有') add('internship', '实践经验', '实习经历');

  return abilities;
}

/** 提升某项能力等级（上限 V，即 5；冻结 D19：工作/自由环节提升） */
export function levelUpAbility(abilities: Ability[], abilityId: string): Ability[] {
  return abilities.map((a) =>
    a.ability_id === abilityId ? { ...a, level: Math.min(5, a.level + 1) as Ability['level'] } : a,
  );
}
