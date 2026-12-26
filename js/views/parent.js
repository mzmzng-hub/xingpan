import * as api from '../services/api.js';
import { createRecorder, formatSeconds } from '../services/recorder.js';
import { stopSpeaking } from '../services/speech.js';
import {
  icon,
  esc,
  toast,
  confirmDialog,
  navigate,
  uid,
  greeting,
  formatDateTime,
  formatDate,
  dayLabel,
  scrollToTop,
} from '../utils/dom.js';
import { playAudioById, stopAudio } from '../utils/audioPlayer.js';
import { bindShell, brandHTML } from '../utils/shell.js';

const TABS = [
  { id: 'home', label: '首页', icon: 'home', href: '#/parent' },
  { id: 'records', label: '我的记录', icon: 'notebook', href: '#/parent/records' },
  { id: 'routines', label: '生活流程', icon: 'image', href: '#/parent/routines' },
];

const FEEDBACK_LABEL = { tried: '试过了', hard: '有点难', not_yet: '还没试' };

const view = {
  draft: null,
  space: null,
};

let activeRecorder = null;

function freshDraft(scenarioId, helpId) {
  return {
    key: `${scenarioId}|${helpId}`,
    scenarioId,
    helpId,
    tags: new Set(),
    text: '',
    recordedBlob: null,
    recordedUrl: null,
    audioSeconds: 0,
    audioState: 'idle',
    open: helpId === 'record',
  };
}

function parentShell(active, content, space) {
  const tabs = TABS.map(
    (tab) =>
      `<a class="nav-tab ${active === tab.id ? 'is-active' : ''}" href="${tab.href}" ${active === tab.id ? 'aria-current="page"' : ''}>${icon(tab.icon)}<span>${tab.label}</span></a>`,
  ).join('');
  const mobile = TABS.map(
    (tab) =>
      `<a class="mobile-nav-item ${active === tab.id ? 'is-active' : ''}" href="${tab.href}" ${active === tab.id ? 'aria-current="page"' : ''}>${icon(tab.icon)}<span>${tab.label}</span></a>`,
  ).join('');
  return `
    <div class="app-shell adult-shell" data-role="parent">
      <header class="topbar">
        <div class="topbar-inner">
          ${brandHTML('#/parent')}
          <nav class="nav-tabs" aria-label="家长端导航">${tabs}</nav>
          <div class="topbar-actions">
            <span class="role-pill">${icon('heart')}<span>家长端 · ${esc(space.parentName)}</span></span>
            <button class="icon-btn" type="button" data-open-settings aria-label="字体与显示设置" title="字体与显示设置">${icon('type')}</button>
            <button class="btn btn-ghost btn-sm" type="button" data-switch-role>${icon('switch')}<span>切换角色</span></button>
          </div>
        </div>
      </header>
      <main id="main" class="page">${content}</main>
      <nav class="mobile-nav" aria-label="家长端底部导航">${mobile}</nav>
    </div>`;
}

function pageHeaderHTML(eyebrowIcon, eyebrow, title, lead, extra = '') {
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
/* 首页                                                                */
/* ------------------------------------------------------------------ */

function taskCardHTML(task, index) {
  const fb = task.feedback?.response || '';
  return `
    <article class="task-card tone-sage ${index === 0 ? 'is-open' : ''}" data-task-card="${task.id}">
      <div class="task-top">
        <span class="badge badge-routine">${icon('home')} ${esc(task.routine)}</span>
        <span class="task-goal">${esc(task.goalArea)}</span>
      </div>
      <h3 class="task-title">${esc(task.title)}</h3>
      ${task.script ? `<p class="task-script">可以这样说：<span>${esc(task.script)}</span></p>` : ''}
      <button class="link-btn task-toggle" type="button" data-toggle-task aria-expanded="${index === 0}">
        <span class="task-toggle-label">看看怎么做</span>${icon('chevronDown')}
      </button>
      <div class="task-detail">
        ${task.steps?.length ? `<ol class="step-list">${task.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
        ${task.observe ? `<p class="observe-line">${icon('eye')}<span><strong>可以留意：</strong>${esc(task.observe)}</span></p>` : ''}
      </div>
      <div class="task-feedback">
        <div class="task-feedback-row">
          <span class="feedback-label">试过了吗？</span>
          <div class="feedback-btns" role="group" aria-label="反馈家庭任务">
            ${['tried', 'hard', 'not_yet']
              .map(
                (key) => `
              <button class="feedback-btn ${fb === key ? 'is-active' : ''}" type="button" data-task-feedback="${key}" data-task-id="${task.id}" aria-pressed="${fb === key}">
                ${key === 'tried' ? icon('check') : key === 'hard' ? icon('cloudRain') : icon('clock')}
                <span>${FEEDBACK_LABEL[key]}</span>
              </button>`,
              )
              .join('')}
          </div>
        </div>
        <p class="feedback-note" data-feedback-note="${task.id}">
          ${fb ? `已反馈给林老师：${FEEDBACK_LABEL[fb]}` : '反馈会直接同步给林老师，不需要另外写字。'}
        </p>
      </div>
    </article>`;
}

function homeHTML(space) {
  const sharedCount = space.records.filter((r) => r.shared).length;
  return `
    <section class="parent-home">
      <header class="parent-hero">
        <div>
          <p class="eyebrow">${icon('heart')} 家长端 · ${esc(space.parentName)}</p>
          <h1>${greeting()}，${esc(space.parentName)}</h1>
          <p class="page-lead">今天不用做很多。先从此刻最需要的一件小事开始。</p>
        </div>
        <span class="demo-chip">${icon('info')} 虚构演示数据</span>
      </header>

      <div class="parent-grid">
        <div class="parent-main">
          <section class="block">
            <div class="block-head">
              <div>
                <p class="eyebrow">此刻最需要什么</p>
                <h2 class="block-title">现在遇到什么困难？</h2>
              </div>
              <span class="block-note">点一个最像的，不用想得很准确。</span>
            </div>
            <div class="scenario-grid">
              ${space.scenarios
                .map(
                  (sc) => `
                <a class="scenario-card tone-${sc.tone}" href="#/parent/support/${sc.id}">
                  <span class="scenario-icon">${icon(sc.icon)}</span>
                  <span class="scenario-copy">
                    <strong>${esc(sc.title)}</strong>
                    <small>${esc(sc.short)}</small>
                  </span>
                  <span class="scenario-arrow">${icon('arrowRight')}</span>
                </a>`,
                )
                .join('')}
            </div>
          </section>

          <section class="block">
            <div class="block-head">
              <div>
                <p class="eyebrow">小宇自己选的表达</p>
                <h2 class="block-title">小宇最近的表达</h2>
              </div>
              <span class="block-note">不需要追问或评价，知道就好。</span>
            </div>
            ${
              space.moments.length
                ? `<div class="moment-list">
                    ${space.moments
                      .map(
                        (m) => `
                      <div class="moment-item">
                        <span class="moment-quote">${icon('message')}</span>
                        <div>
                          <p class="moment-text">“${esc(m.text)}”</p>
                          <span class="moment-meta">${m.source === 'photo' ? '用图片卡选的' : m.source === 'body' ? '用身体感觉卡选的' : m.source === 'core' ? '用常驻核心词说的' : m.source === 'creative' ? '在创意台选的' : '自己说的'} · ${dayLabel(m.createdAt)} ${formatDateTime(m.createdAt).split(' ')[1] || ''}</span>
                        </div>
                      </div>`,
                      )
                      .join('')}
                  </div>`
                : `<div class="empty-state empty-state-sm">${icon('message')}<p>小宇还没有在儿童端留下表达。等他愿意的时候，那里随时都在。</p></div>`
            }
          </section>
        </div>

        <aside class="parent-side">
          <section class="block side-block task-section">
            <div class="block-head">
              <div>
                <p class="eyebrow">${icon('users')} 来自 ${esc(space.child.teacherName)}</p>
                <h2 class="block-title">这周的家庭小任务</h2>
              </div>
            </div>
            <p class="block-note side-note">选一个想试的时刻就好，不用全部完成。</p>
            ${
              space.tasks.length
                ? `<div class="task-list">${space.tasks.map((task, i) => taskCardHTML(task, i)).join('')}</div>`
                : `<div class="empty-state empty-state-sm">${icon('clipboard')}<p>${esc(space.child.teacherName)}还没有发布家庭小任务。等发布后，会出现在这里。</p></div>`
            }
          </section>

          <section class="block side-block">
            <div class="block-head">
              <div>
                <p class="eyebrow">提前看看，会安心一点</p>
                <h2 class="block-title">生活流程图片</h2>
              </div>
            </div>
            <div class="quick-links">
              <a class="quick-link" href="#/parent/routines">
                <span class="quick-link-icon tone-sage">${icon('image')}</span>
                <span class="quick-link-copy"><strong>6 个生活流程</strong><small>起床、洗漱、吃早餐、出门、超市、睡前</small></span>
                ${icon('arrowRight')}
              </a>
              <a class="quick-link" href="#/parent/routines/print">
                <span class="quick-link-icon tone-sand">${icon('printer')}</span>
                <span class="quick-link-copy"><strong>可打印的图卡</strong><small>贴在家里对应的地方</small></span>
                ${icon('arrowRight')}
              </a>
              <a class="quick-link" href="#/parent/records">
                <span class="quick-link-icon tone-clay">${icon('notebook')}</span>
                <span class="quick-link-copy"><strong>我的记录</strong><small>共 ${space.records.length} 条 · 已分享 ${sharedCount} 条</small></span>
                ${icon('arrowRight')}
              </a>
            </div>
          </section>
        </aside>
      </div>
    </section>`;
}

function bindHome(section) {
  if (!section) return;
  section.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-toggle-task]');
    if (toggle) {
      const card = toggle.closest('.task-card');
      const open = card.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      return;
    }
    const fbBtn = event.target.closest('[data-task-feedback]');
    if (fbBtn) {
      const taskId = fbBtn.getAttribute('data-task-id');
      const response = fbBtn.getAttribute('data-task-feedback');
      try {
        api.setTaskFeedback(taskId, response);
        const card = fbBtn.closest('.task-card');
        card.querySelectorAll('[data-task-feedback]').forEach((b) => {
          const active = b === fbBtn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        const note = card.querySelector(`[data-feedback-note="${taskId}"]`);
        if (note) note.textContent = `已反馈给林老师：${FEEDBACK_LABEL[response]}`;
        toast(`已反馈给林老师：${FEEDBACK_LABEL[response]}`, 'success');
      } catch (error) {
        toast(error?.message || '反馈没有保存成功，请再试一次。', 'warn');
      }
    }
  });
}

function renderHome(root, space) {
  root.innerHTML = parentShell('home', homeHTML(space), space);
  bindShell(root);
  bindHome(root.querySelector('.parent-home'));
  scrollToTop();
}

/* ------------------------------------------------------------------ */
/* 求助方式选择                                                         */
/* ------------------------------------------------------------------ */

function renderHelpChoice(root, space, scenarioId) {
  const scenario = space.scenarios.find((s) => s.id === scenarioId);
  if (!scenario) {
    navigate('parent');
    return;
  }
  const content = `
    <section class="parent-flow">
      <a class="back-link" href="#/parent">${icon('arrowLeft')}<span>换一个问题</span></a>
      <header class="flow-head">
        <span class="scenario-badge tone-${scenario.tone}">${icon(scenario.icon)}<span>${esc(scenario.title)}</span></span>
        <h1>你希望我怎么帮你？</h1>
        <p class="page-lead">${esc(scenario.intro)}</p>
        <p class="flow-sub">选一个此刻最想要的。选错了也没关系，随时可以换。</p>
      </header>
      <div class="help-grid">
        ${space.helpTypes
          .map(
            (help, index) => `
          <a class="help-card tone-${help.tone}" href="#/parent/support/${scenario.id}/${help.id}">
            <span class="help-num">${String(index + 1).padStart(2, '0')}</span>
            <span class="help-icon">${icon(help.icon)}</span>
            <span class="help-copy">
              <strong>${esc(help.title)}</strong>
              <small>${esc(help.short)}</small>
            </span>
            <span class="help-arrow">${icon('arrowRight')}</span>
          </a>`,
          )
          .join('')}
      </div>
      <p class="flow-footnote">${icon('shield')}<span>没有标准答案，也不需要先准备好问题。</span></p>
    </section>`;
  root.innerHTML = parentShell('home', content, space);
  bindShell(root);
  scrollToTop();
}

/* ------------------------------------------------------------------ */
/* 分步支持结果页                                                       */
/* ------------------------------------------------------------------ */

function parentRecorderHTML(draft) {
  const state = draft.audioState || 'idle';
  if (state === 'requesting' || state === 'recording') {
    return `
      <div class="recorder-live">
        <span class="rec-dot" aria-hidden="true"></span>
        <span>${state === 'requesting' ? '正在准备麦克风…' : `正在录音 ${formatSeconds(draft.audioSeconds)}`}</span>
        <button class="btn btn-secondary btn-sm" type="button" data-parent-rec-stop>${icon('stop')}<span>停止</span></button>
      </div>`;
  }
  if (state === 'done' && draft.recordedUrl) {
    return `
      <div class="recorder-done">
        <audio controls src="${draft.recordedUrl}"></audio>
        <div class="recorder-actions">
          <span class="rec-ok">${icon('check')}<span>语音已准备好，保存时会一起存下</span></span>
          <button class="btn btn-ghost btn-sm" type="button" data-parent-rec-reset>重录</button>
        </div>
      </div>`;
  }
  if (state === 'denied' || state === 'unsupported' || state === 'error') {
    const msg =
      state === 'denied'
        ? '没有拿到麦克风权限。可以在浏览器地址栏允许后再试，或者只用文字记录。'
        : state === 'unsupported'
          ? '这个浏览器暂时不能录音，只写几句也完全可以。'
          : '录音没有成功，可以再试一次，或者只用文字记录。';
    return `
      <p class="recorder-msg" role="status">${msg}</p>
      <button class="btn btn-secondary btn-sm" type="button" data-parent-rec-start>${icon('mic')}<span>再试一次</span></button>`;
  }
  return `
    <button class="btn btn-secondary record-btn" type="button" data-parent-rec-start>${icon('mic')}<span>点一下，说一段</span></button>
    <p class="field-hint">不用组织语言，像平时说话一样就好。</p>`;
}

function supportBodyHTML(scenario, help, support) {
  const routineLinks = support.record.routineLinks || [];
  const routineChips = () => {
    if (!routineLinks.length) return '';
    const routines = view.space.routines.filter((r) => routineLinks.includes(r.id));
    if (!routines.length) return '';
    return `
      <div class="related-routines">
        <span class="field-label">可能用得到的生活流程</span>
        <div class="routine-chips">
          ${routines.map((r) => `<a class="routine-chip-link" href="#/parent/routines/${r.id}">${icon('image')}<span>${esc(r.title)}</span></a>`).join('')}
        </div>
      </div>`;
  };
  const safetyHTML = support.safety
    ? `<div class="safety-note">${icon('shield')}<div><strong>安全提醒</strong><p>${esc(support.safety)}</p></div></div>`
    : '';

  if (help.id === 'now') {
    return `
      <div class="support-card steps-card">
        <p class="support-card-lead">${icon('clock')} 先从最容易的一步开始，不用全部做完。</p>
        <ol class="support-steps">
          ${support.steps
            .map(
              (step, i) => `
            <li class="support-step">
              <span class="support-step-num">${i + 1}</span>
              <div>
                <h2>${esc(step.title)}</h2>
                <p>${esc(step.text)}</p>
              </div>
            </li>`,
            )
            .join('')}
        </ol>
        ${safetyHTML}
        ${routineChips()}
      </div>`;
  }

  if (help.id === 'understand') {
    return `
      <div class="support-card">
        <p class="support-card-lead">${icon('compass')} ${esc(support.understand.intro)}</p>
        <div class="possibility-grid">
          ${support.understand.possibilities
            .map(
              (p) => `
            <article class="possibility-card">
              <h2>${esc(p.title)}</h2>
              <p>${esc(p.text)}</p>
            </article>`,
            )
            .join('')}
        </div>
        <div class="notice-card">
          ${icon('eye')}
          <div><strong>可以留意</strong><p>${esc(support.understand.notice)}</p></div>
        </div>
        <p class="support-card-note">这些只是可能的线索，不是给孩子下结论，也不是诊断。</p>
        ${safetyHTML}
      </div>`;
  }

  if (help.id === 'methods') {
    return `
      <div class="support-card">
        <p class="support-card-lead">${icon('lightbulb')} 可以只挑一个最顺手的试试，不用全部做到。</p>
        <div class="method-list">
          ${support.methods
            .map(
              (m, i) => `
            <article class="method-card">
              <span class="method-num">${String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2>${esc(m.title)}</h2>
                <p>${esc(m.text)}</p>
              </div>
            </article>`,
            )
            .join('')}
        </div>
        ${safetyHTML}
        ${routineChips()}
      </div>`;
  }

  if (help.id === 'tired') {
    return `
      <div class="tired-card">
        <p class="tired-lead">${esc(support.tired.lead)}</p>
        <div class="tired-one">
          <span class="tired-label">现在只做这一件</span>
          <p>${esc(support.tired.oneThing)}</p>
        </div>
        <p class="tired-close">${esc(support.tired.close)}</p>
      </div>`;
  }

  // record
  return `
    <div class="guide-card">
      ${icon('notebook')}
      <p>${esc(support.record.guide)}</p>
    </div>`;
}

function editorHTML(scenario, help, support, draft) {
  const tags = support.record.tags || [];
  const preview = api.previewObservation({
    scenarioId: scenario.id,
    tags: tags.filter((t) => draft.tags.has(t)),
    text: draft.text,
    hasAudio: Boolean(draft.recordedBlob),
  });
  return `
    <div class="record-editor" id="record-editor">
      <div class="record-editor-head">
        <div>
          <p class="eyebrow">观察记录</p>
          <h2>${help.id === 'record' ? '把刚才的情况整理下来' : '想记一点什么吗？'}</h2>
        </div>
        <span class="badge badge-private">${icon('lock')}<span>由你决定是否分享</span></span>
      </div>
      <p class="record-guide">${esc(support.record.guide)}</p>

      <div class="field-block">
        <div class="field-label">选几个关键词 <small>可多选，也可以不选</small></div>
        <div class="tag-picker" id="record-tags">
          ${tags
            .map(
              (tag) => `
            <button class="tag-chip ${draft.tags.has(tag) ? 'is-active' : ''}" type="button" data-tag="${esc(tag)}" aria-pressed="${draft.tags.has(tag)}">${esc(tag)}</button>`,
            )
            .join('')}
        </div>
      </div>

      <div class="field-block">
        <label class="field-label" for="record-text">写一两句 <small>可选</small></label>
        <textarea id="record-text" class="textarea" rows="4" maxlength="1200" placeholder="${esc(support.record.placeholder)}">${esc(draft.text)}</textarea>
      </div>

      <div class="field-block">
        <div class="field-label">或者，说一段语音 <small>可选</small></div>
        <div id="record-recorder" class="recorder-box">${parentRecorderHTML(draft)}</div>
      </div>

      <div class="record-preview-block">
        <div class="field-label">自动整理预览 <small>已按模板整理，保存前都可以修改</small></div>
        <pre class="record-preview" id="record-preview">${esc(preview.organized)}</pre>
      </div>

      <div class="record-save-row">
        <button class="btn btn-primary" type="button" data-save-record="share">${icon('share')}<span>保存并分享给${esc(view.space.child.teacherName)}</span></button>
        <button class="btn btn-secondary" type="button" data-save-record="private">${icon('lock')}<span>仅自己保存</span></button>
      </div>
      <p class="field-hint">${icon('shield')} 只有你主动点“保存并分享”，这条记录才会出现在老师端；随时可以在“我的记录”里取消分享或删除。</p>
    </div>`;
}

function renderSupportResult(root, space, scenarioId, helpId) {
  const scenario = space.scenarios.find((s) => s.id === scenarioId);
  const help = space.helpTypes.find((h) => h.id === helpId);
  if (!scenario || !help) {
    navigate('parent');
    return;
  }
  const support = space.support[scenario.id];
  const key = `${scenario.id}|${help.id}`;
  if (!view.draft || view.draft.key !== key) {
    view.draft = freshDraft(scenario.id, help.id);
  }
  const draft = view.draft;
  if (help.id === 'record') draft.open = true;

  const body = supportBodyHTML(scenario, help, support);
  const editor = editorHTML(scenario, help, support, draft);

  const content = `
    <section class="parent-flow support-result tone-${scenario.tone}">
      <a class="back-link" href="#/parent/support/${scenario.id}">${icon('arrowLeft')}<span>换一种帮助</span></a>
      <header class="flow-head">
        <div class="flow-head-badges">
          <span class="scenario-badge tone-${scenario.tone}">${icon(scenario.icon)}<span>${esc(scenario.title)}</span></span>
          <span class="step-badge">${icon(help.icon)}<span>${esc(help.title)}</span></span>
        </div>
        <h1>${esc(help.id === 'record' ? '把刚才的情况记下来' : help.id === 'tired' ? '先不用做很多' : help.short)}</h1>
        ${help.id === 'tired' ? '' : `<p class="flow-sub">${esc(scenario.intro)}</p>`}
      </header>

      ${body}

      ${
        help.id === 'record'
          ? editor
          : `<div class="record-invite" id="record-invite" ${draft.open ? 'hidden' : ''}>
              <div class="record-invite-icon">${icon('notebook')}</div>
              <div class="record-invite-copy">
                <h2>想把刚才的情况记下来吗？</h2>
                <p>不用完整，也不用拍照。可以只选几个词、写一句，或者说一段话。</p>
              </div>
              <div class="record-invite-actions">
                <button class="btn btn-secondary" type="button" data-open-editor>${icon('edit')}<span>记一点什么</span></button>
                <a class="btn btn-ghost btn-sm" href="#/parent">${icon('x')}<span>先不记录，回到首页</span></a>
              </div>
            </div>
            <div id="record-editor-wrap" ${draft.open ? '' : 'hidden'}>
              ${editor}
            </div>`
      }

      <p class="disclaimer">${icon('info')}<span>以上内容为通用辅助建议，不是对孩子的诊断，也不替代医生、治疗师或老师的专业判断。如果涉及健康或安全，请及时联系专业人员或就医。</span></p>
    </section>`;

  root.innerHTML = parentShell('home', content, space);
  bindShell(root);
  mountSupport(root, space, scenario, help, support, draft);
  if (help.id !== 'record' && draft.open) {
    // 用户此前已展开记录，保持展开
    const wrap = root.querySelector('#record-editor-wrap');
    if (wrap) wrap.hidden = false;
  }
  scrollToTop();
}

function mountSupport(root, space, scenario, help, support, draft) {
  const editor = root.querySelector('#record-editor');
  const invite = root.querySelector('#record-invite');
  const wrap = root.querySelector('#record-editor-wrap');
  const teacherName = space.child.teacherName;

  if (!editor) {
    // 例如 tired 或 record 之外的页面：仍可能有邀请（record 页面有 editor）
  }

  // 展开编辑器（非“帮我记录”模式）
  if (invite) {
    invite.querySelector('[data-open-editor]')?.addEventListener('click', () => {
      draft.open = true;
      invite.hidden = true;
      if (wrap) wrap.hidden = false;
      editor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      editor?.querySelector('#record-text')?.focus({ preventScroll: true });
    });
  }

  if (!editor) return;

  const tagsBox = editor.querySelector('#record-tags');
  const textArea = editor.querySelector('#record-text');
  const recBox = editor.querySelector('#record-recorder');
  const previewEl = editor.querySelector('#record-preview');

  const orderedTags = () => (support.record.tags || []).filter((t) => draft.tags.has(t));

  const refreshPreview = () => {
    if (!previewEl) return;
    try {
      const preview = api.previewObservation({
        scenarioId: scenario.id,
        tags: orderedTags(),
        text: draft.text,
        hasAudio: Boolean(draft.recordedBlob),
      });
      previewEl.textContent = preview.organized;
    } catch {
      // ignore preview errors
    }
  };

  const paintRecorder = () => {
    if (recBox) recBox.innerHTML = parentRecorderHTML(draft);
  };

  const onRecorderState = (st) => {
    draft.audioState = st.state;
    draft.audioSeconds = st.seconds || 0;
    if (st.state === 'done') {
      draft.recordedBlob = st.blob;
      draft.recordedUrl = st.url;
      draft.audioState = 'done';
    }
    if (st.state === 'idle' && !draft.recordedBlob) {
      draft.audioState = 'idle';
    }
    if (st.state === 'denied' || st.state === 'unsupported' || st.state === 'error') {
      draft.recordedBlob = null;
    }
    paintRecorder();
    refreshPreview();
  };

  const recorder = createRecorder({ onState: onRecorderState });
  activeRecorder = recorder;
  paintRecorder();

  if (tagsBox) {
    tagsBox.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-tag]');
      if (!chip) return;
      const tag = chip.getAttribute('data-tag');
      if (draft.tags.has(tag)) draft.tags.delete(tag);
      else draft.tags.add(tag);
      const active = draft.tags.has(tag);
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
      refreshPreview();
    });
  }

  if (textArea) {
    textArea.addEventListener('input', () => {
      draft.text = textArea.value;
      refreshPreview();
    });
  }

  editor.addEventListener('click', async (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;

    if (btn.matches('[data-parent-rec-start]')) {
      if (draft.recordedUrl) {
        try {
          URL.revokeObjectURL(draft.recordedUrl);
        } catch {
          // ignore
        }
      }
      draft.recordedBlob = null;
      draft.recordedUrl = null;
      recorder.start();
      return;
    }
    if (btn.matches('[data-parent-rec-stop]')) {
      recorder.stop();
      return;
    }
    if (btn.matches('[data-parent-rec-reset]')) {
      if (draft.recordedUrl) {
        try {
          URL.revokeObjectURL(draft.recordedUrl);
        } catch {
          // ignore
        }
      }
      draft.recordedBlob = null;
      draft.recordedUrl = null;
      draft.audioState = 'idle';
      draft.audioSeconds = 0;
      recorder.reset();
      paintRecorder();
      refreshPreview();
      return;
    }
    if (btn.matches('[data-save-record]')) {
      const shared = btn.getAttribute('data-save-record') === 'share';
      const tags = orderedTags();
      const text = draft.text.trim();
      if (!tags.length && !text && !draft.recordedBlob) {
        toast('选一个关键词、写一句，或者说一段话都可以。');
        return;
      }
      if (draft.audioState === 'recording' || draft.audioState === 'requesting') {
        toast('先点“停止”完成录音，再保存记录。');
        return;
      }
      let audioId = null;
      if (draft.recordedBlob) {
        audioId = uid('rec');
        await api.putAudio(audioId, draft.recordedBlob);
      }
      try {
        api.saveRecord({
          scenarioId: scenario.id,
          helpType: help.id,
          tags,
          text,
          audioId,
          shared,
        });
      } catch (error) {
        toast(error?.message || '保存没有成功，请再试一次。', 'warn');
        return;
      }
      if (activeRecorder) {
        activeRecorder.destroy();
        activeRecorder = null;
      }
      if (draft.recordedUrl) {
        try {
          URL.revokeObjectURL(draft.recordedUrl);
        } catch {
          // ignore
        }
      }
      view.draft = null;
      toast(shared ? `已保存，并分享给${teacherName}。` : '已保存。只有你自己能看到。', 'success');
      navigate('parent/records');
    }
  });
}

/* ------------------------------------------------------------------ */
/* 我的记录                                                            */
/* ------------------------------------------------------------------ */

function recordCardHTML(record, teacherName) {
  const sc = record.scenario;
  return `
    <article class="record-card">
      <div class="record-head">
        <div class="record-head-left">
          <span class="scenario-badge tone-${sc?.tone || 'ink'}">${icon(sc?.icon || 'notebook')}<span>${esc(sc?.title || '观察')}</span></span>
          <span class="record-time">${formatDateTime(record.createdAt)}</span>
        </div>
        <span class="badge ${record.shared ? 'badge-shared' : 'badge-private'}">
          ${record.shared ? `${icon('share')}<span>已分享给${esc(teacherName)}</span>` : `${icon('lock')}<span>仅自己可见</span>`}
        </span>
      </div>
      <h3 class="record-title">${esc(record.title)}</h3>
      ${record.tags?.length ? `<div class="record-tags">${record.tags.map((t) => `<span class="tag-static">${esc(t)}</span>`).join('')}</div>` : ''}
      ${
        record.text
          ? `<p class="record-text">${esc(record.text)}</p>`
          : `<p class="record-text is-empty">${record.audioId ? '没有填写文字，只有一段语音。' : '没有填写文字，只记录了关键词。'}</p>`
      }
      <div class="record-tools">
        ${record.audioId ? `<button class="btn btn-secondary btn-sm" type="button" data-play-audio="${esc(record.audioId)}">${icon('play')}<span>播放语音</span></button>` : ''}
        <details class="record-organized">
          <summary>查看自动整理后的版本</summary>
          <pre>${esc(record.organized)}</pre>
        </details>
      </div>
      <div class="record-actions">
        ${
          record.shared
            ? `<button class="btn btn-secondary btn-sm" type="button" data-record-share="false" data-record-id="${record.id}">${icon('lock')}<span>取消分享</span></button>`
            : `<button class="btn btn-primary btn-sm" type="button" data-record-share="true" data-record-id="${record.id}">${icon('share')}<span>分享给${esc(teacherName)}</span></button>`
        }
        <button class="btn btn-ghost btn-sm" type="button" data-delete-record="${record.id}">${icon('trash')}<span>删除</span></button>
      </div>
    </article>`;
}

function renderRecords(root, space) {
  const sharedCount = space.records.filter((r) => r.shared).length;
  const content = `
    <section class="parent-records">
      ${pageHeaderHTML(
        'notebook',
        '我的记录',
        '观察记录',
        '记录只保存在这台设备上。你可以决定哪一条分享给老师。',
        `<a class="btn btn-secondary" href="#/parent">${icon('plus')}<span>写一条新记录</span></a>`,
      )}
      <div class="records-summary">
        <span class="summary-chip">${icon('notebook')}<span>共 ${space.records.length} 条</span></span>
        <span class="summary-chip">${icon('share')}<span>已分享 ${sharedCount} 条</span></span>
        <span class="summary-chip">${icon('lock')}<span>仅自己可见 ${space.records.length - sharedCount} 条</span></span>
      </div>
      ${
        space.records.length
          ? `<div class="record-list">${space.records.map((r) => recordCardHTML(r, space.child.teacherName)).join('')}</div>`
          : `<div class="empty-state">${icon('notebook')}<h2>还没有记录</h2><p>记录不是任务，不需要每天写。想记的时候，从首页选一个此刻最像的情境开始。</p><a class="btn btn-primary" href="#/parent">${icon('arrowRight')}<span>回到首页</span></a></div>`
      }
    </section>`;
  root.innerHTML = parentShell('records', content, space);
  bindShell(root);
  scrollToTop();

  const section = root.querySelector('.parent-records');
  section?.addEventListener('click', async (event) => {
    const playBtn = event.target.closest('[data-play-audio]');
    if (playBtn) {
      playAudioById(playBtn.getAttribute('data-play-audio'));
      return;
    }
    const shareBtn = event.target.closest('[data-record-share]');
    if (shareBtn) {
      const id = shareBtn.getAttribute('data-record-id');
      const share = shareBtn.getAttribute('data-record-share') === 'true';
      try {
        api.setRecordShared(id, share);
        toast(share ? `已分享给${space.child.teacherName}。` : '已取消分享，老师端将不再看到这条记录。', 'success');
        renderRecords(root, api.getParentSpace());
      } catch (error) {
        toast(error?.message || '操作没有成功，请再试一次。', 'warn');
      }
      return;
    }
    const delBtn = event.target.closest('[data-delete-record]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-delete-record');
      const ok = await confirmDialog({
        title: '删除这条记录？',
        message: '删除后无法恢复；如果已经分享给老师，老师端也会同时看不到这条记录。',
        confirmText: '删除',
        danger: true,
      });
      if (!ok) return;
      await api.deleteRecord(id);
      toast('记录已删除。');
      renderRecords(root, api.getParentSpace());
    }
  });
}

/* ------------------------------------------------------------------ */
/* 生活流程图片                                                        */
/* ------------------------------------------------------------------ */

function renderRoutinesList(root, space) {
  const content = `
    <section class="parent-routines">
      ${pageHeaderHTML(
        'image',
        '生活流程图片',
        '一步一步，看得见',
        '可以和孩子一起看，也可以打印出来贴在对应的地方。顺序可以按你们家的情况调整。',
        `<a class="btn btn-secondary" href="#/parent/routines/print">${icon('printer')}<span>打印全部流程</span></a>`,
      )}
      <div class="routine-grid">
        ${space.routines
          .map(
            (r) => `
          <a class="routine-card tone-${r.tone}" href="#/parent/routines/${r.id}">
            <div class="routine-cover">
              <img src="./assets/images/${r.cover}.jpg" alt="" loading="lazy" />
              <span class="routine-count">${r.steps.length} 个小步骤</span>
            </div>
            <div class="routine-body">
              <h2>${esc(r.title)}</h2>
              <p>${esc(r.subtitle)}</p>
              <span class="routine-link-text">一起看看 ${icon('arrowRight')}</span>
            </div>
          </a>`,
          )
          .join('')}
      </div>
      <div class="material-card">
        <span class="material-icon">${icon('printer')}</span>
        <div>
          <h2>家庭辅助材料：可打印的生活流程图片</h2>
          <p>把 6 个生活流程打印在一张 A4 纸上，贴在门口、洗手台或餐桌旁。也可以只打印孩子最近需要的那一个。</p>
        </div>
        <a class="btn btn-primary" href="#/parent/routines/print">${icon('printer')}<span>去打印页</span></a>
      </div>
      <p class="flow-footnote">${icon('info')}<span>这些流程不是必须完成的任务，只是帮孩子知道“接下来是什么”。</span></p>
    </section>`;
  root.innerHTML = parentShell('routines', content, space);
  bindShell(root);
  scrollToTop();
}

function renderRoutineDetail(root, space, routineId) {
  const routine = space.routines.find((r) => r.id === routineId);
  if (!routine) {
    navigate('parent/routines');
    return;
  }
  const content = `
    <section class="parent-flow routine-detail tone-${routine.tone}">
      <a class="back-link" href="#/parent/routines">${icon('arrowLeft')}<span>所有生活流程</span></a>
      <header class="routine-hero">
        <div class="routine-hero-cover">
          <img src="./assets/images/${routine.cover}.jpg" alt="" />
        </div>
        <div class="routine-hero-copy">
          <span class="scenario-badge tone-${routine.tone}">${icon('image')}<span>${routine.steps.length} 个小步骤</span></span>
          <h1>${esc(routine.title)}</h1>
          <p class="routine-subtitle">${esc(routine.subtitle)}</p>
          <p class="page-lead">${esc(routine.intro)}</p>
          <div class="routine-hero-actions">
            <a class="btn btn-secondary" href="#/parent/routines/print">${icon('printer')}<span>打印全部流程</span></a>
            <a class="btn btn-ghost" href="#/parent">${icon('home')}<span>回到首页</span></a>
          </div>
        </div>
      </header>
      <div class="routine-steps">
        ${routine.steps
          .map(
            (step, i) => `
          <article class="routine-step-card">
            <div class="routine-step-img">
              <img src="./assets/images/${step.img}.jpg" alt="" loading="lazy" />
              <span class="routine-step-num">${i + 1}</span>
            </div>
            <div class="routine-step-body">
              <h2>${esc(step.label)}</h2>
              <p>${esc(step.text)}</p>
              ${step.say ? `<blockquote class="say-line">${icon('message')}<span>可以这样说：“${esc(step.say)}”</span></blockquote>` : ''}
            </div>
          </article>`,
          )
          .join('')}
      </div>
      <p class="flow-footnote">${icon('heart')}<span>如果某一步孩子不想做，可以跳到下一步，或者今天只做其中一步。参与就算数。</span></p>
    </section>`;
  root.innerHTML = parentShell('routines', content, space);
  bindShell(root);
  scrollToTop();
}

function renderRoutinesPrint(root, space) {
  const content = `
    <section class="print-page">
      <div class="print-toolbar no-print">
        <a class="back-link" href="#/parent/routines">${icon('arrowLeft')}<span>返回生活流程</span></a>
        <button class="btn btn-primary" type="button" data-print-now>${icon('printer')}<span>打印 / 存为 PDF</span></button>
      </div>
      <div class="print-sheet">
        <header class="print-head">
          <span class="brand-mark">${icon('star')}</span>
          <div>
            <h1>${esc(space.child.name)}的生活流程图片</h1>
            <p>可以打印出来贴在对应的地方，顺序可按家里的情况调整。不想做某一步时，可以跳过或暂停。</p>
          </div>
        </header>
        ${space.routines
          .map(
            (r) => `
          <section class="print-routine">
            <h2><span>${esc(r.title)}</span><small>${esc(r.subtitle)}</small></h2>
            <div class="print-steps">
              ${r.steps
                .map(
                  (step, i) => `
                <div class="print-step">
                  <div class="print-step-img"><img src="./assets/images/${step.img}.jpg" alt="" /><span>${i + 1}</span></div>
                  <strong>${esc(step.label)}</strong>
                  ${step.say ? `<p>“${esc(step.say)}”</p>` : ''}
                </div>`,
                )
                .join('')}
            </div>
          </section>`,
          )
          .join('')}
        <footer class="print-foot">星畔 · 生活支持原型 · 演示材料，可按需修改</footer>
      </div>
    </section>`;
  root.innerHTML = parentShell('routines', content, space);
  bindShell(root);
  root.querySelector('[data-print-now]')?.addEventListener('click', () => window.print());
  scrollToTop();
}

/* ------------------------------------------------------------------ */
/* 入口与清理                                                          */
/* ------------------------------------------------------------------ */

export function cleanupParent() {
  stopSpeaking();
  stopAudio();
  if (activeRecorder) {
    activeRecorder.destroy();
    activeRecorder = null;
  }
  if (view.draft && (view.draft.audioState === 'recording' || view.draft.audioState === 'requesting')) {
    view.draft.audioState = view.draft.recordedBlob ? 'done' : 'idle';
  }
}

export function renderParent(root, parts = []) {
  // 每次路由渲染前清理旧录音器；若有已录好的 Blob 则重建预览 URL。
  if (activeRecorder) {
    activeRecorder.destroy();
    activeRecorder = null;
  }
  if (view.draft && (view.draft.audioState === 'recording' || view.draft.audioState === 'requesting')) {
    view.draft.audioState = view.draft.recordedBlob ? 'done' : 'idle';
    view.draft.audioSeconds = 0;
  }
  if (view.draft?.recordedBlob) {
    try {
      if (view.draft.recordedUrl) URL.revokeObjectURL(view.draft.recordedUrl);
    } catch {
      // ignore
    }
    try {
      view.draft.recordedUrl = URL.createObjectURL(view.draft.recordedBlob);
    } catch {
      view.draft.recordedUrl = null;
    }
  }

  const space = api.getParentSpace();
  view.space = space;
  const sub = parts[0] || 'home';

  if (sub === 'support' && parts[1]) {
    if (parts[2]) renderSupportResult(root, space, parts[1], parts[2]);
    else renderHelpChoice(root, space, parts[1]);
    return;
  }
  if (sub === 'records') {
    renderRecords(root, space);
    return;
  }
  if (sub === 'routines') {
    if (parts[1] === 'print') renderRoutinesPrint(root, space);
    else if (parts[1]) renderRoutineDetail(root, space, parts[1]);
    else renderRoutinesList(root, space);
    return;
  }
  renderHome(root, space);
}
