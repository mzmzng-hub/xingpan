// 领域数据接口层：所有视图都通过这里读写数据，不直接访问 localStorage。
// 每个读写方法都会校验当前演示角色，保证家长、老师、儿童端只能访问授权范围内的信息。
// 接入真实后端时，保留函数签名，把内部实现替换为 HTTP 请求即可。

import { StateStore, AudioDB } from './db.js';
import { requireRole, ROLE_META } from './auth.js';
import { createSeedState } from '../data/seed.js';
import { SCENARIOS, HELP_TYPES, SUPPORT, ROUTINES, EXPRESSION_CATEGORIES, CREATIVE_TOKENS, CREATIVE_CHARACTERS, CREATIVE_SCENES, STUDIO_STICKERS, CORE_WORDS, BODY_SENSATIONS, BODY_SUPPORTS } from '../data/content.js';
import { decomposeGoal as aiDecomposeGoal, summarizeStage as aiSummarizeStage, formatObservationDraft, buildObservationTitle } from './ai.js';
import { uid, clone } from '../utils/dom.js';

let state = null;

export function init() {
  const loaded = StateStore.load();
  state = loaded || createSeedState();
  if (!loaded) StateStore.save(state);
  return state;
}

export function reloadFromStorage() {
  const loaded = StateStore.load();
  if (loaded) state = loaded;
}

export function resetDemoData() {
  state = createSeedState();
  StateStore.save(state);
  return state;
}

function persist() {
  const ok = StateStore.save(state);
  if (!ok) console.warn('[xingpan] 本次修改未能写入本地存储，可能是浏览器空间已满。');
}

function currentChild() {
  return state.children.find((c) => c.id === 'c_xy') || state.children[0];
}

function enrichTask(task) {
  const goal = state.goals.find((g) => g.id === task.goalId);
  const feedback = state.feedback.find((f) => f.taskId === task.id && f.childId === task.childId);
  return {
    ...clone(task),
    goalTitle: goal?.title || '',
    goalArea: goal?.area || '',
    feedback: feedback ? clone(feedback) : null,
  };
}

function enrichRecord(record) {
  const scenario = SCENARIOS.find((s) => s.id === record.scenarioId) || null;
  return {
    ...clone(record),
    scenario: scenario ? clone(scenario) : null,
    title: buildObservationTitle({
      scenarioTitle: scenario?.title || '观察',
      tags: record.tags || [],
    }),
    organized: formatObservationDraft({
      scenarioTitle: scenario?.title || '观察',
      tags: record.tags || [],
      text: record.text || '',
      hasAudio: Boolean(record.audioId),
    }),
  };
}

const desc = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

/* ------------------------------------------------------------------ */
/* 通用：设置                                                          */
/* ------------------------------------------------------------------ */

const DEFAULT_SETTINGS = {
  font: 'normal',
  complexity: 'standard',
  voice: true,
  reduceMotion: false,
  childText: false,
};

export function getSettings() {
  return clone({ ...DEFAULT_SETTINGS, ...(state.settings || {}) });
}

export function updateSettings(patch) {
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}), ...patch };
  persist();
  return clone(state.settings);
}

export function putAudio(id, blob) {
  return AudioDB.put(id, blob);
}

export function getAudio(id) {
  return AudioDB.get(id);
}

export function removeAudio(id) {
  return AudioDB.remove(id);
}

/* ------------------------------------------------------------------ */
/* 儿童端                                                              */
/* ------------------------------------------------------------------ */

export function getChildSpace() {
  const session = requireRole('child');
  if (!session) throw new Error('当前角色无权访问儿童端');
  const child = currentChild();
  const creations = state.creations
    .filter((c) => c.childId === session.childId)
    .sort(desc)
    .map(clone);
  const moments = state.moments
    .filter((m) => m.childId === session.childId)
    .sort(desc)
    .slice(0, 8)
    .map(clone);
  return {
    child: {
      id: child.id,
      name: child.name,
      avatarText: child.avatarText,
      tone: child.tone,
    },
    library: clone(EXPRESSION_CATEGORIES),
    coreWords: clone(CORE_WORDS),
    body: {
      sensations: clone(BODY_SENSATIONS),
      supports: clone(BODY_SUPPORTS),
    },
    tokens: clone(CREATIVE_TOKENS),
    characters: clone(CREATIVE_CHARACTERS),
    scenes: clone(CREATIVE_SCENES),
    stickers: clone(STUDIO_STICKERS),
    creations,
    moments,
    settings: getSettings(),
  };
}

export function logMoment({ text, source = 'photo', audioId = null }) {
  const session = requireRole('child');
  if (!session) throw new Error('当前角色无权写入儿童端');
  const clean = String(text || '').trim().slice(0, 200);
  if (!clean) return null;
  const moment = {
    id: uid('m'),
    childId: session.childId,
    text: clean,
    source,
    audioId,
    createdAt: new Date().toISOString(),
  };
  state.moments.push(moment);
  if (state.moments.length > 120) state.moments = state.moments.slice(-120);
  persist();
  return clone(moment);
}

export function saveCreation(creation) {
  const session = requireRole('child');
  if (!session) throw new Error('当前角色无权保存作品');
  const now = new Date().toISOString();
  const payload = {
    title: String(creation.title || '').trim().slice(0, 40) || '还没有名字的故事',
    scene: CREATIVE_SCENES.some((s) => s.id === creation.scene) ? creation.scene : 'room',
    items: Array.isArray(creation.items)
      ? creation.items.slice(0, 24).map((item) => ({
          uid: item.uid || uid('it'),
          kind: item.kind === 'character' ? 'character' : 'sticker',
          ref: String(item.ref || 'star'),
          x: Math.min(94, Math.max(6, Number(item.x) || 50)),
          y: Math.min(92, Math.max(8, Number(item.y) || 60)),
          scale: Math.min(2, Math.max(0.5, Number(item.scale) || 1)),
        }))
      : [],
    text: String(creation.text || '').trim().slice(0, 600),
    audioId: creation.audioId || null,
    updatedAt: now,
  };

  if (creation.id) {
    const existing = state.creations.find((c) => c.id === creation.id && c.childId === session.childId);
    if (!existing) throw new Error('没有找到这份作品');
    Object.assign(existing, payload);
    persist();
    return clone(existing);
  }

  const created = {
    id: uid('cr'),
    childId: session.childId,
    ...payload,
    createdAt: now,
  };
  state.creations.push(created);
  persist();
  return clone(created);
}

export async function deleteCreation(id) {
  const session = requireRole('child');
  if (!session) throw new Error('当前角色无权删除作品');
  const existing = state.creations.find((c) => c.id === id && c.childId === session.childId);
  if (!existing) return;
  if (existing.audioId) await AudioDB.remove(existing.audioId);
  state.creations = state.creations.filter((c) => c.id !== id);
  persist();
}

/* ------------------------------------------------------------------ */
/* 家长端                                                              */
/* ------------------------------------------------------------------ */

export function getParentSpace() {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权访问家长端');
  const child = currentChild();
  const tasks = state.tasks
    .filter((t) => t.childId === session.childId && t.status === 'published')
    .sort(desc)
    .map(enrichTask);
  const records = state.records
    .filter((r) => r.childId === session.childId)
    .sort(desc)
    .map(enrichRecord);
  const moments = state.moments
    .filter((m) => m.childId === session.childId)
    .sort(desc)
    .slice(0, 3)
    .map(clone);

  return {
    parentName: ROLE_META.parent.name,
    child: {
      id: child.id,
      name: child.name,
      age: child.age,
      avatarText: child.avatarText,
      tone: child.tone,
      teacherName: child.teacherName,
    },
    scenarios: clone(SCENARIOS),
    helpTypes: clone(HELP_TYPES),
    support: clone(SUPPORT),
    routines: clone(ROUTINES),
    tasks,
    records,
    moments,
    settings: getSettings(),
  };
}

export function previewObservation({ scenarioId, tags = [], text = '', hasAudio = false }) {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权访问家长端');
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  const scenarioTitle = scenario?.title || '观察';
  return {
    title: buildObservationTitle({ scenarioTitle, tags }),
    organized: formatObservationDraft({ scenarioTitle, tags, text, hasAudio }),
  };
}

export function saveRecord({ scenarioId, helpType = '', tags = [], text = '', audioId = null, shared = false }) {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权保存记录');
  if (!SCENARIOS.some((s) => s.id === scenarioId)) throw new Error('没有找到对应情境');
  const now = new Date().toISOString();
  const record = {
    id: uid('r'),
    childId: session.childId,
    scenarioId,
    helpType,
    tags: [...new Set((tags || []).map((t) => String(t).trim()).filter(Boolean))].slice(0, 12),
    text: String(text || '').trim().slice(0, 1200),
    audioId: audioId || null,
    shared: Boolean(shared),
    createdAt: now,
    updatedAt: now,
  };
  state.records.push(record);
  persist();
  return clone(record);
}

export function setRecordShared(recordId, shared) {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权修改记录');
  const record = state.records.find((r) => r.id === recordId && r.childId === session.childId);
  if (!record) throw new Error('没有找到这条记录');
  record.shared = Boolean(shared);
  record.updatedAt = new Date().toISOString();
  persist();
  return clone(record);
}

export async function deleteRecord(recordId) {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权删除记录');
  const record = state.records.find((r) => r.id === recordId && r.childId === session.childId);
  if (!record) return;
  if (record.audioId) await AudioDB.remove(record.audioId);
  state.records = state.records.filter((r) => r.id !== recordId);
  persist();
}

export function setTaskFeedback(taskId, response) {
  const session = requireRole('parent');
  if (!session) throw new Error('当前角色无权反馈任务');
  if (!['tried', 'hard', 'not_yet'].includes(response)) throw new Error('无效的反馈类型');
  const task = state.tasks.find(
    (t) => t.id === taskId && t.childId === session.childId && t.status === 'published',
  );
  if (!task) throw new Error('没有找到这个家庭任务');
  const now = new Date().toISOString();
  let entry = state.feedback.find((f) => f.taskId === taskId && f.childId === session.childId);
  if (entry) {
    entry.response = response;
    entry.updatedAt = now;
  } else {
    entry = {
      id: uid('f'),
      taskId,
      childId: session.childId,
      response,
      updatedAt: now,
    };
    state.feedback.push(entry);
  }
  persist();
  return clone(entry);
}

/* ------------------------------------------------------------------ */
/* 老师端                                                              */
/* ------------------------------------------------------------------ */

export function getTeacherSpace() {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权访问老师端');
  const child = currentChild();
  const goals = state.goals
    .filter((g) => g.childId === session.childId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map(clone);
  const tasks = state.tasks
    .filter((t) => t.childId === session.childId)
    .sort(desc)
    .map(enrichTask);
  // 权限边界：老师端只返回家长主动勾选分享的记录，绝不下发未分享记录。
  const records = state.records
    .filter((r) => r.childId === session.childId && r.shared === true)
    .sort(desc)
    .map(enrichRecord);

  return {
    teacher: {
      name: ROLE_META.teacher.name,
      className: child.className,
    },
    child: clone(child),
    goals,
    tasks,
    records,
    routines: clone(ROUTINES),
    scenarios: clone(SCENARIOS),
    summaryDraft: state.summaryDraft ? clone(state.summaryDraft) : null,
    settings: getSettings(),
  };
}

export function saveGoal(goal) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权编辑目标');
  const now = new Date().toISOString();
  const fields = {
    area: String(goal.area || '其他').trim(),
    title: String(goal.title || '').trim().slice(0, 80),
    description: String(goal.description || '').trim().slice(0, 600),
    criteria: String(goal.criteria || '').trim().slice(0, 600),
    cycle: String(goal.cycle || '').trim().slice(0, 40) || '本阶段 · 4 周',
    status: goal.status === 'archived' ? 'archived' : 'active',
  };
  if (!fields.title) throw new Error('请填写目标标题');

  if (goal.id) {
    const existing = state.goals.find((g) => g.id === goal.id && g.childId === session.childId);
    if (!existing) throw new Error('没有找到这个目标');
    Object.assign(existing, fields, { updatedAt: now });
    persist();
    return clone(existing);
  }

  const created = {
    id: uid('g'),
    childId: session.childId,
    ...fields,
    createdAt: now,
    updatedAt: now,
  };
  state.goals.push(created);
  persist();
  return clone(created);
}

export function deleteGoal(goalId) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权删除目标');
  const goal = state.goals.find((g) => g.id === goalId && g.childId === session.childId);
  if (!goal) return;
  const removedTaskIds = state.tasks.filter((t) => t.goalId === goalId).map((t) => t.id);
  state.goals = state.goals.filter((g) => g.id !== goalId);
  state.tasks = state.tasks.filter((t) => t.goalId !== goalId);
  state.feedback = state.feedback.filter((f) => !removedTaskIds.includes(f.taskId));
  persist();
}

export function saveTask(task) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权编辑家庭任务');
  const goal = state.goals.find((g) => g.id === task.goalId && g.childId === session.childId);
  if (!goal) throw new Error('请先选择一个阶段目标');

  const now = new Date().toISOString();
  const steps = (Array.isArray(task.steps) ? task.steps : String(task.steps || '').split('\n'))
    .map((s) => String(s).trim())
    .filter(Boolean)
    .slice(0, 10);
  const fields = {
    goalId: goal.id,
    routine: String(task.routine || '日常').trim().slice(0, 20),
    title: String(task.title || '').trim().slice(0, 100),
    steps,
    script: String(task.script || '').trim().slice(0, 300),
    observe: String(task.observe || '').trim().slice(0, 300),
    status: task.status === 'published' ? 'published' : 'draft',
  };
  if (!fields.title) throw new Error('请填写任务标题');

  if (task.id) {
    const existing = state.tasks.find((t) => t.id === task.id && t.childId === session.childId);
    if (!existing) throw new Error('没有找到这个家庭任务');
    Object.assign(existing, fields, { updatedAt: now });
    persist();
    return clone(existing);
  }

  const created = {
    id: uid('t'),
    childId: session.childId,
    ...fields,
    createdAt: now,
    updatedAt: now,
  };
  state.tasks.push(created);
  persist();
  return clone(created);
}

export function deleteTask(taskId) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权删除家庭任务');
  const task = state.tasks.find((t) => t.id === taskId && t.childId === session.childId);
  if (!task) return;
  state.tasks = state.tasks.filter((t) => t.id !== taskId);
  state.feedback = state.feedback.filter((f) => f.taskId !== taskId);
  persist();
}

export async function decomposeGoalDraft(goalId) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权拆解目标');
  const goal = state.goals.find((g) => g.id === goalId && g.childId === session.childId);
  if (!goal) throw new Error('没有找到这个目标');
  return aiDecomposeGoal({ goal: clone(goal), child: clone(currentChild()) });
}

export async function generateSummaryDraft() {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权生成总结');
  const child = currentChild();
  const goals = state.goals.filter((g) => g.childId === session.childId).map(clone);
  const tasks = state.tasks.filter((t) => t.childId === session.childId).map(enrichTask);
  const feedback = state.feedback.filter((f) => f.childId === session.childId).map(clone);
  const records = state.records
    .filter((r) => r.childId === session.childId && r.shared === true)
    .sort(desc)
    .map(clone);

  const result = await aiSummarizeStage({ child: clone(child), goals, tasks, records, feedback });
  const now = new Date().toISOString();
  state.summaryDraft = {
    text: result.text,
    generatedAt: now,
    updatedAt: now,
    provider: 'mock-template',
  };
  persist();
  return clone(state.summaryDraft);
}

export function saveSummaryDraft(text) {
  const session = requireRole('teacher');
  if (!session) throw new Error('当前角色无权保存总结');
  const now = new Date().toISOString();
  state.summaryDraft = {
    text: String(text || '').slice(0, 12000),
    generatedAt: state.summaryDraft?.generatedAt || now,
    updatedAt: now,
    provider: state.summaryDraft?.provider || 'mock-template',
  };
  persist();
  return clone(state.summaryDraft);
}
