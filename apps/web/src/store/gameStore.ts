import { create } from 'zustand';
import {
  transition,
  rollBackground,
  calcUmpEffect,
  calcEmploymentSuccessRate,
  createRng,
  selectPosition,
  rollWritten,
  politicalReview,
  drawInterviewQuestions,
  scoreInterview,
  tagsForSharedPool,
  shouldCountUmpFail,
  interviewerStyleOf,
  generateNpc,
  llmStub,
  createSaveManager,
  createEvent,
  resolveEvent,
  applyFreeAction,
  applyConsumption,
  addMemory,
  recordEntry,
  FREE_ACTIONS,
  evaluateEnding,
  overallScore,
  fitLevel,
  scoreReporter,
  initialAbilities,
  levelUpAbility,
  salaryForCompanyTier,
  type GamePhase,
  type PlayerState,
  type Mode,
  type Route,
  type Background,
  type Stats,
  type SaveData,
  type CivilPosition,
  type NPCState,
  type SharedPool,
  type EventType,
  type EventInstance,
  type AttitudeChange,
  type EndingScores,
  type FitLevel,
  type ReporterScoring,
  type ReporterChoice,
  type InterviewQuestion,
  type InterviewAnswer,
  type InterviewStyle,
  type InterviewFeedback,
} from '@wr/shared';
import { webPlatform } from '../platform/webPlatform';

const saveManager = createSaveManager(webPlatform.storage);
const TOTAL_EVENTS = 8;

function newSeed(): string {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

const clampStat = (n: number): number => Math.max(0, Math.min(100, n));

function applyDeltas(
  stats: Stats,
  d: { energy?: number; pressure?: number; money?: number; renmai?: number },
): Stats {
  return {
    energy: clampStat(stats.energy + (d.energy ?? 0)),
    pressure: clampStat(stats.pressure + (d.pressure ?? 0)),
    money: stats.money + (d.money ?? 0),
    renmai: clampStat(stats.renmai + (d.renmai ?? 0)),
  };
}

const INTENT_TAGS: Record<string, string[]> = {
  help: ['helpful', 'loyalty'],
  support: ['loyalty'],
  oppose: ['selfish'],
  neutral: [],
  watch: [],
};

function applyAttitude(npc: NPCState, changes: AttitudeChange[]): NPCState {
  const rel = {
    ...(npc.relationships['player'] ?? { goodwill: 50, trust: 50, hostility: 0, respect: 50 }),
  };
  for (const c of changes) {
    if (c.target === 'player') {
      rel[c.dimension] = clampStat(rel[c.dimension] + c.delta);
    }
  }
  return { ...npc, relationships: { ...npc.relationships, player: rel } };
}

export interface EmploymentResult {
  success: boolean;
  score: number;
  rate: number;
  reason: string;
  suggestions: string[];
}

export interface CivilStep {
  stage: string;
  passed: boolean;
  detail: string;
}

interface GameStore {
  phase: GamePhase;
  player: PlayerState | null;
  rollCount: number;
  manualEditCount: number;
  umpFailCount: number;
  umpEffect: number;
  employmentResult: EmploymentResult | null;
  civilSteps: CivilStep[];
  civilPosition: CivilPosition | null;
  interviewQuestions: InterviewQuestion[];
  interviewAnswers: InterviewAnswer[];
  interviewFeedback: InterviewFeedback | null;
  interviewStyle: InterviewStyle | null;
  interviewerStyle: ReturnType<typeof interviewerStyleOf> | null;
  interviewFailCount: number;
  selectedCompanyTier: string;

  eventIndex: number;
  currentEvent: EventInstance | null;
  npcs: Record<string, NPCState>;
  sharedPool: SharedPool;
  usedEventTypes: EventType[];
  lastEventNarrative: string;
  reporterChoices: ReporterChoice[];
  reporterScoring: ReporterScoring | null;
  endingScores: EndingScores | null;
  endingFit: FitLevel | null;
  busy: boolean;

  start: () => void;
  submitCharacter: (name: string, mode: Mode) => void;
  reroll: () => void;
  manualEdit: (patch: Partial<Background>) => void;
  confirmBackground: () => void;
  chooseRoute: (route: Route) => void;
  selectCompanyTier: (tier: string) => void;
  answerInterview: (questionId: string, optionId: string) => void;
  submitEmploymentInterview: () => Promise<void>;
  resolveEmployment: (companyTier: string) => Promise<void>;
  civilSelect: () => void;
  civilWritten: () => void;
  submitCivilInterview: () => Promise<void>;
  civilReview: () => void;

  startEvents: () => Promise<void>;
  choosePlayerAction: (actionId: string) => Promise<void>;
  doFreeAction: (actionId: string) => void;
  endFreeAction: () => Promise<void>;
  showEnding: () => void;
  doReporterChoice: (choice: ReporterChoice) => void;
  finishReporter: () => void;
  restart: () => void;
}

export const useGameStore = create<GameStore>((set, get) => {
  const rememberInterview = (
    npcs: Record<string, NPCState>,
    interviewerId: string,
    summaries: string[],
  ): Record<string, NPCState> => {
    const interviewer = npcs[interviewerId];
    if (!interviewer) return npcs;
    let updated = interviewer;
    for (const summary of summaries) {
      updated = addMemory(updated, summary, 0.6);
    }
    return { ...npcs, [interviewerId]: updated };
  };

  const persist = () => {
    const { player, npcs, sharedPool } = get();
    if (!player) return;
    const data: SaveData = {
      version: 'v1',
      player,
      npcs,
      events: {},
      shared_pool: sharedPool,
      meta: {
        route: player.route ?? '',
        mode: player.mode,
        seed: player.seed,
        saved_at: new Date().toISOString(),
      },
    };
    saveManager.save(data);
  };

  return {
    phase: 'menu',
    player: null,
    rollCount: 0,
    manualEditCount: 0,
    umpFailCount: 0,
    umpEffect: 0,
    employmentResult: null,
    civilSteps: [],
    civilPosition: null,
    interviewQuestions: [],
    interviewAnswers: [],
    interviewFeedback: null,
    interviewStyle: null,
    interviewerStyle: null,
    interviewFailCount: 0,
    selectedCompanyTier: '中厂',
    eventIndex: 0,
    currentEvent: null,
    npcs: {},
    sharedPool: { entries: [] },
    usedEventTypes: [],
    lastEventNarrative: '',
    reporterChoices: [],
    reporterScoring: null,
    endingScores: null,
    endingFit: null,
    busy: false,

    start: () => {
      saveManager.clear();
      set({
        phase: transition('menu', 'START'),
        busy: false,
        player: null,
        rollCount: 0,
        manualEditCount: 0,
        umpFailCount: 0,
        umpEffect: 0,
        employmentResult: null,
        civilSteps: [],
        civilPosition: null,
        interviewQuestions: [],
        interviewAnswers: [],
        interviewFeedback: null,
        interviewStyle: null,
        interviewerStyle: null,
        interviewFailCount: 0,
        selectedCompanyTier: '中厂',
        eventIndex: 0,
        currentEvent: null,
        npcs: {},
        sharedPool: { entries: [] },
        usedEventTypes: [],
        lastEventNarrative: '',
        reporterChoices: [],
        reporterScoring: null,
        endingScores: null,
        endingFit: null,
      });
    },

    restart: () => {
      saveManager.clear();
      set({
        phase: 'menu',
        busy: false,
        player: null,
        rollCount: 0,
        manualEditCount: 0,
        umpFailCount: 0,
        umpEffect: 0,
        employmentResult: null,
        civilSteps: [],
        civilPosition: null,
        interviewQuestions: [],
        interviewAnswers: [],
        interviewFeedback: null,
        interviewStyle: null,
        interviewerStyle: null,
        interviewFailCount: 0,
        selectedCompanyTier: '中厂',
        eventIndex: 0,
        currentEvent: null,
        npcs: {},
        sharedPool: { entries: [] },
        usedEventTypes: [],
        lastEventNarrative: '',
        reporterChoices: [],
        reporterScoring: null,
        endingScores: null,
        endingFit: null,
      });
    },

    submitCharacter: (name, mode) => {
      const seed = newSeed();
      const background = rollBackground(seed + ':0');
      const player: PlayerState = {
        id: seed,
        name,
        mode,
        seed,
        background,
        route: null,
        stats: { energy: 100, pressure: 0, money: 0, renmai: 0 },
        abilities: initialAbilities(background, seed),
        moral_record: { valence: 0, tags: [] },
        career: { level: 1, salary: 0, performance: 0 },
        ump: { fail_count: 0, effect_value: 0 },
        ap: { current: 10, max: 10 },
        consumption: { housing: '近郊', diet: '外卖', transport: '公交', dress: '朴素' },
        age: 22,
        history: [],
        flags: [],
      };
      set({ player, rollCount: 0, phase: transition('create_character', 'SUBMIT_CHARACTER') });
    },

    reroll: () => {
      const { player, rollCount } = get();
      if (!player || rollCount >= 3) return;
      const background = rollBackground(player.seed + ':' + (rollCount + 1));
      set({ player: { ...player, background }, rollCount: rollCount + 1 });
    },

    manualEdit: (patch) => {
      const { player, manualEditCount } = get();
      if (!player || manualEditCount >= 2) return;
      set({
        player: { ...player, background: { ...player.background, ...patch } },
        manualEditCount: manualEditCount + 1,
      });
    },

    confirmBackground: () => {
      const { player } = get();
      if (!player) return;
      const next =
        player.mode === 'reporter'
          ? transition('roll_background', 'START_REPORTER')
          : transition('roll_background', 'CONFIRM_BACKGROUND');
      set({ phase: next });
      persist();
    },

    chooseRoute: (route) => {
      const { player } = get();
      if (!player) return;
      const next =
        route === 'employment'
          ? transition('choose_route', 'CHOOSE_EMPLOYMENT')
          : transition('choose_route', 'CHOOSE_CIVIL');
      set({
        player: { ...player, route },
        phase: next,
        civilSteps: [],
        civilPosition: null,
        interviewQuestions: [],
        interviewAnswers: [],
        interviewFeedback: null,
        interviewStyle: route === 'employment' ? 'corporate' : null,
        interviewerStyle: null,
      });
      persist();
    },

    selectCompanyTier: (tier) => {
      const { player, npcs } = get();
      if (!player) return;
      const interviewer = generateNpc('interviewer', player.seed + ':interview:' + tier);
      set({
        selectedCompanyTier: tier,
        phase: transition('select_company_tier', 'TIER_SELECTED'),
        npcs: { ...npcs, [interviewer.npc_id]: interviewer },
        interviewQuestions: drawInterviewQuestions({
          style: 'corporate',
          seed: player.seed + ':' + tier,
          major: player.background.major,
          companyTier: tier,
        }),
        interviewAnswers: [],
        interviewFeedback: null,
        interviewerStyle: interviewerStyleOf(tier),
      });
    },

    answerInterview: (questionId, optionId) => {
      const { interviewAnswers } = get();
      const rest = interviewAnswers.filter((a) => a.question_id !== questionId);
      set({ interviewAnswers: [...rest, { question_id: questionId, option_id: optionId }] });
    },

    submitEmploymentInterview: async () => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { player, interviewQuestions, interviewAnswers, interviewStyle, npcs, sharedPool, interviewFailCount } = get();
        if (!player || !interviewStyle) return;
        const result = scoreInterview(interviewQuestions, interviewAnswers);
        const pickedTags = interviewAnswers.flatMap((a) => {
          const q = interviewQuestions.find((x) => x.id === a.question_id);
          const opt = q?.options.find((o) => o.id === a.option_id);
          return opt ? tagsForSharedPool(opt) : [];
        });
        const feedback = await llmStub.interviewFeedback({
          style: interviewStyle,
          result,
          pickedTags,
          interviewerStyle: get().interviewerStyle ?? undefined,
          companyTier: get().selectedCompanyTier,
        });

        const interviewer = Object.values(npcs).find((n) => n.role === 'interviewer');
        let pool = sharedPool;
        const summaries: string[] = [];
        for (const answer of interviewAnswers) {
          const q = interviewQuestions.find((x) => x.id === answer.question_id);
          const opt = q?.options.find((o) => o.id === answer.option_id);
          if (!q || !opt) continue;
          summaries.push(`${q.question} → ${opt.label}`);
          pool = recordEntry(pool, {
            round: 0,
            actor_type: 'player',
            actor_id: player.id,
            action_summary: '面试回答：' + opt.label,
            tags: tagsForSharedPool(opt),
            visibility: ['public'],
          });
        }
        const updatedNpcs = interviewer
          ? rememberInterview(npcs, interviewer.npc_id, summaries)
          : npcs;

        if (result.passed) {
          set({
            player: {
              ...player,
              interview: {
                style: interviewStyle,
                score: result.score,
                passed: true,
                interviewer_npc_id: interviewer?.npc_id ?? '',
                answered_at: new Date().toISOString(),
              },
            },
            interviewFeedback: feedback,
            sharedPool: pool,
            npcs: updatedNpcs,
            phase: transition('employment_interview', 'EMPLOYMENT_INTERVIEW_PASS'),
          });
        } else {
          const failCount = interviewFailCount + 1;
          const countUmp = shouldCountUmpFail(failCount);
          const umpFails = countUmp ? get().umpFailCount + 1 : get().umpFailCount;
          const effect = countUmp ? calcUmpEffect(umpFails) : get().umpEffect;
          set({
            player: {
              ...player,
              ump: { fail_count: umpFails, effect_value: effect },
              interview: {
                style: interviewStyle,
                score: result.score,
                passed: false,
                interviewer_npc_id: interviewer?.npc_id ?? '',
                answered_at: new Date().toISOString(),
              },
            },
            interviewFeedback: feedback,
            interviewFailCount: countUmp ? 0 : failCount,
            umpFailCount: umpFails,
            umpEffect: effect,
            sharedPool: pool,
            npcs: updatedNpcs,
            phase: transition('employment_interview', 'EMPLOYMENT_INTERVIEW_FAIL'),
          });
        }
        persist();
      } finally {
        set({ busy: false });
      }
    },

    resolveEmployment: async (companyTier) => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { player, umpEffect, umpFailCount } = get();
        if (!player) return;
        const rate = calcEmploymentSuccessRate(
          player.background,
          player.abilities,
          companyTier,
          umpEffect,
          player.interview?.score ?? 60,
        );
        const rng = createRng('emp:' + player.seed + ':' + umpFailCount);
        const success = rng() < rate;
        const narrative = await llmStub.judgeEmployment({
          player: { background: player.background, abilities: player.abilities, ump_effect: umpEffect },
          company: { tier: companyTier },
          position: { required_abilities: [] },
        });
        const result: EmploymentResult = {
          success,
          score: Math.round(rate * 100),
          rate: Math.round(rate * 100),
          reason: narrative.reason,
          suggestions: narrative.suggestions,
        };
        if (success) {
          set({
            employmentResult: result,
            player: { ...player, career: { ...player.career, salary: salaryForCompanyTier(companyTier) } },
            phase: transition('judge_employment', 'EMPLOYMENT_SUCCESS'),
          });
        } else {
          const failCount = umpFailCount + 1;
          const effect = calcUmpEffect(failCount);
          set({
            employmentResult: result,
            umpFailCount: failCount,
            umpEffect: effect,
            player: { ...player, ump: { fail_count: failCount, effect_value: effect } },
            phase: transition('judge_employment', 'EMPLOYMENT_FAIL'),
          });
        }
        persist();
      } finally {
        set({ busy: false });
      }
    },

    civilSelect: () => {
      const { player } = get();
      if (!player) return;
      const pos = selectPosition(player.background);
      if (pos) {
        set({
          civilPosition: pos,
          civilSteps: [{ stage: '岗位选择', passed: true, detail: '匹配岗位：' + pos.name }],
          phase: transition('civil_select_position', 'CIVIL_POSITION_OK'),
        });
      } else {
        set({
          civilPosition: null,
          civilSteps: [{ stage: '岗位选择', passed: false, detail: '无匹配岗位' }],
          phase: transition('civil_select_position', 'CIVIL_POSITION_NONE'),
        });
      }
      persist();
    },

    civilWritten: () => {
      const { player, civilSteps, npcs } = get();
      if (!player) return;
      const rng = createRng('civil-w:' + player.seed + ':' + civilSteps.length);
      const pass = rollWritten(rng, player.background);
      const interviewer = generateNpc('interviewer', player.seed + ':civil-interview');
      set({
        civilSteps: [...civilSteps, { stage: '笔试', passed: pass, detail: pass ? '通过' : '未通过' }],
        npcs: { ...npcs, [interviewer.npc_id]: interviewer },
        interviewQuestions: pass
          ? drawInterviewQuestions({
              style: 'civil',
              seed: player.seed,
              major: player.background.major,
            })
          : [],
        interviewAnswers: [],
        interviewFeedback: null,
        interviewStyle: 'civil',
        phase: pass ? transition('civil_written', 'CIVIL_WRITTEN_PASS') : transition('civil_written', 'CIVIL_WRITTEN_FAIL'),
      });
      persist();
    },

    submitCivilInterview: async () => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { player, civilSteps, interviewQuestions, interviewAnswers, npcs, sharedPool, interviewFailCount } = get();
        if (!player) return;
        const result = scoreInterview(interviewQuestions, interviewAnswers);
        const pickedTags = interviewAnswers.flatMap((a) => {
          const q = interviewQuestions.find((x) => x.id === a.question_id);
          const opt = q?.options.find((o) => o.id === a.option_id);
          return opt ? tagsForSharedPool(opt) : [];
        });
        const feedback = await llmStub.interviewFeedback({
          style: 'civil',
          result,
          pickedTags,
          interviewerStyle: 'steady',
        });
        const interviewer = Object.values(npcs).find((n) => n.role === 'interviewer');

        let pool = sharedPool;
        const summaries: string[] = [];
        for (const answer of interviewAnswers) {
          const q = interviewQuestions.find((x) => x.id === answer.question_id);
          const opt = q?.options.find((o) => o.id === answer.option_id);
          if (!q || !opt) continue;
          summaries.push(`${q.question} → ${opt.label}`);
          pool = recordEntry(pool, {
            round: 0,
            actor_type: 'player',
            actor_id: player.id,
            action_summary: '结构化面试回答：' + opt.label,
            tags: tagsForSharedPool(opt),
            visibility: ['public'],
          });
        }
        const updatedNpcs = interviewer
          ? rememberInterview(npcs, interviewer.npc_id, summaries)
          : npcs;

        if (result.passed) {
          set({
            civilSteps: [...civilSteps, { stage: '面试', passed: true, detail: `面试分 ${result.score}（通过）` }],
            player: {
              ...player,
              interview: {
                style: 'civil',
                score: result.score,
                passed: true,
                interviewer_npc_id: interviewer?.npc_id ?? '',
                answered_at: new Date().toISOString(),
              },
            },
            interviewFeedback: feedback,
            sharedPool: pool,
            npcs: updatedNpcs,
            phase: transition('civil_interview', 'CIVIL_INTERVIEW_PASS'),
          });
        } else {
          const failCount = interviewFailCount + 1;
          const countUmp = shouldCountUmpFail(failCount);
          const umpFails = countUmp ? get().umpFailCount + 1 : get().umpFailCount;
          const effect = countUmp ? calcUmpEffect(umpFails) : get().umpEffect;
          set({
            civilSteps: [...civilSteps, { stage: '面试', passed: false, detail: `面试分 ${result.score}（未达面试线）` }],
            player: {
              ...player,
              ump: { fail_count: umpFails, effect_value: effect },
              interview: {
                style: 'civil',
                score: result.score,
                passed: false,
                interviewer_npc_id: interviewer?.npc_id ?? '',
                answered_at: new Date().toISOString(),
              },
            },
            interviewFailCount: countUmp ? 0 : failCount,
            umpFailCount: umpFails,
            umpEffect: effect,
            interviewFeedback: feedback,
            sharedPool: pool,
            npcs: updatedNpcs,
            phase: transition('civil_interview', 'CIVIL_INTERVIEW_FAIL'),
          });
        }
        persist();
      } finally {
        set({ busy: false });
      }
    },

    civilReview: () => {
      const { player, civilSteps } = get();
      if (!player) return;
      const pass = politicalReview(player.flags);
      set({
        civilSteps: [...civilSteps, { stage: '政审', passed: pass, detail: pass ? '通过' : '否决' }],
        player: pass ? { ...player, career: { ...player.career, salary: 8000 } } : player,
        phase: pass ? transition('civil_political_review', 'CIVIL_REVIEW_PASS') : transition('civil_political_review', 'CIVIL_REVIEW_FAIL'),
      });
      persist();
    },

    startEvents: async () => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { player, usedEventTypes } = get();
        if (!player) return;
        const evt = await createEvent(player.seed, 0, usedEventTypes);
        set({
          currentEvent: evt,
          eventIndex: 0,
          usedEventTypes: [...usedEventTypes, evt.template.type],
          phase: transition('enter_company', 'EVENT_START'),
        });
        persist();
      } finally {
        set({ busy: false });
      }
    },

    choosePlayerAction: async (actionId) => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { currentEvent, player, sharedPool, npcs, eventIndex } = get();
        if (!currentEvent || !player) return;
        const option = currentEvent.template.candidate_actions.find((a) => a.action_id === actionId);
        if (!option) return;

        const resolution = resolveEvent(currentEvent, option, player.seed);
        const stats = applyDeltas(player.stats, resolution.impacts);

        // 工作提升能力（每事件轮换提升一项，上限 V）
        let abilities = player.abilities;
        if (abilities.length > 0) {
          const target = abilities[eventIndex % abilities.length];
          abilities = levelUpAbility(abilities, target.ability_id);
        }

        let pool = recordEntry(sharedPool, {
          round: eventIndex + 1,
          actor_type: 'player',
          actor_id: player.id,
          action_summary: option.label,
          tags: option.tags,
          visibility: ['public'],
        });

        const updatedNpcs: Record<string, NPCState> = { ...npcs };
        for (const p of currentEvent.participants) {
          updatedNpcs[p.npc_id] = p;
        }
        for (const out of resolution.laya_outputs) {
          let updated = applyAttitude(updatedNpcs[out.npc_id], out.attitude_changes);
          for (const m of out.memory_update) {
            updated = addMemory(updated, m.content, m.salience);
          }
          updatedNpcs[out.npc_id] = updated;
          pool = recordEntry(pool, {
            round: eventIndex + 1,
            actor_type: 'npc',
            actor_id: out.npc_id,
            action_summary: out.intent,
            tags: INTENT_TAGS[out.intent] ?? [],
            visibility: ['player'],
          });
        }

        set({
          player: { ...player, stats, abilities, ap: { current: player.ap.max, max: player.ap.max } },
          currentEvent: {
            ...currentEvent,
            player_action: option,
            resolved: true,
            success: resolution.success,
            laya_outputs: resolution.laya_outputs,
            narrative: resolution.narrative,
          },
          npcs: updatedNpcs,
          sharedPool: pool,
          lastEventNarrative: resolution.narrative,
          phase: transition('event', 'EVENT_RESOLVED'),
        });
        persist();
      } finally {
        set({ busy: false });
      }
    },

    doFreeAction: (actionId) => {
      const { player, sharedPool, eventIndex } = get();
      if (!player) return;
      const action = FREE_ACTIONS.find((a) => a.action_id === actionId);
      if (!action) return;
      if (player.ap.current < action.ap_cost) return;
      const stats = applyFreeAction(player.stats, action);
      let abilities = player.abilities;
      if (action.action_id === 'study' && abilities.length > 0) {
        abilities = levelUpAbility(abilities, abilities[0].ability_id);
      }
      const pool = recordEntry(sharedPool, {
        round: eventIndex + 1,
        actor_type: 'player',
        actor_id: player.id,
        action_summary: action.label,
        tags: action.tags,
        visibility: ['public'],
      });
      set({
        player: { ...player, stats, abilities, ap: { ...player.ap, current: player.ap.current - action.ap_cost } },
        sharedPool: pool,
      });
      persist();
    },

    endFreeAction: async () => {
      if (get().busy) return;
      set({ busy: true });
      try {
        const { player, eventIndex, usedEventTypes } = get();
        if (!player) return;
        const stats = applyConsumption(player.stats, player.consumption, player.age);
        const updatedPlayer = { ...player, stats };

        if (eventIndex + 1 >= TOTAL_EVENTS) {
          set({ player: updatedPlayer, phase: transition('free_action', 'ALL_EVENTS_DONE') });
        } else {
          const idx = eventIndex + 1;
          const evt = await createEvent(player.seed, idx, usedEventTypes);
          set({
            player: updatedPlayer,
            currentEvent: evt,
            eventIndex: idx,
            usedEventTypes: [...usedEventTypes, evt.template.type],
            phase: transition('free_action', 'NEXT_EVENT'),
          });
        }
        persist();
      } finally {
        set({ busy: false });
      }
    },

    showEnding: () => {
      const { player, sharedPool } = get();
      if (!player) return;
      const endingScores = evaluateEnding(player, sharedPool);
      const endingFit = fitLevel(overallScore(endingScores));
      set({ endingScores, endingFit, phase: transition('milestone3_end', 'SHOW_ENDING') });
      persist();
    },

    doReporterChoice: (choice) => {
      set({ reporterChoices: [...get().reporterChoices, choice] });
    },

    finishReporter: () => {
      const { reporterChoices } = get();
      set({ reporterScoring: scoreReporter(reporterChoices), phase: transition('reporter_observe', 'REPORTER_OBSERVE_DONE') });
      persist();
    },
  };
});
