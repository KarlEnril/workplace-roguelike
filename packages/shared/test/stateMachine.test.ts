import { describe, it, expect } from 'vitest';
import { transition, canTransition } from '../src/game/stateMachine';

describe('状态机', () => {
  it('完整正向流程（就业：选档次→面试→投递）', () => {
    expect(transition('menu', 'START')).toBe('create_character');
    expect(transition('create_character', 'SUBMIT_CHARACTER')).toBe('roll_background');
    expect(transition('roll_background', 'CONFIRM_BACKGROUND')).toBe('choose_route');
    expect(transition('choose_route', 'CHOOSE_EMPLOYMENT')).toBe('select_company_tier');
    expect(transition('select_company_tier', 'TIER_SELECTED')).toBe('employment_interview');
    expect(transition('employment_interview', 'EMPLOYMENT_INTERVIEW_PASS')).toBe('judge_employment');
    expect(transition('judge_employment', 'EMPLOYMENT_SUCCESS')).toBe('enter_company');
  });

  it('面试失败回到选档次，投递失败回到路线选择', () => {
    expect(transition('employment_interview', 'EMPLOYMENT_INTERVIEW_FAIL')).toBe('select_company_tier');
    expect(transition('judge_employment', 'EMPLOYMENT_FAIL')).toBe('choose_route');
  });

  it('考公四段式完整流程', () => {
    expect(transition('choose_route', 'CHOOSE_CIVIL')).toBe('civil_select_position');
    expect(transition('civil_select_position', 'CIVIL_POSITION_OK')).toBe('civil_written');
    expect(transition('civil_written', 'CIVIL_WRITTEN_PASS')).toBe('civil_interview');
    expect(transition('civil_interview', 'CIVIL_INTERVIEW_PASS')).toBe('civil_political_review');
    expect(transition('civil_political_review', 'CIVIL_REVIEW_PASS')).toBe('enter_company');
  });

  it('考公任一环节失败回到路线选择', () => {
    expect(transition('civil_select_position', 'CIVIL_POSITION_NONE')).toBe('choose_route');
    expect(transition('civil_written', 'CIVIL_WRITTEN_FAIL')).toBe('choose_route');
    expect(transition('civil_interview', 'CIVIL_INTERVIEW_FAIL')).toBe('choose_route');
    expect(transition('civil_political_review', 'CIVIL_REVIEW_FAIL')).toBe('choose_route');
  });

  it('里程碑3：进入企业 → 事件循环 → 自由环节 → 终点', () => {
    expect(transition('enter_company', 'EVENT_START')).toBe('event');
    expect(transition('event', 'EVENT_RESOLVED')).toBe('free_action');
    expect(transition('free_action', 'NEXT_EVENT')).toBe('event');
    expect(transition('free_action', 'ALL_EVENTS_DONE')).toBe('milestone3_end');
  });

  it('非法转换抛出异常', () => {
    expect(() => transition('menu', 'CONFIRM_BACKGROUND')).toThrow();
    expect(() => transition('enter_company', 'EMPLOYMENT_SUCCESS')).toThrow();
  });

  it('canTransition 正确判断', () => {
    expect(canTransition('menu', 'START')).toBe(true);
    expect(canTransition('menu', 'CONFIRM_BACKGROUND')).toBe(false);
    expect(canTransition('milestone3_end', 'START')).toBe(false);
  });

  it('RESET 从任意终态回到 menu（重新开始）', () => {
    expect(transition('ending', 'RESET')).toBe('menu');
    expect(transition('milestone3_end', 'RESET')).toBe('menu');
    expect(transition('news_report', 'RESET')).toBe('menu');
  });
});
