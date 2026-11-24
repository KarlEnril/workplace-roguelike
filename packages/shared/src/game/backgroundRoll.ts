// 出身 roll：按概率表生成，seed 可复现，保底规则（经历项不能全为"无"）

import type { Background, Education } from '../types/player';
import type { AppConfig } from '../types/config';
import { loadConfig } from '../config/loadConfig';
import { createRng, pickWeighted } from './rng';

export type CompetitionLevel = '国家级' | '省级' | '校级' | '无';
export type ResearchType = '论文' | '专利' | '项目' | '实验室' | '无';
export type InternshipType = '有' | '无';

const EDUCATIONS: Array<[Education, number]> = [
  ['专科', 0.3],
  ['本科', 0.4],
  ['硕士', 0.2],
  ['博士', 0.05],
  ['海归', 0.05],
];

const MAJORS = ['计算机', '软件工程', '电子信息', '机械工程', '自动化', '经济管理', '文学传媒', '法学'];

const SCHOOL_BY_EDUCATION: Record<Education, Array<[string, number]>> = {
  专科: [['专科', 0.6], ['职校', 0.4]],
  本科: [['顶尖', 0.02], ['985', 0.08], ['211', 0.1], ['一本', 0.2], ['二本', 0.3], ['三本', 0.2], ['职校', 0.1]],
  硕士: [['顶尖', 0.1], ['985', 0.3], ['211', 0.25], ['一本', 0.2], ['二本', 0.15]],
  博士: [['顶尖', 0.25], ['985', 0.4], ['211', 0.25], ['一本', 0.1]],
  海归: [['海外', 1.0]],
};

function findProbabilityRow(
  config: AppConfig,
  education: Education,
  major: string,
  schoolTier: string,
) {
  const rows = config.background_probability.rows;
  const candidates = [
    rows.find((r) => r.education === education && r.major === major && r.school_tier === schoolTier),
    rows.find((r) => r.education === education && r.major === major && r.school_tier === '*'),
    rows.find((r) => r.education === education && r.major === '*' && r.school_tier === schoolTier),
    rows.find((r) => r.education === education && r.major === '*' && r.school_tier === '*'),
  ];
  return (
    candidates.find(Boolean) ?? {
      education,
      major,
      school_tier: schoolTier,
      p_research: 0.05,
      p_competition: 0.1,
      p_internship: 0.3,
    }
  );
}

export function rollBackground(seed: string, config: AppConfig = loadConfig()): Background {
  const rng = createRng('bg:' + seed);

  const education = pickWeighted(rng, EDUCATIONS);
  const major = pickWeighted(
    rng,
    MAJORS.map((m) => [m, 1] as [string, number]),
  );
  const school_tier = pickWeighted(rng, SCHOOL_BY_EDUCATION[education]);

  const row = findProbabilityRow(config, education, major, school_tier);

  let competition: CompetitionLevel =
    rng() < row.p_competition ? pickWeighted(rng, [['国家级', 0.1], ['省级', 0.3], ['校级', 0.6]]) : '无';
  let research: ResearchType =
    rng() < row.p_research ? pickWeighted(rng, [['论文', 0.3], ['专利', 0.2], ['项目', 0.3], ['实验室', 0.2]]) : '无';
  let internship: InternshipType = rng() < row.p_internship ? '有' : '无';

  // 保底规则：经历项（比赛/科研/实习）不能全为"无"
  if (competition === '无' && research === '无' && internship === '无') {
    internship = '有';
  }

  const family_support = Math.round(40 + rng() * 50); // 40~90 中性数值

  return {
    major,
    education,
    school_tier,
    competition,
    research,
    internship,
    family_support,
    personality: {},
    talent: [],
  };
}
