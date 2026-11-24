// 游戏流程状态机（完整状态转换定义，里程碑 5 增加结局 + 记者模式）

export type GamePhase =
  | 'menu'
  | 'create_character'
  | 'roll_background'
  | 'choose_route'
  | 'select_company_tier'
  | 'employment_interview'
  | 'judge_employment'
  | 'civil_select_position'
  | 'civil_written'
  | 'civil_interview'
  | 'civil_political_review'
  | 'enter_company'
  | 'event'
  | 'free_action'
  | 'milestone3_end'
  | 'ending'
  | 'reporter_observe'
  | 'news_report';

export type GameAction =
  | 'START'
  | 'SUBMIT_CHARACTER'
  | 'CONFIRM_BACKGROUND'
  | 'START_REPORTER'
  | 'CHOOSE_EMPLOYMENT'
  | 'CHOOSE_CIVIL'
  | 'TIER_SELECTED'
  | 'EMPLOYMENT_INTERVIEW_PASS'
  | 'EMPLOYMENT_INTERVIEW_FAIL'
  | 'EMPLOYMENT_SUCCESS'
  | 'EMPLOYMENT_FAIL'
  | 'CIVIL_POSITION_OK'
  | 'CIVIL_POSITION_NONE'
  | 'CIVIL_WRITTEN_PASS'
  | 'CIVIL_WRITTEN_FAIL'
  | 'CIVIL_INTERVIEW_PASS'
  | 'CIVIL_INTERVIEW_FAIL'
  | 'CIVIL_REVIEW_PASS'
  | 'CIVIL_REVIEW_FAIL'
  | 'EVENT_START'
  | 'EVENT_RESOLVED'
  | 'NEXT_EVENT'
  | 'ALL_EVENTS_DONE'
  | 'SHOW_ENDING'
  | 'REPORTER_OBSERVE_DONE'
  | 'RESET';

const TRANSITIONS: Record<GamePhase, Partial<Record<GameAction, GamePhase>>> = {
  menu: { START: 'create_character' },
  create_character: { SUBMIT_CHARACTER: 'roll_background' },
  roll_background: { CONFIRM_BACKGROUND: 'choose_route', START_REPORTER: 'reporter_observe' },
  choose_route: { CHOOSE_EMPLOYMENT: 'select_company_tier', CHOOSE_CIVIL: 'civil_select_position' },
  select_company_tier: { TIER_SELECTED: 'employment_interview' },
  employment_interview: { EMPLOYMENT_INTERVIEW_PASS: 'judge_employment', EMPLOYMENT_INTERVIEW_FAIL: 'select_company_tier' },
  judge_employment: { EMPLOYMENT_SUCCESS: 'enter_company', EMPLOYMENT_FAIL: 'choose_route' },
  civil_select_position: { CIVIL_POSITION_OK: 'civil_written', CIVIL_POSITION_NONE: 'choose_route' },
  civil_written: { CIVIL_WRITTEN_PASS: 'civil_interview', CIVIL_WRITTEN_FAIL: 'choose_route' },
  civil_interview: { CIVIL_INTERVIEW_PASS: 'civil_political_review', CIVIL_INTERVIEW_FAIL: 'choose_route' },
  civil_political_review: { CIVIL_REVIEW_PASS: 'enter_company', CIVIL_REVIEW_FAIL: 'choose_route' },
  enter_company: { EVENT_START: 'event' },
  event: { EVENT_RESOLVED: 'free_action' },
  free_action: { NEXT_EVENT: 'event', ALL_EVENTS_DONE: 'milestone3_end' },
  milestone3_end: { SHOW_ENDING: 'ending' },
  ending: {},
  reporter_observe: { REPORTER_OBSERVE_DONE: 'news_report' },
  news_report: {},
};

export function transition(state: GamePhase, action: GameAction): GamePhase {
  if (action === 'RESET') return 'menu';
  const next = TRANSITIONS[state]?.[action];
  if (!next) {
    throw new Error(`非法状态转换：${state} + ${action}`);
  }
  return next;
}

export function canTransition(state: GamePhase, action: GameAction): boolean {
  return TRANSITIONS[state]?.[action] !== undefined;
}
