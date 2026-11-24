// Laya 决策引擎（规则/效用引擎，System-1 等效实现）
// 输出：action_id / intent / dialogue / attitude_changes / memory_update + risk_level + reason_tag
// 反歧视硬规则：reason_tag 仅允许白名单，绝不使用 gender/region/education/age/marriage

import type { NPCState } from '../types/npc';
import { createRng } from './rng';

export type AttitudeDimension = 'goodwill' | 'trust' | 'hostility' | 'respect';
export type ReasonTag = 'performance' | 'betrayal' | 'incompetence' | 'conflict' | 'none';
export type LayaIntent = 'support' | 'oppose' | 'neutral' | 'delay' | 'betray' | 'help' | 'watch' | 'probe';

const ALLOWED_REASON_TAGS: ReasonTag[] = ['performance', 'betrayal', 'incompetence', 'conflict', 'none'];
const NEGATIVE_TAGS = ['selfish', 'betrayal', 'dishonest', 'sabotage', 'lazy'];
const POSITIVE_TAGS = ['diligent', 'honest', 'helpful', 'integrity', 'loyalty'];

export interface AttitudeChange {
  target: string;
  dimension: AttitudeDimension;
  delta: number;
  reason_tag: ReasonTag;
}

export interface LayaMemoryUpdate {
  type: 'short_term' | 'long_term';
  content: string;
  salience: number;
}

export interface LayaOutput {
  npc_id: string;
  action_id: LayaIntent;
  intent: LayaIntent;
  dialogue: string;
  attitude_changes: AttitudeChange[];
  memory_update: LayaMemoryUpdate[];
  risk_level: number | null;
}

export interface LayaDecisionInput {
  npc: NPCState;
  player_choice: { action_id: string; tags: string[] };
  seed: string;
}

function sanitizeReasonTag(tag: string): ReasonTag {
  return (ALLOWED_REASON_TAGS as string[]).includes(tag) ? (tag as ReasonTag) : 'none';
}

// 对话模板池：按 intent × (morality 高/低 × power 高/低 × goodwill 高/低) = 8 语气分组
// 每组 3 条口语化文案；输出时再叠加人设前缀，让 NPC 说话更像真人
type ToneKey = 'MhPhGh' | 'MhPhGl' | 'MhPlGh' | 'MhPlGl' | 'MlPhGh' | 'MlPhGl' | 'MlPlGh' | 'MlPlGl';

const DIALOGUE_POOL: Record<LayaIntent, Record<ToneKey, string[]>> = {
  help: {
    MhPhGh: ['这事我来搭把手，咱们一起把它办漂亮。', '你负责这块我放心，缺人手随时喊我。', '我看这事儿值得一起扛，算我一份。'],
    MhPhGl: ['我可以帮，不过按流程来，别到时候掉链子。', '行，搭个手可以，规矩还是要守的。', '我帮你可以，咱们把丑话说在前头。'],
    MhPlGh: ['别急，我陪你一起弄，谁让咱关系好。', '你这事儿我上心，缺什么跟我说。', '放着我来，你先把别的忙完。'],
    MhPlGl: ['这活儿我接一半，你也别闲着。', '帮是能帮，但你自己得先尽力。', '我搭把手，剩下的还得靠你自己。'],
    MlPhGh: ['行，我帮你，这个人情你记着。', '这次帮你，下回可得还我。', '帮忙可以，回头好处想着我。'],
    MlPhGl: ['帮你？行啊，能给我带来什么。', '我可以出手，但得看值不值。', '这事对我没好处，我为啥要帮。'],
    MlPlGh: ['咱俩谁跟谁，这事我替你兜了。', '你开口了，我还能说不吗。', '别客气，我帮你顶着。'],
    MlPlGl: ['我可不想蹚这浑水，你另找人吧。', '帮我实在抽不开身，你多担待。', '这事我帮不上，你自己想办法。'],
  },
  support: {
    MhPhGh: ['我投赞成，这么做对大家都好。', '这方向我认同，做出成绩算大家的。', '我支持你，放手去做。'],
    MhPhGl: ['我没意见，不过出了岔子可别说没提醒过。', '赞成是赞成，责任划分得先说清楚。', '我支持，但丑话我可说在前。'],
    MhPlGh: ['我挺你，你的判断我一直信得过。', '这事儿我站你这边，放心。', '你定吧，我跟着你干。'],
    MhPlGl: ['我没啥异议，按规矩办就行。', '支持，流程上别出问题就好。', '可以，照章办事我没话说。'],
    MlPhGh: ['我支持，跟着你混总有肉吃。', '这事儿我看好，算我一份。', '我投你，好处可别忘了分我。'],
    MlPhGl: ['先记我一票，不过风向还得再看看。', '我嘴上支持，心里还得打个问号。', '支持归支持，我可要看清楚局势。'],
    MlPlGh: ['举双手赞成，你办事我放心。', '我看好你，就这么定了。', '你说咋干就咋干，我跟着。'],
    MlPlGl: ['随便，别把我拉下水就行。', '你们定，我无所谓。', '别找我担责，其他随便。'],
  },
  oppose: {
    MhPhGh: ['我不同意，这么干风险太大。', '这个方案我有顾虑，咱们再掂量掂量。', '恕我直言，我觉得这么做不妥。'],
    MhPhGl: ['我反对，这踩到我的底线了。', '这事我无法认同，规矩不能这么破。', '我持保留意见，别怪我没说。'],
    MhPlGh: ['我觉得不太妥，劝你再想想。', '这事儿我有点担心，谨慎点好。', '我给你提个醒，这么做有坑。'],
    MhPlGl: ['我保留意见，暂时没法认同。', '这事我持异议，你们再商量。', '我不太赞成，你们看着办。'],
    MlPhGh: ['我反对，这样会动到我的利益。', '不行，这么下去我没好处。', '这事我可不答应。'],
    MlPhGl: ['我不同意，别把我卷进去。', '算我一份？想都别想。', '别拉我下水，我不参与。'],
    MlPlGh: ['我有点担心，先别急着定。', '这事儿我拿不准，缓一缓吧。', '我觉得悬，再考虑考虑。'],
    MlPlGl: ['我反对，多一事不如少一事。', '何必呢，我可不掺和。', '这事我投反对，省得麻烦。'],
  },
  betray: {
    MhPhGh: ['这次我实在帮不了，我有难处。', '对不起，这回我不能站你这边。', '我很想帮你，但实在抽不开身。'],
    MhPhGl: ['这事我另有打算，你别怪我。', '我有自己的安排，就先不陪你了。', '对不住，我得先顾自己。'],
    MhPlGh: ['我退出了，不想骗你说我能撑到底。', '抱歉，这次我得先护好自己的事。', '我真帮不了，心里也过意不去。'],
    MhPlGl: ['我退出，不想骗你。', '我撤了，你也别怪我。', '这事我不跟了，你另做打算。'],
    MlPhGh: ['别怪我，我得先顾自己。', '机会不等人，我先走一步。', '我也有我的小算盘，对不住了。'],
    MlPhGl: ['对不住，机会不等人，我单飞了。', '这趟我不上了，你自己多保重。', '我撤了，江湖再见。'],
    MlPlGh: ['我不想害你，但我也有苦衷。', '我实在对不住，只能先保自己。', '我也难，就只能对不住你了。'],
    MlPlGl: ['这事我早想撂挑子了，你好自为之。', '我走了，你自己看着办。', '我不奉陪了，回见。'],
  },
  delay: {
    MhPhGh: ['再等等，我想把方案做得更稳妥。', '别急，我还有几个细节想打磨。', '缓一缓吧，稳妥比快更重要。'],
    MhPhGl: ['先缓缓，我得再看看数据。', '不急，我还没想清楚。', '让我再核实一下，别贸然。'],
    MhPlGh: ['不着急，我陪你多磨一会儿。', '慢慢来，反正我陪着你。', '这事不用赶，咱们想周全点。'],
    MhPlGl: ['我先不表态，观察观察。', '让我再看看，别急着下结论。', '我暂时不发表意见。'],
    MlPhGh: ['先拖着，等更有把握了再说。', '急什么，等等看形势。', '我得掂量掂量，不急。'],
    MlPhGl: ['我先拖着，看看别人怎么反应。', '着什么急，风向还没定。', '我再观望观望，别当出头鸟。'],
    MlPlGh: ['再等等嘛，不差这一时。', '急啥，慢慢来就是。', '拖一拖也无所谓。'],
    MlPlGl: ['拖一拖，说不定这事就黄了。', '能拖就拖，省事。', '这事我可不想赶，往后放放。'],
  },
  probe: {
    MhPhGh: ['我先摸摸底，别误会，是为了稳妥。', '我想先把情况了解清楚。', '让我先问问，心里才有底。'],
    MhPhGl: ['我先探探口风，再决定怎么配合。', '我得先弄清楚对方的底牌。', '先打听一下，别急着表态。'],
    MhPlGh: ['我帮你探探路，看看深浅。', '我去打听一下，回头告诉你。', '我先帮你问问情况。'],
    MhPlGl: ['我先了解一下，别急着下结论。', '让我先摸个底再说。', '情况不明，我先看看。'],
    MlPhGh: ['我先试探一下，看能不能捞点好处。', '我去探探，看看有没有我的份。', '先摸摸底，好处少不了我吧。'],
    MlPhGl: ['我先探探虚实，别被人卖了还数钱。', '我得看看这里头有没有坑。', '先打听清楚，别便宜了别人。'],
    MlPlGh: ['我帮你打听打听，看看什么情况。', '我去问问，回头给你信儿。', '这事我去探探路。'],
    MlPlGl: ['我先看看这水有多深。', '让我瞧瞧是什么路数。', '先观望，摸清再说。'],
  },
  watch: {
    MhPhGh: ['我先看看，放心，该出手我会出手。', '我盯着呢，有事随时叫我。', '我先观察形势，不会坐视。'],
    MhPhGl: ['我先观察，不想贸然表态。', '让我再看看，暂时不站队。', '我保持观望，摸清再说。'],
    MhPlGh: ['我陪着你，先看看局势。', '我在这儿呢，你先忙你的。', '不急，我陪你盯着。'],
    MhPlGl: ['我观望一下，暂不发表意见。', '我先看看情况。', '这事我暂时不掺和。'],
    MlPhGh: ['我先看看风向，别急着下注。', '让我瞅瞅局势再说。', '先看看谁占上风。'],
    MlPhGl: ['我旁观，看看谁先露马脚。', '我就看着，谁急谁先输。', '先瞧瞧热闹再说。'],
    MlPlGh: ['我看看再说，反正不急。', '先放着，我瞧瞧。', '不急，看情况。'],
    MlPlGl: ['我啥也不管，看戏。', '你们忙，我看着就好。', '与我无关，先观望。'],
  },
  neutral: {
    MhPhGh: ['我没意见，你们定，我配合。', '怎么都行，我听大家的。', '我中立，按团队决定来。'],
    MhPhGl: ['我保持中立，按流程办。', '我没倾向，照规矩走。', '我不偏不倚，按制度来。'],
    MhPlGh: ['我都行，你拿主意。', '你定就好，我跟着。', '听你的，我没问题。'],
    MhPlGl: ['我没啥想法，服从安排。', '怎么安排都行。', '我没意见，听组织的。'],
    MlPhGh: ['我不表态，看对我有没有利。', '先不急，看看好处在哪。', '我保持中立，利益为先。'],
    MlPhGl: ['我中立，别把火烧到我身上。', '我不站队，免得惹麻烦。', '别拉我入局，我保持中立。'],
    MlPlGh: ['你说了算，我随便。', '都行，你看着办。', '我没所谓，你定吧。'],
    MlPlGl: ['我无所谓，别找我麻烦就行。', '随便，别连累我就行。', '我中立，只求别惹事。'],
  },
};

/** 人设口头禅：按 NPC 性格/目标派生，叠加在台词前，让说话更有个人色彩 */
const PERSONA_QUIRKS: Array<{ test: (npc: NPCState) => boolean; prefix: string }> = [
  { test: (n) => (n.goals.power ?? 0) >= 70 && (n.personality.morality ?? 50) < 50, prefix: '说实话，' },
  { test: (n) => (n.personality.sociability ?? 0) >= 70, prefix: '哎我跟你说，' },
  { test: (n) => (n.personality.ambition ?? 0) >= 70, prefix: '从机会角度看，' },
  { test: (n) => (n.personality.morality ?? 50) >= 75, prefix: '出于公心，' },
  { test: (n) => (n.goals.stability ?? 0) >= 70, prefix: '稳妥起见，' },
];

function personaPrefix(npc: NPCState, rng: () => number): string {
  const matched = PERSONA_QUIRKS.filter((p) => p.test(npc));
  if (matched.length === 0 || rng() < 0.35) return '';
  return matched[Math.floor(rng() * matched.length)].prefix;
}

function toneKeyOf(npc: NPCState): ToneKey {
  const m = (npc.personality.morality ?? 50) >= 50 ? 'Mh' : 'Ml';
  const p = (npc.goals.power ?? 50) >= 50 ? 'Ph' : 'Pl';
  const g = (npc.relationships['player']?.goodwill ?? 50) >= 50 ? 'Gh' : 'Gl';
  return (m + p + g) as ToneKey;
}

function pickDialogue(intent: LayaIntent, npc: NPCState, rng: () => number): string {
  const pool = DIALOGUE_POOL[intent][toneKeyOf(npc)];
  const line = pool[Math.floor(rng() * pool.length)];
  const prefix = personaPrefix(npc, rng);
  return prefix + line;
}

export function layaDecide(input: LayaDecisionInput): LayaOutput {
  const { npc, player_choice, seed } = input;
  const rng = createRng('laya:' + seed + ':' + npc.npc_id);

  const goodwill = npc.relationships['player']?.goodwill ?? 50;
  const morality = npc.personality.morality ?? 50;
  const powerGoal = npc.goals.power ?? 50;
  const sociability = npc.personality.sociability ?? 50;
  const ambition = npc.personality.ambition ?? 50;

  const playerNegative = player_choice.tags.some((t) => NEGATIVE_TAGS.includes(t));
  const playerPositive = player_choice.tags.some((t) => POSITIVE_TAGS.includes(t));

  // 意图决策（规则/效用引擎：性格 morality/ambition/sociability + 目标 power + 关系 goodwill + 玩家行为）
  let intent: LayaIntent;
  if (playerNegative && morality >= 60) intent = 'oppose';                        // 道德高者反对负面行为
  else if (playerNegative && morality < 40 && powerGoal >= 60) intent = 'betray'; // 低道德+高权力欲 → 背叛
  else if (playerPositive && powerGoal >= 70 && goodwill <= 40) intent = 'oppose'; // 高权力欲+低好感者视积极表现为威胁
  else if (playerPositive && goodwill >= 40) intent = 'support';
  else if (goodwill >= 70) intent = 'help';
  else if (goodwill <= 30) intent = 'oppose';
  else if (sociability >= 60) intent = 'probe';                                  // 高社交 → 试探
  else if (ambition <= 30) intent = 'delay';                                     // 低野心 → 拖延
  else if (!playerNegative && !playerPositive) intent = 'watch';
  else intent = 'neutral';

  // 态度变化（reason_tag 反歧视白名单）
  const attitude_changes: AttitudeChange[] = [];
  let reasonTag: ReasonTag = 'none';
  if (playerPositive) {
    reasonTag = 'performance';
    attitude_changes.push({ target: 'player', dimension: 'goodwill', delta: 5, reason_tag: reasonTag });
    attitude_changes.push({ target: 'player', dimension: 'respect', delta: 3, reason_tag: reasonTag });
  } else if (playerNegative) {
    reasonTag = npc.personality.morality >= 60 ? 'betrayal' : 'conflict';
    attitude_changes.push({ target: 'player', dimension: 'hostility', delta: 5, reason_tag: reasonTag });
    attitude_changes.push({ target: 'player', dimension: 'goodwill', delta: -5, reason_tag: reasonTag });
  }

  const salience = playerNegative || playerPositive ? 0.7 : 0.3;
  const memory_update: LayaMemoryUpdate[] = [
    {
      type: salience >= 0.5 ? 'long_term' : 'short_term',
      content: `玩家在事件中选择了「${player_choice.action_id}」`,
      salience,
    },
  ];

  const dialogue = pickDialogue(intent, npc, rng);

  const risk_level =
    intent === 'betray' ? 0.8
    : intent === 'oppose' ? 0.7
    : intent === 'help' ? 0.3
    : intent === 'support' ? 0.4
    : intent === 'delay' ? 0.3
    : intent === 'probe' ? 0.5
    : 0.5;

  // 校验 reason_tag（防御性，保证不越白名单）
  const safeChanges = attitude_changes.map((c) => ({ ...c, reason_tag: sanitizeReasonTag(c.reason_tag) }));

  return {
    npc_id: npc.npc_id,
    action_id: intent,
    intent,
    dialogue,
    attitude_changes: safeChanges,
    memory_update,
    risk_level,
  };
}
