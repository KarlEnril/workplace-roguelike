// LLM 桩接口（里程碑2/3 返回预置 JSON，里程碑4替换为真实 API，经 HttpAdapter → server /llm/:role）
// 桩只提供"叙事文本"，不参与成功/失败裁决（成功/失败由规则引擎决定）

import type { Ability, Background } from '../types/player';
import type { RequiredAbility } from '../types/event';
import type { InterviewStyle, InterviewResult, InterviewerStyle } from '../game/interview';

export interface InterviewFeedbackInput {
  style: InterviewStyle;
  result: InterviewResult;
  /** 所选选项的标签集合，供生成针对性评语 */
  pickedTags: string[];
  /** 面试官风格（随企业档次变化），缺省为 steady */
  interviewerStyle?: InterviewerStyle;
  /** 企业档次，用于评委点评 */
  companyTier?: string;
}

export interface InterviewFeedback {
  summary: string;
  suggestions: string[];
}

export interface EmploymentJudgeInput {
  player: { background: Background; abilities: Ability[]; ump_effect: number };
  company: { tier: string };
  position: { required_abilities: RequiredAbility[] };
}

export interface EmploymentJudgeNarrative {
  reason: string;
  suggestions: string[];
}

export interface CivilInterviewInput {
  player: { background: Background; abilities: Ability[] };
  position: { name: string; requirements: string[] };
}

export interface CivilInterviewNarrative {
  score: number;
  reason: string;
}

export interface PolishEventInput {
  title: string;
  description: string;
}

export interface LlmStub {
  judgeEmployment(input: EmploymentJudgeInput): Promise<EmploymentJudgeNarrative>;
  civilInterview(input: CivilInterviewInput): Promise<CivilInterviewNarrative>;
  interviewFeedback(input: InterviewFeedbackInput): Promise<InterviewFeedback>;
  polishEvent(input: PolishEventInput): Promise<string>;
}

export class StubLlm implements LlmStub {
  async judgeEmployment(_input: EmploymentJudgeInput): Promise<EmploymentJudgeNarrative> {
    return {
      reason: '（桩）综合素质与岗位匹配，建议录用',
      suggestions: ['提升沟通能力', '补充项目经验'],
    };
  }

  async civilInterview(_input: CivilInterviewInput): Promise<CivilInterviewNarrative> {
    return {
      score: 82,
      reason: '（桩）表达清晰、专业对口',
    };
  }

  async interviewFeedback(input: InterviewFeedbackInput): Promise<InterviewFeedback> {
    const { score, passed, correct, total } = input.result;
    const styleName = input.style === 'corporate' ? '企业面试' : '结构化面试';
    const highlight = input.pickedTags.includes('honest') || input.pickedTags.includes('integrity')
      ? '回答体现了诚信与担当'
      : input.pickedTags.includes('helpful') || input.pickedTags.includes('teamwork')
        ? '回答体现了协作与服务意识'
        : '回答较为直接';

    // 面试官风格随企业档次变化（Q5-①）：压力面/稳健面/务实面
    const interviewerStyle = input.interviewerStyle ?? 'steady';
    const tone = {
      pressure: {
        voice: '面试官眉头微皱，语气咄咄逼人',
        pass: '勉强认可',
        fail: '显然不满意',
        tip: '这里竞争激烈，回答要更快抓住要害，经得起追问。',
      },
      pragmatic: {
        voice: '面试官语气随和，像在和同事聊天',
        pass: '很满意',
        fail: '表示遗憾',
        tip: '思路不错，落地时再具体一点会更好。',
      },
      steady: {
        voice: '面试官神情平静，按流程逐项记录',
        pass: '予以肯定',
        fail: '如实记录',
        tip: '回答可以更结构化：先结论，再论据，最后举例。',
      },
    }[interviewerStyle];

    const tierText = input.companyTier ? `${input.companyTier}·` : '';
    return {
      summary: `（桩）${tierText}${styleName}得分 ${score}，${correct}/${total} 题表现达标；${tone.voice}，对结果${passed ? tone.pass : tone.fail}——${highlight}。`,
      suggestions: passed
        ? [tone.tip, '补充具体案例与数据，让回答更有说服力']
        : ['先明确立场，再给出可执行的做法', tone.tip],
    };
  }

  async polishEvent(input: PolishEventInput): Promise<string> {
    return `（桩润色）${input.description}`;
  }
}

export const llmStub: LlmStub = new StubLlm();
