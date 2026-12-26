import * as api from './services/api.js';
import * as auth from './services/auth.js';
import { setSpeechEnabled, stopSpeaking } from './services/speech.js';
import { stopAmbient } from './services/sound.js';
import { openModal, toast, icon, esc } from './utils/dom.js';
import { stopAudio } from './utils/audioPlayer.js';
import { renderLanding } from './views/landing.js';
import { renderChild, cleanupChild } from './views/child.js';
import { renderParent, cleanupParent } from './views/parent.js';
import { renderTeacher, cleanupTeacher } from './views/teacher.js';

const app = document.getElementById('app');
let activeRole = null;
let settingsModal = null;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  return raw
    .split('/')
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
}

function applySettings(settings) {
  const root = document.documentElement;
  root.dataset.font = settings.font || 'normal';
  root.dataset.complexity = settings.complexity || 'standard';
  root.dataset.reduceMotion = String(Boolean(settings.reduceMotion));
  root.dataset.childText = String(Boolean(settings.childText));
  setSpeechEnabled(settings.voice !== false);
}

function cleanupRole(role) {
  if (role === 'child') cleanupChild();
  if (role === 'parent') cleanupParent();
  if (role === 'teacher') cleanupTeacher();
  stopSpeaking();
  stopAmbient();
  stopAudio();
}

function rerenderCurrent() {
  const parts = parseHash();
  const role = parts[0];
  if (!role || !auth.requireRole(role)) return;
  try {
    if (role === 'child') renderChild(app, parts.slice(1));
    if (role === 'parent') renderParent(app, parts.slice(1));
    if (role === 'teacher') renderTeacher(app, parts.slice(1));
  } catch (error) {
    renderFatal(error);
  }
}

function renderFatal(error) {
  console.error(error);
  app.innerHTML = `
    <div class="fatal-card">
      <span class="brand-mark">${icon('star')}</span>
      <h1>这一段暂时打不开</h1>
      <p>${esc(error?.message || '页面遇到了一点问题。')}</p>
      <a class="btn btn-primary" href="#/">${icon('arrowLeft')}<span>回到入口</span></a>
    </div>`;
}

function route() {
  settingsModal?.close?.();
  settingsModal = null;

  const parts = parseHash();
  const role = parts[0];

  if (!role) {
    if (activeRole) cleanupRole(activeRole);
    activeRole = null;
    document.body.dataset.role = 'landing';
    renderLanding(app);
    return;
  }

  if (!['child', 'parent', 'teacher'].includes(role)) {
    location.hash = '#/';
    return;
  }

  const session = auth.getSession();
  if (!session || session.role !== role) {
    if (activeRole) cleanupRole(activeRole);
    activeRole = null;
    auth.setFlash('请先从下方选择一个角色进入，再访问对应页面。', 'info');
    location.hash = '#/';
    return;
  }

  if (activeRole && activeRole !== role) cleanupRole(activeRole);
  activeRole = role;
  document.body.dataset.role = role;

  try {
    if (role === 'child') renderChild(app, parts.slice(1));
    if (role === 'parent') renderParent(app, parts.slice(1));
    if (role === 'teacher') renderTeacher(app, parts.slice(1));
  } catch (error) {
    renderFatal(error);
  }
}

function openSettings() {
  let changed = false;
  const current = api.getSettings();

  const segmented = (name, options, value) => `
    <div class="segmented" role="group" data-setting="${name}">
      ${options
        .map(
          (opt) =>
            `<button class="segmented-btn ${value === opt.value ? 'is-active' : ''}" type="button" data-value="${opt.value}" aria-pressed="${value === opt.value}">${esc(opt.label)}</button>`,
        )
        .join('')}
    </div>`;

  const body = `
    <div class="settings-panel">
      <section class="settings-group">
        <h3>字体大小</h3>
        <div data-setting-wrap="font">
          ${segmented('font', [{ value: 'normal', label: '标准' }, { value: 'large', label: '大' }, { value: 'xlarge', label: '特大' }], current.font)}
        </div>
        <p class="field-hint">对整个原型生效，孩子、家长和老师端都会跟着变化。</p>
      </section>

      <section class="settings-group">
        <h3>朗读声音 <small>儿童端使用</small></h3>
        <button class="toggle-row" type="button" data-toggle-setting="voice" aria-pressed="${current.voice ? 'true' : 'false'}">
          <span>${icon('volume')} 把图片卡和文字读出来</span>
          <span class="toggle ${current.voice ? 'is-on' : ''}"></span>
        </button>
      </section>

      <section class="settings-group">
        <h3>视觉复杂度 <small>儿童端使用</small></h3>
        <div data-setting-wrap="complexity">
          ${segmented('complexity', [{ value: 'simple', label: '简洁' }, { value: 'standard', label: '标准' }], current.complexity)}
        </div>
        <p class="field-hint">“简洁”会隐藏大部分说明和装饰，让界面更安静，图片卡也会更大。</p>
      </section>

      <section class="settings-group">
        <h3>儿童端显示文字 <small>默认关闭</small></h3>
        <button class="toggle-row" type="button" data-toggle-setting="childText" aria-pressed="${current.childText ? 'true' : 'false'}">
          <span>${icon('type')} 在儿童端显示文字标签</span>
          <span class="toggle ${current.childText ? 'is-on' : ''}"></span>
        </button>
        <p class="field-hint">关闭时，儿童端主要靠图片、图标和语音来操作；图片卡、创意台词卡和按钮上的文字都会隐藏。打字和故事文字仍放在「家长 / 大孩子」可选入口里。</p>
      </section>

      <section class="settings-group">
        <h3>减少动效</h3>
        <button class="toggle-row" type="button" data-toggle-setting="reduceMotion" aria-pressed="${current.reduceMotion ? 'true' : 'false'}">
          <span>${icon('leaf')} 减少过渡与弹跳动画</span>
          <span class="toggle ${current.reduceMotion ? 'is-on' : ''}"></span>
        </button>
      </section>

      <p class="settings-note">${icon('info')} 设置只保存在当前浏览器，随时可以再改回来。</p>
    </div>`;

  const modal = openModal({
    title: '显示与声音设置',
    subtitle: '让界面更适合此刻的使用者。',
    body,
    size: 'modal-sm',
    onMount(el) {
      const update = (patch, target) => {
        const next = api.updateSettings(patch);
        applySettings(next);
        changed = true;
        if (target?.type === 'setting') {
          const wrap = el.querySelector(`[data-setting-wrap="${target.name}"]`);
          if (wrap) wrap.innerHTML = segmented(target.name, target.options, next[target.name]);
        }
        if (target?.type === 'toggle') {
          const btn = el.querySelector(`[data-toggle-setting="${target.name}"]`);
          if (btn) {
            btn.setAttribute('aria-pressed', String(Boolean(next[target.name])));
            btn.querySelector('.toggle')?.classList.toggle('is-on', Boolean(next[target.name]));
          }
        }
      };

      el.addEventListener('click', (event) => {
        const segBtn = event.target.closest('.segmented-btn');
        if (segBtn) {
          const group = segBtn.closest('[data-setting]');
          const name = group?.getAttribute('data-setting');
          const value = segBtn.getAttribute('data-value');
          if (!name || !value) return;
          const options =
            name === 'font'
              ? [{ value: 'normal', label: '标准' }, { value: 'large', label: '大' }, { value: 'xlarge', label: '特大' }]
              : [{ value: 'simple', label: '简洁' }, { value: 'standard', label: '标准' }];
          update({ [name]: value }, { type: 'setting', name, options });
          return;
        }
        const toggle = event.target.closest('[data-toggle-setting]');
        if (toggle) {
          const name = toggle.getAttribute('data-toggle-setting');
          const next = !api.getSettings()[name];
          update({ [name]: next }, { type: 'toggle', name });
        }
      });
    },
    onClose() {
      settingsModal = null;
      if (changed && activeRole === 'child') rerenderCurrent();
    },
  });
  settingsModal = modal;
}

window.addEventListener('xingpan:open-settings', openSettings);
window.addEventListener('xingpan:toast', (event) => {
  const detail = event.detail || {};
  toast(detail.message || '', detail.type || 'default');
});
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', () => {
  stopSpeaking();
  stopAmbient();
  stopAudio();
});

// 跨标签页同步：同一浏览器开两个标签页（如家长端 + 老师端）时，数据改动会自动刷新。
let storageTimer = null;
window.addEventListener('storage', (event) => {
  if (event.key !== 'xingpan:state:v1') return;
  clearTimeout(storageTimer);
  storageTimer = setTimeout(() => {
    api.reloadFromStorage();
    applySettings(api.getSettings());
    const active = document.activeElement;
    const typing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
    if (activeRole && !typing) rerenderCurrent();
  }, 120);
});

api.init();
applySettings(api.getSettings());
if (!location.hash) {
  history.replaceState(null, '', '#/');
}
route();
