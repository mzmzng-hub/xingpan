import * as api from '../services/api.js';
import { AI_NOTICE } from '../data/content.js';
import {
  icon,
  esc,
  toast,
  openModal,
  confirmDialog,
  navigate,
  formatDateTime,
  formatDate,
  dayLabel,
  scrollToTop,
  copyText,
} from '../utils/dom.js';
import { playAudioById, stopAudio } from '../utils/audioPlayer.js';
import { bindShell, brandHTML } from '../utils/shell.js';

const TABS = [
  { id: 'overview', label: '总览', icon: 'grid', href: '#/teacher' },
  { id: 'goals', label: '阶段目标', icon: 'target', href: '#/teacher/goals' },
  { id: 'records', label: '家长记录', icon: 'notebook', href: '#/teacher/records' },
  { id: 'summary', label: '阶段总结', icon: 'clipboard', href: '#/teacher/summary' },
];

const FEEDBACK_LABEL = { tried: '试过了', hard: '有点难', not_yet: '还没试' };
const GOAL_AREAS = ['沟通表达', '情绪与调节', '生活自理', '社会交往', '兴趣与创造', '其他'];

const view = {
  recordsMode: 'scenario',
  lastRouteKey: '',
};

function teacherShell(active, content, space) {
  const tabs = TABS.map(
    (tab) =>
      `<a class="nav-tab ${active === tab.id ? 'is-active' : ''}" href="${tab.href}" ${active === tab.id ? 'aria-current="page"' : ''}>${icon(tab.icon)}<span>${tab.label}</span></a>`,
  ).join('');
  const mobile = TABS.map(
    (tab) =>
      `<a class="mobile-nav-item ${active === tab.id ? 'is-active' : ''}" href="${tab.href}" ${active === tab.id ? 'aria-current="page"' : ''}>${icon(tab.icon)}<span>${tab.label}</span></a>`,
  ).join('');
  return `
    <div class="app-shell adult-shell" data-role="teacher">
      <header class="topbar">
        <div class="topbar-inner">
          ${brandHTML('#/teacher')}
          <nav class="nav-tabs" aria-label="教师端导航">${tabs}</nav>
          <div class="topbar-actions">
            <span class="role-pill">${icon('clipboard')}<span>教师端 · ${esc(space.teacher.name)}</span></span>
            <button class="icon-btn" type="button" data-open-settings aria-label="字体与显示设置" title="字体与显示设置">${icon('type')}</button>
            <button class="btn btn-ghost btn-sm" type="button" data-switch-role>${icon('switch')}<span>切换角色</span></button>
          </div>
        </div>
      </header>
      <main id="main" class="page">${content}</main>
      <nav class="mobile-nav" aria-label="教师端底部导航">${mobile}</nav>
    </div>`;
}

function pageHeader(eyebrowIcon, eyebrow, title, lead, extra = '') {
  return `
    <header class="page-header">
      <div>
        <p class="eyebrow">${icon(eyebrowIcon)} ${esc(eyebrow)}</p>
        <h1>${esc(title)}</h1>
        ${lead ? `<p class="page-lead">${esc(lead)}</p>` : ''}
      </div>
      ${extra ? `<div class="page-header-actions">${extra}</div>` : ''}
    </header>`;
}

/* ------------------------------------------------------------------ */
/* 总览                                                                */
/* ------------------------------------------------------------------ */

function overviewHTML(space) {
  const child = space.child;
  const published = space.tasks.filter((t) => t.status === 'published');
  const feedbackCount = published.filter((t) => t.feedback).length;
  const activeGoals = space.goals.filter((g) => g.status !== 'archived');
  const recentRecords = space.records.slice(0, 3);

  return `
    <section class="teacher-overview">
      <header class="page-header teacher-hero">
        <div>
          <p class="eyebrow">${icon('users')} ${esc(space.teacher.className)} · 个案总览</p>
          <h1>${esc(child.name)}</h1>
          <p class="page-lead">${esc(child.age)} · 虚构演示资料</p>
        </div>
        <div class="page-header-actions">
          <a class="btn btn-secondary" href="#/teacher/summary">${icon('clipboard')}<span>生成阶段总结草稿</span></a>
          <a class="btn btn-primary" href="#/teacher/goals">${icon('target')}<span>设置阶段目标</span></a>
        </div>
      </header>

      <div class="stat-row">
        <div class="stat-card">
          <span class="stat-icon tone-sage">${icon('target')}</span>
          <div><strong>${activeGoals.length}</strong><span>进行中的阶段目标</span></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon tone-clay">${icon('home')}</span>
          <div><strong>${published.length}</strong><span>已发布的家庭任务</span></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon tone-sky">${icon('notebook')}</span>
          <div><strong>${space.records.length}</strong><span>家长主动分享的记录</span></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon tone-sand">${icon('message')}</span>
          <div><strong>${feedbackCount}</strong><span>有反馈的家庭任务</span></div>
        </div>
      </div>

      <div class="overview-grid">
        <section class="card profile-card">
          <div class="profile-head">
            <span class="avatar avatar-lg tone-${child.tone}">${esc(child.avatarText)}</span>
            <div>
              <h2>${esc(child.name)}</h2>
              <p>${esc(child.age)} · ${esc(child.className)}</p>
            </div>
            <span class="demo-chip">${icon('info')} 虚构演示</span>
          </div>
          <div class="profile-section">
            <span class="field-label">${icon('star')} 优势与兴趣</span>
            <div class="chip-row">${child.strengths.map((s) => `<span class="tag-static">${esc(s)}</span>`).join('')}</div>
          </div>
          <div class="profile-section">
            <span class="field-label">${icon('message')} 沟通方式</span>
            <p>${esc(child.communication)}</p>
          </div>
          <div class="profile-section">
            <span class="field-label">${icon('heart')} 支持需求</span>
            <p>${esc(child.supportNeeds)}</p>
          </div>
          <div class="profile-section">
            <span class="field-label">${icon('notebook')} 老师备注</span>
            <p>${esc(child.notes)}</p>
          </div>
        </section>

        <div class="overview-side">
          <section class="card">
            <div class="card-head">
              <div>
                <p class="eyebrow">这周的家庭任务</p>
                <h2 class="card-title">家长端的“小目标”</h2>
              </div>
              <a class="link-btn" href="#/teacher/goals">管理任务 ${icon('arrowRight')}</a>
            </div>
            ${
              published.length
                ? `<div class="overview-task-list">
                    ${published
                      .slice(0, 4)
                      .map(
                        (t) => `
                      <div class="overview-task">
                        <div class="overview-task-main">
                          <span class="badge badge-routine">${esc(t.routine)}</span>
                          <span class="overview-task-title">${esc(t.title)}</span>
                        </div>
                        ${t.feedback ? `<span class="badge badge-feedback">${FEEDBACK_LABEL[t.feedback.response]}</span>` : `<span class="badge badge-quiet">暂未反馈</span>`}
                      </div>`,
                      )
                      .join('')}
                  </div>`
                : `<div class="empty-state empty-state-sm">${icon('home')}<p>还没有发布家庭任务。去“阶段目标”把一个目标拆成生活里的小步骤。</p></div>`
            }
          </section>

          <section class="card">
            <div class="card-head">
              <div>
                <p class="eyebrow">家长主动分享的</p>
                <h2 class="card-title">最近的家庭观察</h2>
              </div>
              <a class="link-btn" href="#/teacher/records">查看全部 ${icon('arrowRight')}</a>
            </div>
            ${
              recentRecords.length
                ? `<div class="overview-record-list">
                    ${recentRecords
                      .map(
                        (r) => `
                      <div class="overview-record">
                        <div class="overview-record-head">
                          <span class="scenario-badge tone-${r.scenario?.tone || 'ink'}">${icon(r.scenario?.icon || 'notebook')}<span>${esc(r.scenario?.title || '观察')}</span></span>
                          <span class="record-time">${dayLabel(r.createdAt)}</span>
                        </div>
                        <p>${esc((r.text || '').slice(0, 64))}${(r.text || '').length > 64 ? '…' : ''}</p>
                      </div>`,
                      )
                      .join('')}
                  </div>`
                : `<div class="empty-state empty-state-sm">${icon('lock')}<p>还没有家长分享的记录。家长只会在主动选择“保存并分享”后，才会出现在这里。</p></div>`
            }
          </section>
        </div>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* 阶段目标与家庭任务                                                   */
/* ------------------------------------------------------------------ */

function taskRowHTML(t) {
  const published = t.status === 'published';
  return `
    <div class="teacher-task-row ${published ? 'is-published' : 'is-draft'}">
      <div class="teacher-task-main">
        <div class="teacher-task-meta">
          <span class="badge badge-routine">${icon('home')} ${esc(t.routine)}</span>
          <span class="task-status ${published ? 'is-published' : 'is-draft'}">${published ? '已发布' : '草稿'}</span>
          ${t.feedback ? `<span class="badge badge-feedback">家长反馈：${FEEDBACK_LABEL[t.feedback.response]}</span>` : published ? `<span class="badge badge-quiet">家长暂未反馈</span>` : ''}
        </div>
        <h3>${esc(t.title)}</h3>
        ${t.script ? `<p class="teacher-task-script">${icon('message')}<span>${esc(t.script)}</span></p>` : ''}
        ${t.steps?.length ? `<ol class="teacher-task-steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
      </div>
      <div class="teacher-task-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-edit-task="${t.id}">${icon('edit')}<span>编辑</span></button>
        ${!published ? `<button class="btn btn-primary btn-sm" type="button" data-publish-task="${t.id}">${icon('share')}<span>发布给家长</span></button>` : ''}
        <button class="btn btn-ghost btn-sm" type="button" data-delete-task="${t.id}">${icon('trash')}<span>移除</span></button>
      </div>
    </div>`;
}

function goalsHTML(space) {
  const tasksByGoal = (goalId) => space.tasks.filter((t) => t.goalId === goalId);
  return `
    <section class="teacher-goals">
      ${pageHeader(
        'target',
        '阶段目标',
        '阶段目标与家庭任务',
        '目标可以随时修改。把目标拆成家庭生活里可以做的一小步，再由家长自愿尝试和反馈。',
        `<button class="btn btn-primary" type="button" data-new-goal>${icon('plus')}<span>新增阶段目标</span></button>`,
      )}
      ${
        space.goals.length
          ? `<div class="goal-list">
              ${space.goals
                .map((g) => {
                  const linked = tasksByGoal(g.id);
                  return `
                    <article class="goal-card">
                      <div class="goal-head">
                        <span class="badge badge-area">${esc(g.area)}</span>
                        <div class="goal-actions">
                          <button class="btn btn-ghost btn-sm" type="button" data-edit-goal="${g.id}">${icon('edit')}<span>编辑</span></button>
                          <button class="btn btn-ghost btn-sm" type="button" data-delete-goal="${g.id}">${icon('trash')}<span>移除</span></button>
                        </div>
                      </div>
                      <h2 class="goal-title">${esc(g.title)}</h2>
                      ${g.description ? `<p class="goal-desc">${esc(g.description)}</p>` : ''}
                      <div class="goal-criteria">
                        <span class="field-label">${icon('eye')} 我们怎样知道有进步</span>
                        <p>${esc(g.criteria || '暂未填写。可以写得更具体、可观察，不追求完美。')}</p>
                      </div>
                      <div class="goal-meta">
                        <span>${icon('calendar')} ${esc(g.cycle || '本阶段 · 4 周')}</span>
                        <span>${icon('clock')} 最近更新 ${formatDate(g.updatedAt)}</span>
                      </div>
                      <div class="goal-tasks">
                        <div class="goal-tasks-head">
                          <span class="field-label">家庭生活任务（${linked.length}）</span>
                          <button class="btn btn-primary btn-sm" type="button" data-decompose-goal="${g.id}">${icon('wand')}<span>拆解为家庭任务</span></button>
                        </div>
                        ${
                          linked.length
                            ? `<div class="teacher-task-list">${linked.map(taskRowHTML).join('')}</div>`
                            : `<p class="task-empty">还没有家庭任务。点“拆解为家庭任务”，AI 会起草初稿，你可以修改后再发布。</p>`
                        }
                      </div>
                    </article>`;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">${icon('target')}<h2>还没有阶段目标</h2><p>先写下一个这个阶段最想支持的方向，再把它拆成家庭生活里的小步骤。</p><button class="btn btn-primary" type="button" data-new-goal>${icon('plus')}<span>新增阶段目标</span></button></div>`
      }
    </section>`;
}

function goalModal(goal, space, refresh) {
  const isEdit = Boolean(goal);
  const body = `
    <form class="form-stack" id="goal-form">
      <div class="field-block">
        <label class="field-label" for="goal-area">领域</label>
        <select id="goal-area" class="select">
          ${GOAL_AREAS.map((a) => `<option ${goal?.area === a ? 'selected' : ''}>${a}</option>`).join('')}
        </select>
      </div>
      <div class="field-block">
        <label class="field-label" for="goal-title">目标标题</label>
        <input id="goal-title" class="input" type="text" required maxlength="80" value="${esc(goal?.title || '')}" placeholder="例如：在需要帮助时，能主动表达" autocomplete="off" />
      </div>
      <div class="field-block">
        <label class="field-label" for="goal-desc">具体描述 <small>可选</small></label>
        <textarea id="goal-desc" class="textarea" rows="3" maxlength="600" placeholder="在什么生活情境里，孩子可以做什么？">${esc(goal?.description || '')}</textarea>
      </div>
      <div class="field-block">
        <label class="field-label" for="goal-criteria">我们怎样知道有进步 <small>写得具体、可观察</small></label>
        <textarea id="goal-criteria" class="textarea" rows="3" maxlength="600" placeholder="不追求完美，也不是唯一指标。">${esc(goal?.criteria || '')}</textarea>
      </div>
      <div class="field-block">
        <label class="field-label" for="goal-cycle">周期</label>
        <input id="goal-cycle" class="input" type="text" maxlength="40" value="${esc(goal?.cycle || '本阶段 · 4 周')}" autocomplete="off" />
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" data-modal-cancel>取消</button>
        <button class="btn btn-primary" type="submit">${icon('check')}<span>${isEdit ? '保存修改' : '添加目标'}</span></button>
      </div>
    </form>`;
  openModal({
    title: isEdit ? '编辑阶段目标' : '新增阶段目标',
    subtitle: '目标可以随时回来修改，不需要一次写得完美。',
    body,
    size: 'modal-md',
    onMount(el, close) {
      el.querySelector('[data-modal-cancel]')?.addEventListener('click', close);
      el.querySelector('#goal-form')?.addEventListener('submit', (event) => {
        event.preventDefault();
        try {
          api.saveGoal({
            id: goal?.id,
            area: el.querySelector('#goal-area').value,
            title: el.querySelector('#goal-title').value,
            description: el.querySelector('#goal-desc').value,
            criteria: el.querySelector('#goal-criteria').value,
            cycle: el.querySelector('#goal-cycle').value,
            status: goal?.status || 'active',
          });
          close();
          toast(isEdit ? '目标已更新。' : '已添加阶段目标。', 'success');
          refresh();
        } catch (error) {
          toast(error?.message || '保存没有成功。', 'warn');
        }
      });
    },
  });
}

function taskFormHTML(task, index, { manual = false } = {}) {
  const routines = ['吃饭', '洗漱', '早餐', '出门', '睡前', '玩耍', '情绪时刻', '日常'];
  const currentRoutine = task.routine || '日常';
  const options = [...new Set([currentRoutine, ...routines])];
  const stepsText = Array.isArray(task.steps) ? task.steps.join('\n') : task.steps || '';
  return `
    <div class="draft-task">
      <div class="draft-task-head">
        <span class="draft-task-num">${index}</span>
        <span class="badge badge-ai">${icon(manual ? 'edit' : 'sparkles')}<span>${manual ? '手动填写 · 可修改' : 'AI 初稿 · 可修改'}</span></span>
      </div>
      <div class="form-grid-2">
        <div class="field-block">
          <label class="field-label">生活场景</label>
          <select class="select" data-field="routine">
            ${options.map((o) => `<option ${o === currentRoutine ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
        </div>
        <div class="field-block">
          <label class="field-label">任务标题</label>
          <input class="input" type="text" data-field="title" maxlength="100" value="${esc(task.title || '')}" placeholder="在生活里能做的一小步" autocomplete="off" />
        </div>
      </div>
      <div class="field-block">
        <label class="field-label">可以这样做 <small>每行一步</small></label>
        <textarea class="textarea" rows="4" data-field="steps" placeholder="每行写一步，例如：把图片卡放在餐桌旁">${esc(stepsText)}</textarea>
      </div>
      <div class="field-block">
        <label class="field-label">家长可以这样说 <small>可选</small></label>
        <input class="input" type="text" data-field="script" maxlength="300" value="${esc(task.script || '')}" placeholder="例如：“你想先穿鞋，还是先背包？”" autocomplete="off" />
      </div>
      <div class="field-block">
        <label class="field-label">可以留意 <small>可选</small></label>
        <input class="input" type="text" data-field="observe" maxlength="300" value="${esc(task.observe || '')}" placeholder="观察孩子更常用什么方式表达" autocomplete="off" />
      </div>
      <div class="draft-task-actions">
        <button class="btn btn-primary" type="button" data-save-task="published">${icon('share')}<span>保存并发布给家长</span></button>
        <button class="btn btn-secondary" type="button" data-save-task="draft">${icon('notebook')}<span>存为草稿</span></button>
        <button class="btn btn-ghost" type="button" data-remove-draft>${icon('trash')}<span>不要这个</span></button>
      </div>
    </div>`;
}

function wireTaskForm(formEl, { goalId, taskId = null, refresh, onSaved, onRemoved, hideRemove = false }) {
  const read = () => ({
    routine: formEl.querySelector('[data-field="routine"]')?.value || '日常',
    title: (formEl.querySelector('[data-field="title"]')?.value || '').trim(),
    steps: (formEl.querySelector('[data-field="steps"]')?.value || '').split('\n').map((s) => s.trim()).filter(Boolean),
    script: (formEl.querySelector('[data-field="script"]')?.value || '').trim(),
    observe: (formEl.querySelector('[data-field="observe"]')?.value || '').trim(),
  });

  if (hideRemove) {
    formEl.querySelector('[data-remove-draft]')?.remove();
  }

  formEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.matches('[data-save-task]')) {
      const status = btn.getAttribute('data-save-task') === 'published' ? 'published' : 'draft';
      const data = read();
      if (!data.title) {
        toast('请先填写任务标题。');
        formEl.querySelector('[data-field="title"]')?.focus();
        return;
      }
      try {
        api.saveTask({
          id: taskId,
          goalId,
          routine: data.routine,
          title: data.title,
          steps: data.steps,
          script: data.script,
          observe: data.observe,
          status,
        });
        toast(status === 'published' ? '任务已保存并发布给家长。' : '任务已保存为草稿。', 'success');
        refresh();
        onSaved?.();
      } catch (error) {
        toast(error?.message || '保存没有成功。', 'warn');
      }
    }
    if (btn.matches('[data-remove-draft]')) {
      onRemoved?.();
    }
  });
}

function decomposeModal(goal, refresh) {
  const body = `
    <div class="decompose-modal">
      <div class="ai-note">${icon('sparkles')}<span>${esc(AI_NOTICE)} 以下任务是按目标方向起草的初稿，请按孩子的实际情况修改后再发布。</span></div>
      <div class="decompose-goal-ref">
        <span class="field-label">正在拆解的目标</span>
        <p><strong>${esc(goal.title)}</strong></p>
      </div>
      <div id="decompose-list" class="draft-task-list">
        <div class="decompose-loading">${icon('sparkles')}<span>正在把目标拆成生活里的小任务…</span></div>
      </div>
      <div class="decompose-foot">
        <button class="btn btn-secondary" type="button" data-add-blank-task>${icon('plus')}<span>手动添加一个任务</span></button>
        <span class="field-hint">发布后会立即出现在家长端首页；可以只发布其中一个。</span>
      </div>
    </div>`;

  openModal({
    title: '拆解为家庭生活任务',
    subtitle: '把目标放进吃饭、洗漱、出门、睡前这些真实生活里。',
    body,
    size: 'modal-lg',
    onMount(el, close) {
      const list = el.querySelector('#decompose-list');
      let counter = 0;

      const attach = (draft, manual = false) => {
        counter += 1;
        const holder = document.createElement('div');
        holder.innerHTML = taskFormHTML(draft, counter, { manual });
        const formEl = holder.firstElementChild;
        list.appendChild(formEl);
        wireTaskForm(formEl, {
          goalId: goal.id,
          refresh,
          onSaved() {
            formEl.remove();
            if (!list.querySelector('.draft-task')) close();
          },
          onRemoved() {
            formEl.remove();
            if (!list.querySelector('.draft-task')) close();
          },
        });
      };

      api
        .decomposeGoalDraft(goal.id)
        .then((res) => {
          list.innerHTML = '';
          const note = el.querySelector('.ai-note span');
          if (note && res.notice) note.textContent = res.notice;
          if (!res.tasks?.length) {
            list.innerHTML = `<div class="empty-state empty-state-sm">${icon('wand')}<p>这次没有起草出任务，可以手动添加一个。</p></div>`;
          }
          (res.tasks || []).forEach((t) => attach(t));
        })
        .catch((error) => {
          list.innerHTML = `<div class="empty-state empty-state-sm">${icon('alert')}<p>起草没有成功：${esc(error?.message || '请稍后再试')}</p></div>`;
        });

      el.querySelector('[data-add-blank-task]')?.addEventListener('click', () => {
        if (list.querySelector('.decompose-loading')) return;
        attach({ routine: '日常', title: '', steps: [], script: '', observe: '' }, true);
        el.querySelector('.modal-body')?.scrollTo({ top: 999999, behavior: 'smooth' });
      });
    },
  });
}

function taskEditModal(task, refresh) {
  const holder = document.createElement('div');
  holder.innerHTML = taskFormHTML(task, 1, { manual: true });
  const formEl = holder.firstElementChild;
  const body = `
    <div class="task-edit-modal">
      ${task.status === 'published' ? `<p class="draft-task-note">${icon('info')} 这是已发布的任务。保存修改后会保持发布；如果选“存为草稿”，会暂时从家长端撤下。</p>` : ''}
      <div id="task-edit-slot"></div>
    </div>`;
  openModal({
    title: '编辑家庭任务',
    subtitle: '修改会同步到家长端（已发布的任务）。',
    body,
    size: 'modal-lg',
    onMount(el, close) {
      el.querySelector('#task-edit-slot').appendChild(formEl);
      wireTaskForm(formEl, {
        goalId: task.goalId,
        taskId: task.id,
        refresh,
        hideRemove: true,
        onSaved: close,
      });
    },
  });
}

function renderGoals(root, space) {
  const content = goalsHTML(space);
  root.innerHTML = teacherShell('goals', content, space);
  bindShell(root);
  const section = root.querySelector('.teacher-goals');
  const refresh = () => renderTeacher(root, ['goals']);

  section?.addEventListener('click', async (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.matches('[data-new-goal]')) {
      goalModal(null, space, refresh);
      return;
    }
    const editGoalId = btn.getAttribute('data-edit-goal');
    if (editGoalId) {
      const goal = space.goals.find((g) => g.id === editGoalId);
      if (goal) goalModal(goal, space, refresh);
      return;
    }
    const deleteGoalId = btn.getAttribute('data-delete-goal');
    if (deleteGoalId) {
      const goal = space.goals.find((g) => g.id === deleteGoalId);
      const count = space.tasks.filter((t) => t.goalId === deleteGoalId).length;
      const ok = await confirmDialog({
        title: '移除这个阶段目标？',
        message: count ? `「${goal?.title || ''}」关联的 ${count} 个家庭任务和家长反馈也会一起移除，且无法恢复。` : `「${goal?.title || ''}」移除后无法恢复。`,
        confirmText: '移除',
        danger: true,
      });
      if (!ok) return;
      api.deleteGoal(deleteGoalId);
      toast('阶段目标已移除。');
      refresh();
      return;
    }
    const decomposeId = btn.getAttribute('data-decompose-goal');
    if (decomposeId) {
      const goal = space.goals.find((g) => g.id === decomposeId);
      if (goal) decomposeModal(goal, refresh);
      return;
    }
    const editTaskId = btn.getAttribute('data-edit-task');
    if (editTaskId) {
      const task = space.tasks.find((t) => t.id === editTaskId);
      if (task) taskEditModal(task, refresh);
      return;
    }
    const publishId = btn.getAttribute('data-publish-task');
    if (publishId) {
      const task = space.tasks.find((t) => t.id === publishId);
      if (!task) return;
      try {
        api.saveTask({ ...task, status: 'published' });
        toast('任务已发布，家长端现在可以看到。', 'success');
        refresh();
      } catch (error) {
        toast(error?.message || '发布没有成功。', 'warn');
      }
      return;
    }
    const deleteTaskId = btn.getAttribute('data-delete-task');
    if (deleteTaskId) {
      const task = space.tasks.find((t) => t.id === deleteTaskId);
      const ok = await confirmDialog({
        title: '移除这个家庭任务？',
        message: `「${task?.title || ''}」及其家长反馈会被移除，家长端也不再显示。`,
        confirmText: '移除',
        danger: true,
      });
      if (!ok) return;
      api.deleteTask(deleteTaskId);
      toast('家庭任务已移除。');
      refresh();
    }
  });
}

/* ------------------------------------------------------------------ */
/* 家长记录                                                            */
/* ------------------------------------------------------------------ */

function teacherRecordCardHTML(record, { showDateTime = true } = {}) {
  const sc = record.scenario;
  return `
    <article class="teacher-record-card">
      <div class="record-head">
        <div class="record-head-left">
          <span class="scenario-badge tone-${sc?.tone || 'ink'}">${icon(sc?.icon || 'notebook')}<span>${esc(sc?.title || '观察')}</span></span>
          <span class="record-time">${formatDateTime(record.createdAt)}</span>
        </div>
        <span class="badge badge-shared">${icon('share')}<span>家长主动分享</span></span>
      </div>
      <h3 class="record-title">${esc(record.title)}</h3>
      ${record.tags?.length ? `<div class="record-tags">${record.tags.map((t) => `<span class="tag-static">${esc(t)}</span>`).join('')}</div>` : ''}
      ${
        record.text
          ? `<p class="record-text">${esc(record.text)}</p>`
          : `<p class="record-text is-empty">${record.audioId ? '家长没有填写文字，只留下了语音。' : '家长只记录了关键词。'}</p>`
      }
      <div class="record-tools">
        ${record.audioId ? `<button class="btn btn-secondary btn-sm" type="button" data-play-audio="${esc(record.audioId)}">${icon('play')}<span>播放家长语音</span></button>` : ''}
        <details class="record-organized">
          <summary>查看自动整理后的版本</summary>
          <pre>${esc(record.organized)}</pre>
        </details>
      </div>
    </article>`;
}

function groupByScenario(records, scenarios) {
  const map = new Map();
  for (const r of records) {
    if (!map.has(r.scenarioId)) map.set(r.scenarioId, []);
    map.get(r.scenarioId).push(r);
  }
  return [...map.entries()]
    .map(([sid, list]) => {
      const scenario = scenarios.find((s) => s.id === sid) || { id: sid, title: '其他', icon: 'notebook', tone: 'ink', short: '' };
      const sorted = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const tagCount = new Map();
      for (const r of sorted) for (const tag of r.tags || []) tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
      const topTags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => t);
      const newest = sorted[0]?.createdAt;
      const oldest = sorted[sorted.length - 1]?.createdAt;
      return { scenario, records: sorted, topTags, newest, oldest };
    })
    .sort((a, b) => new Date(b.newest) - new Date(a.newest));
}

function recordsHTML(space) {
  const records = space.records;
  const scenarioGroups = groupByScenario(records, space.scenarios);
  const mode = view.recordsMode;

  const timeline = () => {
    const groups = new Map();
    for (const r of records) {
      const label = dayLabel(r.createdAt);
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(r);
    }
    return [...groups.entries()]
      .map(
        ([label, list]) => `
        <section class="timeline-group">
          <h2 class="timeline-day">${esc(label)}</h2>
          <div class="record-list">${list.map((r) => teacherRecordCardHTML(r)).join('')}</div>
        </section>`,
      )
      .join('');
  };

  const byScenario = () =>
    scenarioGroups
      .map(({ scenario, records: list, topTags }) => {
        const safeRange = list.length > 1 ? `${dayLabel(list[list.length - 1].createdAt)} — ${dayLabel(list[0].createdAt)}` : dayLabel(list[0].createdAt);
        return `
          <section class="scenario-group tone-${scenario.tone}">
            <header class="scenario-group-head">
              <div class="scenario-group-title">
                <span class="scenario-icon">${icon(scenario.icon)}</span>
                <div>
                  <h2>${esc(scenario.title)}</h2>
                  <p>${esc(scenario.short || '')}</p>
                </div>
              </div>
              <span class="group-count">${list.length} 条分享</span>
            </header>
            <div class="scenario-summary">
              ${icon('sparkles')}
              <p><strong>按关键词自动整理：</strong>共 ${list.length} 条家长分享（${esc(safeRange)}）${topTags.length ? `；常出现的关键词：${topTags.map(esc).join('、')}` : ''}。仅汇总家长主动分享的内容，供了解家庭场景时参考。</p>
            </div>
            <div class="record-list">${list.map((r) => teacherRecordCardHTML(r)).join('')}</div>
          </section>`;
      })
      .join('');

  return `
    <section class="teacher-records">
      ${pageHeader(
        'notebook',
        '家长记录',
        '家长主动分享的记录',
        '这里只会出现家长主动选择“保存并分享”的内容。未分享的记录、儿童端的自由创作不会出现在老师端。',
      )}
      <div class="records-toolbar">
        <div class="segmented" role="tablist" aria-label="查看方式">
          <button class="segmented-btn ${mode === 'scenario' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'scenario'}" data-records-mode="scenario">${icon('layers')}<span>按生活场景整理</span></button>
          <button class="segmented-btn ${mode === 'timeline' ? 'is-active' : ''}" type="button" role="tab" aria-selected="${mode === 'timeline'}" data-records-mode="timeline">${icon('clock')}<span>按时间查看</span></button>
        </div>
        <span class="toolbar-note">${icon('lock')} 共 ${records.length} 条已分享记录</span>
      </div>
      ${
        records.length
          ? mode === 'scenario'
            ? `<div class="scenario-groups">${byScenario()}</div>`
            : `<div class="timeline">${timeline()}</div>`
          : `<div class="empty-state">${icon('lock')}<h2>还没有家长分享的记录</h2><p>当家长在家长端写完观察记录，并选择“保存并分享给老师”后，会出现在这里。</p></div>`
      }
    </section>`;
}

function renderRecords(root, space) {
  root.innerHTML = teacherShell('records', recordsHTML(space), space);
  bindShell(root);
  const section = root.querySelector('.teacher-records');
  section?.addEventListener('click', (event) => {
    const modeBtn = event.target.closest('[data-records-mode]');
    if (modeBtn) {
      view.recordsMode = modeBtn.getAttribute('data-records-mode') === 'timeline' ? 'timeline' : 'scenario';
      renderTeacher(root, ['records']);
      return;
    }
    const playBtn = event.target.closest('[data-play-audio]');
    if (playBtn) {
      playAudioById(playBtn.getAttribute('data-play-audio'));
    }
  });
}

/* ------------------------------------------------------------------ */
/* 阶段总结草稿                                                        */
/* ------------------------------------------------------------------ */

function summaryHTML(space) {
  const draft = space.summaryDraft;
  const publishedTasks = space.tasks.filter((t) => t.status === 'published');
  const feedbackCount = publishedTasks.filter((t) => t.feedback).length;
  const statsLine = `${space.goals.length} 个阶段目标 · ${publishedTasks.length} 个已发布家庭任务（${feedbackCount} 条反馈）· ${space.records.length} 条家长分享记录`;

  const aside = `
    <aside class="summary-aside">
      <div class="card info-card">
        <h3>${icon('shield')} 权限与边界</h3>
        <p>只使用家长主动分享的 ${space.records.length} 条记录、任务反馈和阶段目标；不会读取家长未分享的记录，也不会读取儿童端的自由创作。</p>
      </div>
      <div class="card info-card">
        <h3>${icon('sparkles')} AI 到底做了什么</h3>
        <p>当前为演示版模板生成（mock-template）。接入真实模型后仍会保留“AI 辅助草稿”标签，只做整理与措辞辅助，不替代老师的专业判断，不做诊断或疗效承诺。</p>
      </div>
      <div class="card info-card">
        <h3>${icon('list')} 发给家长前，建议核对</h3>
        <ul>
          <li>是否遗漏了孩子在教室里的重要表现？</li>
          <li>有没有过于绝对或标签化的表述？</li>
          <li>下一步建议是否足够小、在家里真的能做？</li>
        </ul>
      </div>
    </aside>`;

  if (!draft) {
    return `
      <section class="teacher-summary">
        ${pageHeader(
          'clipboard',
          '阶段总结',
          '把这一阶段，整理成一份草稿',
          '把目标、家长分享的观察和任务反馈整理成初稿，再由你修改成自己的话。',
        )}
        <div class="ai-note">${icon('sparkles')}<span>${esc(AI_NOTICE)} 草稿会明确标注为 AI 辅助内容，需要老师核对修改后再使用。</span></div>
        <div class="summary-empty card">
          <span class="summary-empty-icon">${icon('clipboard')}</span>
          <h2>还没有阶段总结草稿</h2>
          <p class="summary-stats">${icon('layers')} 将使用：${esc(statsLine)}</p>
          <p class="muted">草稿会按“目标回顾 / 家庭场景观察 / 孩子的表达与选择 / 任务反馈 / 下一步方向 / 待确认问题”整理，生成后可以随意修改。</p>
          <button class="btn btn-primary btn-lg" type="button" data-generate-summary>${icon('sparkles')}<span>生成阶段总结草稿</span></button>
        </div>
        <p class="disclaimer">${icon('info')}<span>草稿只基于已分享的数据，不代表完整评估。最终判断请以老师日常观察和多专业团队意见为准。</span></p>
      </section>`;
  }

  return `
    <section class="teacher-summary">
      ${pageHeader(
        'clipboard',
        '阶段总结',
        '阶段总结草稿',
        '草稿已整理好，你可以直接修改。所有改动只保存在当前浏览器。',
        `<button class="btn btn-ghost" type="button" data-back-to-goals>${icon('target')}<span>回到阶段目标</span></button>`,
      )}
      <div class="ai-note">${icon('sparkles')}<span>${esc(AI_NOTICE)} 草稿仅基于家长主动分享的记录与任务反馈，需老师核对后使用。</span></div>
      <div class="summary-layout">
        <div class="summary-paper card">
          <div class="summary-paper-head">
            <span class="badge badge-ai">${icon('sparkles')}<span>AI 辅助草稿</span></span>
            <span class="summary-status" id="summary-status">已保存 · ${formatDateTime(draft.updatedAt)}</span>
          </div>
          <textarea id="summary-text" class="summary-textarea" spellcheck="false" aria-label="阶段总结草稿内容">${esc(draft.text)}</textarea>
          <div class="summary-actions">
            <button class="btn btn-primary" type="button" data-save-summary>${icon('check')}<span>保存修改</span></button>
            <button class="btn btn-secondary" type="button" data-copy-summary>${icon('copy')}<span>复制全文</span></button>
            <button class="btn btn-ghost" type="button" data-regenerate-summary>${icon('refresh')}<span>重新生成</span></button>
          </div>
        </div>
        ${aside}
      </div>
      <p class="disclaimer">${icon('info')}<span>草稿只基于已分享的数据，不代表完整评估。最终判断请以老师日常观察和多专业团队意见为准。</span></p>
    </section>`;
}

function renderSummary(root, space) {
  root.innerHTML = teacherShell('summary', summaryHTML(space), space);
  bindShell(root);
  const section = root.querySelector('.teacher-summary');
  const refresh = () => renderTeacher(root, ['summary']);

  section?.addEventListener('click', async (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;

    if (btn.matches('[data-back-to-goals]')) {
      navigate('teacher/goals');
      return;
    }

    if (btn.matches('[data-generate-summary]') || btn.matches('[data-regenerate-summary]')) {
      if (btn.matches('[data-regenerate-summary]')) {
        const ok = await confirmDialog({
          title: '重新生成草稿？',
          message: '重新生成会覆盖你刚才手动修改过的内容，确定继续吗？',
          confirmText: '重新生成',
          danger: true,
        });
        if (!ok) return;
      }
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>正在整理…</span>`;
      try {
        await api.generateSummaryDraft();
        toast('阶段总结草稿已生成，记得核对修改。', 'success');
        refresh();
      } catch (error) {
        toast(error?.message || '生成没有成功，请再试一次。', 'warn');
        btn.disabled = false;
      }
      return;
    }

    const textarea = section.querySelector('#summary-text');
    if (!textarea) return;

    if (btn.matches('[data-save-summary]')) {
      try {
        const saved = api.saveSummaryDraft(textarea.value);
        const status = section.querySelector('#summary-status');
        if (status) status.textContent = `已保存 · ${formatDateTime(saved.updatedAt)}`;
        toast('草稿已保存。', 'success');
      } catch (error) {
        toast(error?.message || '保存没有成功。', 'warn');
      }
      return;
    }

    if (btn.matches('[data-copy-summary]')) {
      const ok = await copyText(textarea.value);
      toast(ok ? '已复制全文，可以粘贴到文档或消息里。' : '复制没有成功，可以手动全选复制。', ok ? 'success' : 'warn');
    }
  });

  const textarea = section?.querySelector('#summary-text');
  textarea?.addEventListener('input', () => {
    const status = section.querySelector('#summary-status');
    if (status) status.textContent = '有未保存的修改…';
  });

  // 权限说明：阻止选中 textarea 之外的意外提交等不需要额外处理
  return;
}

/* ------------------------------------------------------------------ */
/* 入口与清理                                                          */
/* ------------------------------------------------------------------ */

export function cleanupTeacher() {
  stopAudio();
}

export function renderTeacher(root, parts = [], options = {}) {
  const space = api.getTeacherSpace();
  const sub = ['overview', 'goals', 'records', 'summary'].includes(parts[0]) ? parts[0] : 'overview';
  const routeKey = sub;
  const sameRoute = view.lastRouteKey === routeKey;
  view.lastRouteKey = routeKey;

  if (sub === 'overview') {
    root.innerHTML = teacherShell('overview', overviewHTML(space), space);
    bindShell(root);
    if (!options.keepScroll && !sameRoute) scrollToTop();
    return;
  }
  if (sub === 'goals') {
    renderGoals(root, space);
    if (!options.keepScroll && !sameRoute) scrollToTop();
    return;
  }
  if (sub === 'records') {
    renderRecords(root, space);
    if (!options.keepScroll && !sameRoute) scrollToTop();
    return;
  }
  renderSummary(root, space);
  if (!options.keepScroll && !sameRoute) scrollToTop();
}
