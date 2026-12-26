import * as api from '../services/api.js';
import { leaveRole } from '../services/auth.js';
import { speak, stopSpeaking, setSpeechEnabled } from '../services/speech.js';
import { createRecorder, formatSeconds } from '../services/recorder.js';
import { AMBIENT_SOUNDS, playAmbient, stopAmbient } from '../services/sound.js';
import { renderCharacter, renderSceneDecor, renderSticker, SCENE_BACKGROUNDS } from '../data/art.js';
import { APP_META } from '../data/content.js';
import { icon, esc, toast, openModal, confirmDialog, uid, navigate, formatDate } from '../utils/dom.js';
import { playAudioById, stopAudio } from '../utils/audioPlayer.js';

function freshStudio() {
  return {
    editingId: null,
    scene: 'room',
    items: [],
    title: '',
    text: '',
    audioId: null,
    recordedBlob: null,
    recordedUrl: null,
    recState: 'idle',
    recSeconds: 0,
    selectedUid: null,
  };
}

const view = {
  mode: 'photo',
  space: null,
  categoryId: 'want',
  current: null,
  body: { sensationId: null, supportId: null, custom: null },
  creative: { characterId: 'fox', sceneId: 'room', soundId: 'quiet', tokenIds: [], custom: null },
  studio: freshStudio(),
};

let activeRecorder = null;
let autoSpeakTimer = null;
let studioRecorder = null;
let corePulseTimer = null;

/* ------------------------------------------------------------------ */
/* 通用小工具                                                          */
/* ------------------------------------------------------------------ */

function muted() {
  return !view.space?.settings?.voice;
}

function logMoment(payload) {
  try {
    api.logMoment(payload);
  } catch {
    // 记录失败不影响表达
  }
}

function findCategory(id) {
  return view.space.library.find((c) => c.id === id) || view.space.library[0];
}

function findCreativeCharacter(id) {
  return view.space.characters.find((c) => c.id === id) || view.space.characters[0];
}

function findCreativeScene(id) {
  return view.space.scenes.find((s) => s.id === id) || view.space.scenes[0];
}

/* ------------------------------------------------------------------ */
/* 外壳                                                                */
/* ------------------------------------------------------------------ */

function childShellHTML(modeHTML) {
  const s = view.space.settings;
  const mode = view.mode;
  const modes = [
    { id: 'photo', label: '图片卡', visual: `<img src="./assets/images/water.jpg" alt="" />` },
    { id: 'body', label: '我的身体', visual: `<img src="./assets/images/loud.jpg" alt="" />` },
    { id: 'creative', label: '创意台', visual: renderCharacter('fox') },
    { id: 'studio', label: '我的创作', visual: renderSticker('star') },
  ];
  return `
    <div class="child-shell mode-${mode}">
      <header class="child-topbar">
        <div class="child-topbar-inner">
          <div class="child-brand">
            <span class="brand-mark">${icon('star')}</span>
            <div class="child-brand-text">
              <strong>${esc(view.space.child.name)}的空间</strong>
              <span>${APP_META.name} · ${APP_META.version}</span>
            </div>
          </div>
          <nav class="child-mode-switch" aria-label="表达方式">
            ${modes
              .map(
                (m) => `
              <a class="child-mode-btn ${mode === m.id ? 'is-active' : ''}" href="#/child/${m.id}" aria-label="${m.label}" title="${m.label}" ${mode === m.id ? 'aria-current="page"' : ''}>
                <span class="mode-visual" aria-hidden="true">${m.visual}</span><span class="mode-label">${m.label}</span>
              </a>`,
              )
              .join('')}
          </nav>
          <div class="child-top-actions">
            <button class="pill-btn js-voice-toggle" type="button" aria-pressed="${s.voice ? 'true' : 'false'}" aria-label="切换朗读声音" title="切换朗读声音">
              ${icon(s.voice ? 'volume' : 'volumeOff')}<span>${s.voice ? '声音开' : '声音关'}</span>
            </button>
            <button class="pill-btn" type="button" data-open-settings aria-label="显示与声音设置" title="显示与声音设置">
              ${icon('sliders')}<span>设置</span>
            </button>
            <button class="pill-btn" type="button" data-switch-role title="回到入口" aria-label="回到入口">
              ${icon('switch')}<span>入口</span>
            </button>
          </div>
          <div class="child-corebar" role="group" aria-label="常驻核心词">
            ${view.space.coreWords
              .map(
                (w) => `
              <button class="core-word tone-${w.tone}" type="button" data-core-word="${w.id}" aria-label="${esc(w.label)}" title="${esc(w.label)}" aria-pressed="false">
                ${icon(w.icon)}<span>${esc(w.label)}</span>
              </button>`,
              )
              .join('')}
          </div>
          <p class="sr-only" id="core-announce" aria-live="polite"></p>
        </div>
      </header>
      <main id="main" class="child-main">
        ${modeHTML}
      </main>
    </div>`;
}

function handleCoreWord(id, root) {
  const word = view.space.coreWords.find((w) => w.id === id);
  if (!word) return;
  if (word.id === 'stop') {
    stopSpeaking();
    stopAmbient();
    stopAudio();
    view.creative.soundId = 'quiet';
    if (view.mode === 'creative') paintCreative();
  }
  clearTimeout(corePulseTimer);
  root.querySelectorAll('.core-word').forEach((b) => {
    const active = b.getAttribute('data-core-word') === id;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  corePulseTimer = window.setTimeout(() => {
    root.querySelectorAll('.core-word.is-active').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-pressed', 'false');
    });
  }, 2200);
  const announce = root.querySelector('#core-announce');
  if (announce) announce.textContent = `你说了：${word.label}`;
  logMoment({ text: word.speak, source: 'core' });

  if (view.mode === 'photo') {
    root.querySelectorAll('.photo-card.is-selected').forEach((c) => c.classList.remove('is-selected'));
    view.current = { type: 'core', text: word.speak, icon: word.icon, tone: word.tone };
    renderPhotoDock();
    speakCurrent(false);
    return;
  }
  if (view.mode === 'body') {
    const dock = document.getElementById('body-dock');
    dock?.classList.add('is-speaking');
    speak(word.speak, { force: false, onEnd: () => dock?.classList.remove('is-speaking') });
    return;
  }
  speak(word.speak, { force: false });
}

function bindChildHeader(root) {
  root.querySelectorAll('[data-switch-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      leaveRole();
      navigate('');
    });
  });
  root.querySelectorAll('[data-open-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('xingpan:open-settings'));
    });
  });
  root.querySelectorAll('.js-voice-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !view.space.settings.voice;
      view.space.settings = api.updateSettings({ voice: next });
      setSpeechEnabled(next);
      if (!next) stopSpeaking();
      root.querySelectorAll('.js-voice-toggle').forEach((b) => {
        b.setAttribute('aria-pressed', String(next));
        b.innerHTML = `${icon(next ? 'volume' : 'volumeOff')}<span>${next ? '声音开' : '声音关'}</span>`;
      });
    });
  });
  root.querySelectorAll('[data-core-word]').forEach((btn) => {
    btn.addEventListener('click', () => handleCoreWord(btn.getAttribute('data-core-word'), root));
  });
}

/* ------------------------------------------------------------------ */
/* 真实图片型（图片卡）                                                 */
/* ------------------------------------------------------------------ */

function photoGridHTML() {
  const category = findCategory(view.categoryId);
  return category.items
    .map(
      (item) => `
      <button class="photo-card tone-${category.tone}" type="button" data-item-id="${item.id}" aria-label="${esc(category.label + item.label)}">
        <span class="photo-card-img"><img src="./assets/images/${item.img}.jpg" alt="" loading="lazy" /></span>
        <span class="photo-card-label">${esc(item.label)}</span>
      </button>`,
    )
    .join('');
}

function photoDockHTML() {
  const current = view.current;
  if (!current) {
    return `
      <div class="dock-empty">
        <div class="dock-placeholder-icon">${icon('hand')}</div>
        <div>
          <strong>选一张图片</strong>
          <p>我会把它读出来。</p>
        </div>
      </div>
      <div class="dock-actions">
        <button class="btn btn-secondary" type="button" data-open-custom aria-label="自己说或打字" title="自己说 / 打字">${icon('message')}<span>自己说 / 打字</span></button>
      </div>`;
  }
  if (current.type === 'voice') {
    return `
      <div class="dock-current">
        <div class="expression-thumb is-icon">${icon('mic')}</div>
        <div class="expression-text">
          <span class="expression-kicker">用我的声音</span>
          <strong>我用声音说了一句话</strong>
        </div>
      </div>
      <div class="dock-actions">
        <button class="btn btn-primary btn-lg" type="button" data-play-current-voice aria-label="听听我的声音" title="听听我的声音">${icon('play')}<span>听听我的声音</span></button>
        <button class="btn btn-secondary" type="button" data-clear-current aria-label="清空" title="清空">${icon('x')}<span>清空</span></button>
        <button class="btn btn-ghost" type="button" data-open-custom aria-label="再说一句" title="再说一句">${icon('message')}<span>再说一句</span></button>
      </div>`;
  }
  const isCore = current.type === 'core';
  const thumb = current.img
    ? `<img src="./assets/images/${current.img}.jpg" alt="" />`
    : icon(isCore ? current.icon : current.type === 'custom' ? 'message' : 'hand');
  const thumbTone = current.tone ? ` tone-${current.tone}` : '';
  const kicker = isCore ? '常驻核心词' : current.type === 'custom' ? '我自己说的' : '我想说';
  return `
    <div class="dock-current">
      <div class="expression-thumb ${current.img ? '' : 'is-icon'}${thumbTone}">${thumb}</div>
      <div class="expression-text">
        <span class="expression-kicker">${kicker}</span>
        <strong>${esc(current.text)}</strong>
      </div>
    </div>
    <div class="dock-actions">
      <button class="btn btn-primary btn-lg" type="button" data-speak-current aria-label="说给我听" title="说给我听">${icon('volume')}<span>说给我听</span></button>
      <button class="btn btn-secondary" type="button" data-clear-current aria-label="清空" title="清空">${icon('x')}<span>清空</span></button>
      <button class="btn btn-ghost" type="button" data-open-custom aria-label="自己说或打字" title="自己说 / 打字">${icon('message')}<span>自己说 / 打字</span></button>
    </div>`;
}

function photoHTML() {
  const category = findCategory(view.categoryId);
  return `
    <section class="child-photo" id="photo-view">
      <header class="child-intro">
        <p class="child-kicker">${icon('hand')} 点一张图，说出你想说的</p>
        <h1 class="child-title">今天，你想说什么？</h1>
      </header>
      <div class="category-tabs" role="tablist" aria-label="表达分类">
        ${view.space.library
          .map(
            (cat) => `
          <button class="cat-tab tone-${cat.tone} ${cat.id === category.id ? 'is-active' : ''}" type="button" role="tab" aria-selected="${cat.id === category.id}" aria-label="${esc(cat.label)}" title="${esc(cat.label)}" data-cat="${cat.id}">
            <span class="cat-thumb" aria-hidden="true"><img src="./assets/images/${cat.thumb}.jpg" alt="" /></span>
            <span class="cat-label">${esc(cat.label)}</span>
          </button>`,
          )
          .join('')}
      </div>
      <p class="category-hint" id="category-hint">${esc(category.hint)}</p>
      <div class="photo-grid" id="photo-grid">${photoGridHTML()}</div>
      <p class="child-footnote">不想说也没关系，随便看看也可以。你可以随时换一种方式。</p>
      <div class="expression-dock" id="expression-dock" aria-live="polite">${photoDockHTML()}</div>
    </section>`;
}

function renderPhotoDock() {
  const dock = document.getElementById('expression-dock');
  if (dock) dock.innerHTML = photoDockHTML();
}

function speakCurrent(force = true) {
  const current = view.current;
  if (!current || current.type === 'voice') return;
  const dock = document.getElementById('expression-dock');
  if (dock) dock.classList.add('is-speaking');
  speak(current.text, {
    force,
    onEnd: () => dock?.classList.remove('is-speaking'),
  });
}

function selectPhotoItem(categoryId, itemId) {
  const category = findCategory(categoryId);
  const item = category.items.find((i) => i.id === itemId);
  if (!item) return;
  document.querySelectorAll('.photo-card').forEach((card) => {
    card.classList.toggle('is-selected', card.getAttribute('data-item-id') === itemId && card.getAttribute('data-cat-id') === categoryId);
  });
  document.querySelectorAll('.core-word.is-active').forEach((b) => {
    b.classList.remove('is-active');
    b.setAttribute('aria-pressed', 'false');
  });
  view.current = { type: 'item', text: item.speak, img: item.img, categoryLabel: category.label };
  renderPhotoDock();
  speakCurrent(false);
  logMoment({ text: item.speak, source: 'photo' });
}

function switchPhotoCategory(categoryId) {
  view.categoryId = categoryId;
  const category = findCategory(categoryId);
  document.querySelectorAll('.cat-tab').forEach((tab) => {
    const active = tab.getAttribute('data-cat') === categoryId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  const hint = document.getElementById('category-hint');
  if (hint) hint.textContent = category.hint;
  const grid = document.getElementById('photo-grid');
  if (grid) grid.innerHTML = photoGridHTML();
  document.querySelectorAll('.photo-card').forEach((card) => {
    card.setAttribute('data-cat-id', categoryId);
  });
  speak(category.label, { force: false });
}

function mountPhoto(root) {
  const section = root.querySelector('#photo-view');
  if (!section) return;
  section.querySelectorAll('.photo-card').forEach((card) => card.setAttribute('data-cat-id', view.categoryId));

  section.addEventListener('click', (event) => {
    const tab = event.target.closest('.cat-tab');
    if (tab) {
      switchPhotoCategory(tab.getAttribute('data-cat'));
      return;
    }
    const card = event.target.closest('.photo-card');
    if (card) {
      selectPhotoItem(view.categoryId, card.getAttribute('data-item-id'));
      return;
    }
    if (event.target.closest('[data-speak-current]')) {
      speakCurrent(true);
      return;
    }
    if (event.target.closest('[data-clear-current]')) {
      view.current = null;
      stopSpeaking();
      renderPhotoDock();
      document.querySelectorAll('.photo-card.is-selected').forEach((c) => c.classList.remove('is-selected'));
      return;
    }
    if (event.target.closest('[data-play-current-voice]')) {
      playAudioById(view.current?.audioId);
      return;
    }
    if (event.target.closest('[data-open-custom]')) {
      openCustomModal({
        onText: (text) => {
          view.current = { type: 'custom', text };
          renderPhotoDock();
          speakCurrent(true);
          logMoment({ text, source: 'custom' });
        },
        onVoice: (audioId) => {
          view.current = { type: 'voice', text: '我用声音说了一句话', audioId };
          renderPhotoDock();
          playAudioById(audioId);
          logMoment({ text: '（用声音表达了想法）', source: 'custom', audioId });
        },
      });
    }
  });
}

/* ------------------------------------------------------------------ */
/* 我的身体（感觉与身体状态 + 可以怎么帮我）                            */
/* ------------------------------------------------------------------ */

function findBodySensation(id) {
  return view.space.body.sensations.find((s) => s.id === id) || null;
}

function findBodySupport(id) {
  return view.space.body.supports.find((s) => s.id === id) || null;
}

function bodyParts() {
  return {
    s: findBodySensation(view.body.sensationId),
    h: findBodySupport(view.body.supportId),
  };
}

function bodyText() {
  const b = view.body;
  if (b.custom?.type === 'voice') return '我用声音说了一句话';
  if (b.custom?.type === 'text') return b.custom.text;
  const { s, h } = bodyParts();
  return [s?.speak, h?.speak].filter(Boolean).join('。');
}

function bodyDockHTML() {
  const b = view.body;
  const text = bodyText();
  if (!text) {
    return `
      <div class="dock-empty">
        <div class="dock-placeholder-icon">${icon('heart')}</div>
        <div>
          <strong>我的身体</strong>
          <p>点一张图，告诉我现在的感觉。</p>
        </div>
      </div>
      <div class="dock-actions">
        <button class="btn btn-secondary" type="button" data-open-body-custom aria-label="自己说或录音" title="自己说 / 录音">${icon('message')}<span>自己说 / 录音</span></button>
      </div>`;
  }
  if (b.custom?.type === 'voice') {
    return `
      <div class="dock-current">
        <div class="expression-thumb is-icon">${icon('mic')}</div>
        <div class="expression-text">
          <span class="expression-kicker">用我的声音</span>
          <strong>我用声音说了一句话</strong>
        </div>
      </div>
      <div class="dock-actions">
        <button class="btn btn-primary btn-lg" type="button" data-body-play-voice aria-label="听听我的声音" title="听听我的声音">${icon('play')}<span>听听我的声音</span></button>
        <button class="btn btn-secondary" type="button" data-body-clear aria-label="清空" title="清空">${icon('x')}<span>清空</span></button>
        <button class="btn btn-ghost" type="button" data-open-body-custom aria-label="再说一句" title="再说一句">${icon('message')}<span>再说一句</span></button>
      </div>`;
  }
  const { s, h } = bodyParts();
  const thumbSource = h || s;
  const thumbTone = thumbSource?.tone ? ` tone-${thumbSource.tone}` : '';
  const thumb = thumbSource?.img
    ? `<img src="./assets/images/${thumbSource.img}.jpg" alt="" />`
    : icon(b.custom?.type === 'text' ? 'message' : 'heart');
  const isCustomText = b.custom?.type === 'text';
  const chips = isCustomText
    ? ''
    : [
        s ? `<span class="mini-token tone-${s.tone}">${esc(s.label)}</span>` : '',
        h ? `<span class="mini-token tone-${h.tone}">${esc(h.label)}</span>` : '',
      ]
        .filter(Boolean)
        .join('');
  return `
    <div class="dock-current">
      <div class="expression-thumb ${thumbSource?.img ? '' : 'is-icon'}${thumbTone}">${thumb}</div>
      <div class="expression-text">
        <span class="expression-kicker">${isCustomText ? '我自己说的' : '我的身体'}</span>
        <strong>${esc(text)}</strong>
        ${chips ? `<div class="dock-chip-row">${chips}</div>` : ''}
      </div>
    </div>
    <div class="dock-actions">
      <button class="btn btn-primary btn-lg" type="button" data-body-speak aria-label="说给我听" title="说给我听">${icon('volume')}<span>说给我听</span></button>
      <button class="btn btn-secondary" type="button" data-body-clear aria-label="清空" title="清空">${icon('x')}<span>清空</span></button>
      <button class="btn btn-ghost" type="button" data-open-body-custom aria-label="自己说或录音" title="自己说 / 录音">${icon('message')}<span>自己说 / 录音</span></button>
    </div>`;
}

function bodyCardsHTML(list, kind, selectedId) {
  return list
    .map(
      (item) => `
      <button class="body-card tone-${item.tone} ${selectedId === item.id ? 'is-selected' : ''}" type="button" data-${kind}="${item.id}" aria-label="${esc(item.speak)}" aria-pressed="${selectedId === item.id}" title="${esc(item.label)}">
        <span class="body-card-img"><img src="./assets/images/${item.img}.jpg" alt="" loading="lazy" /></span>
        <span class="body-card-label">${esc(item.label)}</span>
      </button>`,
    )
    .join('');
}

function bodyHTML() {
  const b = view.body;
  const { sensations, supports } = view.space.body;
  return `
    <section class="child-body" id="body-view">
      <header class="child-intro body-intro">
        <p class="child-kicker">${icon('heart')} 我的身体</p>
        <h1 class="child-title">我现在感觉怎么样？</h1>
      </header>
      <div class="body-panel">
        <section class="body-section">
          <h2 class="body-heading"><span class="step-dot">1</span><span class="body-heading-text">我现在的感觉</span></h2>
          <div class="body-grid sensation-grid" id="body-sensations">${bodyCardsHTML(sensations, 'sensation', b.sensationId)}</div>
        </section>
        <section class="body-section">
          <h2 class="body-heading"><span class="step-dot">2</span><span class="body-heading-text">可以怎么帮我</span></h2>
          <div class="body-grid support-grid" id="body-supports">${bodyCardsHTML(supports, 'support', b.supportId)}</div>
        </section>
      </div>
      <p class="child-footnote">不用一次选对。大人可以和你一起看，也可以什么都不选。</p>
      <div class="expression-dock body-dock" id="body-dock" aria-live="polite">${bodyDockHTML()}</div>
    </section>`;
}

function paintBody() {
  const b = view.body;
  document.querySelectorAll('.body-card[data-sensation]').forEach((c) => {
    const active = c.getAttribute('data-sensation') === b.sensationId;
    c.classList.toggle('is-selected', active);
    c.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.body-card[data-support]').forEach((c) => {
    const active = c.getAttribute('data-support') === b.supportId;
    c.classList.toggle('is-selected', active);
    c.setAttribute('aria-pressed', String(active));
  });
  const dock = document.getElementById('body-dock');
  if (dock) dock.innerHTML = bodyDockHTML();
}

function speakBody(force = true) {
  if (view.body.custom?.type === 'voice') {
    playAudioById(view.body.custom.audioId);
    return;
  }
  const text = bodyText();
  if (!text) return;
  const dock = document.getElementById('body-dock');
  dock?.classList.add('is-speaking');
  speak(text, { force, onEnd: () => dock?.classList.remove('is-speaking') });
}

function mountBody(root) {
  const section = root.querySelector('#body-view');
  if (!section) return;
  section.addEventListener('click', (event) => {
    const sensationBtn = event.target.closest('[data-sensation]');
    if (sensationBtn) {
      view.body.custom = null;
      view.body.sensationId = sensationBtn.getAttribute('data-sensation');
      paintBody();
      speakBody(false);
      logMoment({ text: bodyText(), source: 'body' });
      return;
    }
    const supportBtn = event.target.closest('[data-support]');
    if (supportBtn) {
      view.body.custom = null;
      view.body.supportId = supportBtn.getAttribute('data-support');
      paintBody();
      speakBody(false);
      logMoment({ text: bodyText(), source: 'body' });
      return;
    }
    if (event.target.closest('[data-body-speak]')) {
      speakBody(true);
      return;
    }
    if (event.target.closest('[data-body-clear]')) {
      view.body = { sensationId: null, supportId: null, custom: null };
      stopSpeaking();
      stopAudio();
      paintBody();
      return;
    }
    if (event.target.closest('[data-body-play-voice]')) {
      playAudioById(view.body.custom?.audioId);
      return;
    }
    if (event.target.closest('[data-open-body-custom]')) {
      openCustomModal({
        onText: (text) => {
          view.body = { sensationId: null, supportId: null, custom: { type: 'text', text } };
          paintBody();
          speakBody(true);
          logMoment({ text, source: 'body' });
        },
        onVoice: (audioId) => {
          view.body = { sensationId: null, supportId: null, custom: { type: 'voice', audioId } };
          paintBody();
          playAudioById(audioId);
          logMoment({ text: '（用声音表达了想法）', source: 'body', audioId });
        },
      });
    }
  });
}

/* ------------------------------------------------------------------ */
/* “我自己说”弹窗（图片卡 / 我的身体 / 创意台共用）                       */
/* ------------------------------------------------------------------ */

function customRecorderHTML(st) {
  const state = st?.state || 'idle';
  if (state === 'requesting' || state === 'recording') {
    return `
      <div class="recorder-live">
        <span class="rec-dot" aria-hidden="true"></span>
        <span>${state === 'requesting' ? '正在准备麦克风…' : `正在录音 ${formatSeconds(st.seconds)}`}</span>
        <button class="btn btn-secondary" type="button" data-rec-stop>${icon('stop')}<span>停止</span></button>
      </div>`;
  }
  if (state === 'done') {
    return `
      <div class="recorder-done">
        <audio controls src="${st.url}"></audio>
        <div class="recorder-actions">
          <button class="btn btn-primary" type="button" data-rec-confirm>${icon('check')}<span>就用这个声音</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-rec-reset>重录</button>
        </div>
      </div>`;
  }
  if (state === 'denied' || state === 'unsupported' || state === 'error') {
    const msg =
      state === 'denied'
        ? '没有拿到麦克风权限。可以在浏览器地址栏允许后再试，或者直接用上面的打字。'
        : state === 'unsupported'
          ? '这个浏览器暂时不能录音，用打字也完全可以。'
          : '录音没有成功，可以再试一次，或者直接打字。';
    return `
      <p class="recorder-msg" role="status">${msg}</p>
      <button class="btn btn-secondary" type="button" data-rec-start>${icon('mic')}<span>再试一次</span></button>`;
  }
  return `
    <button class="btn btn-secondary record-btn" type="button" data-rec-start>${icon('mic')}<span>点一下，开始录音</span></button>
    <p class="field-hint">只用说出你想说的，不用很长。</p>`;
}

function openCustomModal({ onText, onVoice }) {
  stopSpeaking();
  let lastBlob = null;
  let recorder = null;
  const showText = Boolean(view.space.settings.childText);
  const textBlock = `
      <div class="custom-block">
        <label class="field-label" for="custom-text">打几个字（可请家长或大孩子帮忙）</label>
        <div class="custom-row">
          <input id="custom-text" class="input" type="text" maxlength="60" placeholder="例如：我想回家" autocomplete="off" aria-label="打几个字" />
          <button class="btn btn-primary" type="button" data-custom-send aria-label="说出来" title="说出来">${icon('volume')}<span>说出来</span></button>
        </div>
      </div>`;
  const voiceBlock = `
      <div class="custom-block">
        <div class="field-label">用我的声音说</div>
        <div id="custom-recorder" class="recorder-box">${customRecorderHTML({ state: 'idle' })}</div>
      </div>`;
  const body = `
    <div class="custom-modal">
      ${
        showText
          ? `${textBlock}<div class="soft-divider"><span>或者，用我的声音说</span></div>${voiceBlock}`
          : `${voiceBlock}
             <details class="custom-text-details">
               <summary>${icon('message')}<span>家长 / 大孩子：打字（可选）</span></summary>
               <div class="custom-text-details-body">${textBlock}</div>
             </details>`
      }
      <p class="field-hint">不想说也没关系，关掉这个窗口就可以。</p>
    </div>`;

  openModal({
    title: '我自己说',
    subtitle: '可以录一段自己的声音；也可以请家长或大孩子帮忙打字。',
    body,
    size: 'modal-sm',
    onMount(el, close) {
      const recBox = el.querySelector('#custom-recorder');
      recorder = createRecorder({
        onState: (st) => {
          if (st.state === 'done') lastBlob = st.blob;
          if (st.state !== 'done') lastBlob = null;
          if (recBox) recBox.innerHTML = customRecorderHTML(st);
        },
      });
      activeRecorder = recorder;

      el.addEventListener('click', async (event) => {
        const btn = event.target.closest('button');
        if (!btn) return;
        if (btn.matches('[data-custom-send]')) {
          const input = el.querySelector('#custom-text');
          const text = input.value.trim();
          if (!text) {
            toast('先打几个字试试。');
            input.focus();
            return;
          }
          recorder?.destroy();
          activeRecorder = null;
          close();
          onText?.(text);
          return;
        }
        if (btn.matches('[data-rec-start]')) recorder?.start();
        if (btn.matches('[data-rec-stop]')) recorder?.stop();
        if (btn.matches('[data-rec-reset]')) {
          lastBlob = null;
          recorder?.reset();
        }
        if (btn.matches('[data-rec-confirm]')) {
          if (!lastBlob) return;
          const audioId = uid('voice');
          await api.putAudio(audioId, lastBlob);
          recorder?.destroy();
          activeRecorder = null;
          close();
          onVoice?.(audioId);
        }
      });
    },
    onClose() {
      recorder?.destroy();
      if (activeRecorder === recorder) activeRecorder = null;
    },
  });
}

/* ------------------------------------------------------------------ */
/* 创意互动型（创意台）                                                 */
/* ------------------------------------------------------------------ */

function creativeTokens() {
  return view.creative.tokenIds
    .map((id) => view.space.tokens.find((t) => t.id === id))
    .filter(Boolean);
}

function creativeSentence() {
  return creativeTokens().map((t) => t.label);
}

function creativeSpeakText() {
  return creativeTokens()
    .map((t) => t.speak)
    .join('，');
}

function creativeBubbleText() {
  const custom = view.creative.custom;
  if (custom) return custom.type === 'voice' ? '我用声音说了一句话' : custom.text;
  const labels = creativeSentence();
  if (labels.length) return labels.join('，');
  const character = findCreativeCharacter(view.creative.characterId);
  return `你好，我是${character.name}`;
}

function soundStatusText() {
  const sound = AMBIENT_SOUNDS.find((s) => s.id === view.creative.soundId) || AMBIENT_SOUNDS[0];
  if (sound.id === 'quiet') return '现在很安静。想听的话，可以点上面的声音。';
  return `正在播放：${sound.label}（${sound.desc}）。点「安静」可以停止。`;
}

function creativeDockHTML() {
  const custom = view.creative.custom;
  const tokens = creativeTokens();
  const hasText = custom ? custom.type === 'text' : tokens.length > 0;
  const hasVoice = custom?.type === 'voice';
  const preview =
    custom?.type === 'voice'
      ? '我用声音说了一句话'
      : custom?.type === 'text'
        ? custom.text
        : tokens.length
          ? tokens.map((t) => t.label).join('，')
          : '';
  return `
    <div class="creative-dock-preview">
      <span class="expression-kicker">${custom ? '我自己说的' : '我想说'}</span>
      ${preview ? `<strong>${esc(preview)}</strong>` : '<p class="dock-hint">点上面的词，组成你想说的话；最多选三个。</p>'}
      ${tokens.length && !custom ? `<div class="dock-chip-row">${tokens.map((t) => `<span class="mini-token tone-${t.tone}">${icon(t.icon)}${esc(t.label)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="dock-actions">
      ${hasVoice ? `<button class="btn btn-primary btn-lg" type="button" data-play-custom-voice aria-label="听听我的声音" title="听听我的声音">${icon('play')}<span>听听我的声音</span></button>` : `<button class="btn btn-primary btn-lg" type="button" data-creative-speak aria-label="说给我听" title="说给我听" ${hasText ? '' : 'disabled'}>${icon('volume')}<span>说给我听</span></button>`}
      <button class="btn btn-secondary" type="button" data-creative-custom aria-label="自己说或录音" title="自己说 / 录音">${icon('message')}<span>自己说 / 录音</span></button>
      <button class="btn btn-ghost" type="button" data-creative-clear aria-label="清空" title="清空" ${hasText || hasVoice ? '' : 'disabled'}>${icon('x')}<span>清空</span></button>
    </div>`;
}

function creativeHTML() {
  const c = view.creative;
  const character = findCreativeCharacter(c.characterId);
  const scene = findCreativeScene(c.sceneId);
  const sentence = creativeBubbleText();
  return `
    <section class="child-creative" id="creative-view">
      <div class="creative-layout">
        <div class="creative-left">
          <div class="creative-stage" id="creative-stage" style="background:${SCENE_BACKGROUNDS[scene.id]}">
            <div class="stage-decor" id="stage-decor">${renderSceneDecor(scene.id)}</div>
            <div class="stage-character" id="stage-character">${renderCharacter(character.id)}</div>
            <div class="stage-bubble ${sentence ? 'is-visible' : ''}" id="stage-bubble">${esc(sentence)}</div>
            <div class="stage-label">${icon('sparkles')}<span>${esc(character.name)}的小舞台</span></div>
          </div>
          <p class="creative-hint">选一个伙伴、一个地方、一种声音，再点点看你想说什么。</p>
        </div>

        <div class="creative-controls" id="creative-controls">
          <section class="control-block">
            <h2 class="control-title"><span class="step-dot">1</span><span class="control-title-text">选一个伙伴</span></h2>
            <div class="character-row">
              ${view.space.characters
                .map(
                  (ch) => `
                <button class="character-chip tone-${ch.tone} ${ch.id === c.characterId ? 'is-active' : ''}" type="button" data-char="${ch.id}" aria-label="${esc(ch.name)}" title="${esc(ch.name)}" aria-pressed="${ch.id === c.characterId}">
                  <span class="character-chip-art">${renderCharacter(ch.id)}</span>
                  <span class="character-chip-name">${esc(ch.name)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="control-block">
            <h2 class="control-title"><span class="step-dot">2</span><span class="control-title-text">选一个地方</span></h2>
            <div class="scene-row">
              ${view.space.scenes
                .map(
                  (sc) => `
                <button class="scene-chip ${sc.id === c.sceneId ? 'is-active' : ''}" type="button" data-scene="${sc.id}" aria-label="${esc(sc.name)}" title="${esc(sc.name)}" aria-pressed="${sc.id === c.sceneId}">
                  <span class="scene-swatch" style="background:${SCENE_BACKGROUNDS[sc.id]}">${renderSceneDecor(sc.id)}</span>
                  <span class="scene-name">${esc(sc.name)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="control-block">
            <h2 class="control-title"><span class="step-dot">3</span><span class="control-title-text">选一个声音</span></h2>
            <div class="sound-row">
              ${AMBIENT_SOUNDS.map(
                (snd) => `
                <button class="sound-chip ${snd.id === c.soundId ? 'is-active' : ''}" type="button" data-sound="${snd.id}" aria-label="${esc(snd.label)}" title="${esc(snd.label)}" aria-pressed="${snd.id === c.soundId}">
                  ${icon(snd.icon)}<span class="sound-label">${esc(snd.label)}</span>
                </button>`,
              ).join('')}
            </div>
            <p class="sound-status" id="sound-status">${esc(soundStatusText())}</p>
          </section>

          <section class="control-block">
            <h2 class="control-title"><span class="step-dot">4</span><span class="control-title-text">我想说</span></h2>
            <div class="token-grid" id="creative-tokens">
              ${view.space.tokens
                .map(
                  (t) => `
                <button class="token-chip tone-${t.tone} ${c.tokenIds.includes(t.id) ? 'is-active' : ''}" type="button" data-token="${t.id}" aria-label="${esc(t.label)}" title="${esc(t.label)}" aria-pressed="${c.tokenIds.includes(t.id)}">
                  <span class="token-visual ${t.img ? 'has-img' : ''}" aria-hidden="true">${t.img ? `<img src="./assets/images/${t.img}.jpg" alt="" loading="lazy" />` : icon(t.icon)}</span>
                  <span class="token-label">${esc(t.label)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>
        </div>
      </div>
      <div class="expression-dock creative-dock" id="creative-dock" aria-live="polite">${creativeDockHTML()}</div>
    </section>`;
}

function paintCreative() {
  const c = view.creative;
  const character = findCreativeCharacter(c.characterId);
  const scene = findCreativeScene(c.sceneId);
  const stage = document.getElementById('creative-stage');
  const decor = document.getElementById('stage-decor');
  const charEl = document.getElementById('stage-character');
  const bubble = document.getElementById('stage-bubble');
  const dock = document.getElementById('creative-dock');
  const soundStatus = document.getElementById('sound-status');
  if (stage) stage.style.background = SCENE_BACKGROUNDS[scene.id];
  if (decor) decor.innerHTML = renderSceneDecor(scene.id);
  if (charEl) charEl.innerHTML = renderCharacter(character.id);
  if (bubble) {
    const text = creativeBubbleText();
    bubble.textContent = text;
    bubble.classList.add('is-visible');
  }
  const label = document.querySelector('.stage-label span');
  if (label) label.textContent = `${character.name}的小舞台`;
  document.querySelectorAll('[data-char]').forEach((b) => {
    const active = b.getAttribute('data-char') === c.characterId;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-scene]').forEach((b) => {
    const active = b.getAttribute('data-scene') === c.sceneId;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-sound]').forEach((b) => {
    const active = b.getAttribute('data-sound') === c.soundId;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-token]').forEach((b) => {
    const active = c.tokenIds.includes(b.getAttribute('data-token'));
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  if (soundStatus) soundStatus.textContent = soundStatusText();
  if (dock) dock.innerHTML = creativeDockHTML();
}

function playCreativeAnimation() {
  const charEl = document.getElementById('stage-character');
  const bubble = document.getElementById('stage-bubble');
  charEl?.classList.add('is-speaking');
  bubble?.classList.add('is-speaking');
  window.setTimeout(() => {
    charEl?.classList.remove('is-speaking');
    bubble?.classList.remove('is-speaking');
  }, 1600);
}

function speakCreative({ log = true, force = false } = {}) {
  const custom = view.creative.custom;
  if (custom?.type === 'voice') {
    playAudioById(custom.audioId);
    return;
  }
  const text = custom?.type === 'text' ? custom.text : creativeSpeakText();
  if (!text) {
    toast('先选一句想说的话。');
    return;
  }
  playCreativeAnimation();
  speak(text, { force: force || log });
  if (log) logMoment({ text, source: 'creative' });
}

function mountCreative(root) {
  const section = root.querySelector('#creative-view');
  if (!section) return;

  section.addEventListener('click', (event) => {
    const charBtn = event.target.closest('[data-char]');
    if (charBtn) {
      view.creative.characterId = charBtn.getAttribute('data-char');
      clearTimeout(autoSpeakTimer);
      paintCreative();
      return;
    }
    const sceneBtn = event.target.closest('[data-scene]');
    if (sceneBtn) {
      view.creative.sceneId = sceneBtn.getAttribute('data-scene');
      paintCreative();
      return;
    }
    const soundBtn = event.target.closest('[data-sound]');
    if (soundBtn) {
      const id = soundBtn.getAttribute('data-sound');
      if (id === 'quiet') {
        stopAmbient();
        view.creative.soundId = 'quiet';
      } else {
        const ok = playAmbient(id);
        if (!ok) {
          toast('当前浏览器不支持环境声，可以继续用图片和文字表达。', 'default');
          view.creative.soundId = 'quiet';
        } else {
          view.creative.soundId = id;
        }
      }
      paintCreative();
      return;
    }
    const tokenBtn = event.target.closest('[data-token]');
    if (tokenBtn) {
      const id = tokenBtn.getAttribute('data-token');
      const arr = view.creative.tokenIds;
      const exists = arr.includes(id);
      if (exists) {
        view.creative.tokenIds = arr.filter((x) => x !== id);
        clearTimeout(autoSpeakTimer);
        stopSpeaking();
        paintCreative();
      } else if (arr.length >= 3) {
        toast('最多选三个，先听听这一句吧。');
      } else {
        view.creative.custom = null;
        view.creative.tokenIds = [...arr, id];
        paintCreative();
        if (!muted()) {
          clearTimeout(autoSpeakTimer);
          autoSpeakTimer = window.setTimeout(() => {
            const text = creativeSpeakText();
            if (text) {
              playCreativeAnimation();
              speak(text, { force: false });
            }
          }, 420);
        }
      }
      return;
    }
    if (event.target.closest('[data-creative-speak]')) {
      clearTimeout(autoSpeakTimer);
      speakCreative({ log: true, force: true });
      return;
    }
    if (event.target.closest('[data-play-custom-voice]')) {
      playAudioById(view.creative.custom?.audioId);
      return;
    }
    if (event.target.closest('[data-creative-clear]')) {
      clearTimeout(autoSpeakTimer);
      stopSpeaking();
      view.creative.tokenIds = [];
      view.creative.custom = null;
      paintCreative();
      return;
    }
    if (event.target.closest('[data-creative-custom]')) {
      openCustomModal({
        onText: (text) => {
          view.creative.custom = { type: 'text', text };
          paintCreative();
          speakCreative({ log: true, force: true });
        },
        onVoice: async (audioId) => {
          view.creative.custom = { type: 'voice', audioId };
          paintCreative();
          playAudioById(audioId);
          logMoment({ text: '（用声音表达了想法）', source: 'creative', audioId });
        },
      });
    }
  });
}

/* ------------------------------------------------------------------ */
/* 自由创作（我的创作）                                                 */
/* ------------------------------------------------------------------ */

function studioItemLabel(item) {
  if (item.kind === 'character') {
    return view.space.characters.find((c) => c.id === item.ref)?.name || '伙伴';
  }
  return view.space.stickers.find((s) => s.id === item.ref)?.name || '贴纸';
}

function canvasItemsHTML(items, selectedUid = null, preview = false) {
  return items
    .map(
      (item) => `
      <div class="studio-item ${selectedUid === item.uid ? 'is-selected' : ''} ${preview ? 'is-preview' : ''}" data-uid="${esc(item.uid)}" data-kind="${item.kind}" style="left:${item.x}%;top:${item.y}%;--s:${item.scale};" title="${esc(studioItemLabel(item))}">
        ${item.kind === 'character' ? renderCharacter(item.ref) : renderSticker(item.ref)}
      </div>`,
    )
    .join('');
}

function studioToolbarHTML() {
  const st = view.studio;
  if (!st.selectedUid) {
    return `<span class="studio-toolbar-hint">${icon('hand')} 点一下画布里的图案，可以拖动它；选中后能放大、缩小或移除。</span>`;
  }
  const item = st.items.find((i) => i.uid === st.selectedUid);
  if (!item) {
    return `<span class="studio-toolbar-hint">${icon('hand')} 点一下画布里的图案，可以拖动它；选中后能放大、缩小或移除。</span>`;
  }
  return `
    <span class="studio-toolbar-name">已选中：${esc(studioItemLabel(item))}</span>
    <div class="studio-toolbar-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-item-scale-up aria-label="放大" title="放大">${icon('plus')}<span>放大</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-item-scale-down aria-label="缩小" title="缩小">${icon('minus')}<span>缩小</span></button>
      <button class="btn btn-ghost btn-sm" type="button" data-item-remove aria-label="移除" title="移除">${icon('trash')}<span>移除</span></button>
    </div>`;
}

function studioRecorderHTML(st) {
  if (st.recState === 'requesting' || st.recState === 'recording') {
    return `
      <div class="recorder-live">
        <span class="rec-dot" aria-hidden="true"></span>
        <span>${st.recState === 'requesting' ? '正在准备麦克风…' : `正在录音 ${formatSeconds(st.recSeconds)}`}</span>
        <button class="btn btn-secondary" type="button" data-studio-rec-stop aria-label="停止录音" title="停止录音">${icon('stop')}<span>停止</span></button>
      </div>`;
  }
  if (st.recState === 'denied' || st.recState === 'unsupported' || st.recState === 'error') {
    const msg =
      st.recState === 'denied'
        ? '没有拿到麦克风权限，可以在浏览器地址栏允许后再试，或者只写文字。'
        : st.recState === 'unsupported'
          ? '这个浏览器暂时不能录音，只写文字也完全可以。'
          : '录音没有成功，可以再试一次，或者只写文字。';
    return `
      <p class="recorder-msg" role="status">${msg}</p>
      <button class="btn btn-secondary btn-sm" type="button" data-studio-rec-start aria-label="再试一次录音" title="再试一次">${icon('mic')}<span>再试一次</span></button>`;
  }
  if (st.recState === 'done' && (st.recordedUrl || st.audioId)) {
    return `
      <div class="recorder-done">
        ${st.recordedUrl ? `<audio controls src="${st.recordedUrl}"></audio>` : `<button class="btn btn-secondary btn-sm" type="button" data-play-audio="${esc(st.audioId)}" aria-label="听听已录的语音" title="听听已录的语音">${icon('play')}<span>听听已录的语音</span></button>`}
        <div class="recorder-actions">
          <span class="rec-ok">${icon('check')}<span>已有语音故事</span></span>
          <button class="btn btn-ghost btn-sm" type="button" data-studio-rec-reset aria-label="重录" title="重录">${icon('refresh')}<span>重录</span></button>
        </div>
      </div>`;
  }
  return `
    <button class="btn btn-secondary btn-sm record-btn" type="button" data-studio-rec-start aria-label="录一段我的声音" title="录一段我的声音">${icon('mic')}<span>录一段我的声音</span></button>
    <p class="field-hint">可以讲一讲画的这个故事，也可以只发出你喜欢的声音。</p>`;
}

function studioHTML() {
  const st = view.studio;
  const creations = view.space.creations;
  return `
    <section class="child-studio" id="studio-view">
      <header class="studio-head">
        <div>
          <p class="child-kicker">${icon('wand')} 我的创作</p>
          <h1 class="studio-title">把喜欢的伙伴和图片放在一起，讲一个你的故事。</h1>
        </div>
        <button class="btn btn-secondary" type="button" data-studio-new aria-label="新建空白作品" title="新建空白作品">${icon('plus')}<span>新建空白作品</span></button>
      </header>

      <div class="studio-layout">
        <div class="studio-canvas-wrap">
          <div class="studio-canvas" id="studio-canvas" style="background:${SCENE_BACKGROUNDS[st.scene]}">
            <div class="stage-decor" id="studio-decor">${renderSceneDecor(st.scene)}</div>
            <div class="studio-items-layer" id="studio-items-layer">${canvasItemsHTML(st.items, st.selectedUid)}</div>
            <div class="studio-empty-hint" id="studio-empty-hint" ${st.items.length ? 'hidden' : ''}>${icon('hand')}<span>点「伙伴」或「贴纸」，把它们放进这里</span></div>
          </div>
          <div class="studio-toolbar" id="studio-toolbar" ${!view.space.settings.childText && !st.selectedUid ? 'hidden' : ''}>${studioToolbarHTML()}</div>
        </div>

        <aside class="studio-palette">
          <section class="palette-block">
            <h2 class="palette-title">场景</h2>
            <div class="palette-scenes">
              ${view.space.scenes
                .map(
                  (sc) => `
                <button class="scene-chip ${sc.id === st.scene ? 'is-active' : ''}" type="button" data-studio-scene="${sc.id}" aria-label="${esc(sc.name)}" title="${esc(sc.name)}" aria-pressed="${sc.id === st.scene}">
                  <span class="scene-swatch" style="background:${SCENE_BACKGROUNDS[sc.id]}">${renderSceneDecor(sc.id)}</span>
                  <span class="scene-name">${esc(sc.name)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="palette-block">
            <h2 class="palette-title">伙伴 <small>点一下放进画布</small></h2>
            <div class="palette-characters">
              ${view.space.characters
                .map(
                  (ch) => `
                <button class="palette-char" type="button" data-add-character="${ch.id}" aria-label="添加${esc(ch.name)}" title="添加${esc(ch.name)}">
                  ${renderCharacter(ch.id)}<span class="palette-char-name">${esc(ch.name)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="palette-block">
            <h2 class="palette-title">贴纸 <small>点一下放进画布</small></h2>
            <div class="palette-stickers">
              ${view.space.stickers
                .map(
                  (stk) => `
                <button class="palette-sticker" type="button" data-add-sticker="${stk.id}" aria-label="添加${esc(stk.name)}" title="添加${esc(stk.name)}">
                  ${renderSticker(stk.id)}<span class="palette-sticker-name">${esc(stk.name)}</span>
                </button>`,
                )
                .join('')}
            </div>
          </section>

          <section class="palette-block palette-story">
            <h2 class="palette-title">故事</h2>
            <details class="story-details" ${view.space.settings.childText ? 'open' : ''}>
              <summary>${icon('edit')}<span>家长 / 大孩子：写故事（可选）</span></summary>
              <div class="story-details-body">
                <label class="field-label" for="studio-title">给故事起个名字</label>
                <input id="studio-title" class="input" type="text" maxlength="40" placeholder="例如：小狐和星星的夜晚" value="${esc(st.title)}" autocomplete="off" />
                <label class="field-label" for="studio-text">故事里发生了什么？（可以不写）</label>
                <textarea id="studio-text" class="textarea" rows="3" maxlength="600" placeholder="写一两句，或者只录一段声音也可以。">${esc(st.text)}</textarea>
              </div>
            </details>
            <div class="field-label story-voice-label">用我的声音讲（可选）</div>
            <div id="studio-recorder" class="recorder-box">${studioRecorderHTML(st)}</div>
            <div class="studio-save-row">
              <button class="btn btn-primary" type="button" data-studio-save aria-label="${st.editingId ? '保存修改' : '保存作品'}" title="${st.editingId ? '保存修改' : '保存作品'}">${icon('check')}<span>${st.editingId ? '保存修改' : '保存作品'}</span></button>
              <button class="btn btn-ghost" type="button" data-studio-clear aria-label="清空画布" title="清空画布">${icon('x')}<span>清空画布</span></button>
            </div>
          </section>
        </aside>
      </div>

      <section class="gallery">
        <div class="gallery-head">
          <h2>我保存的作品</h2>
          <span>${creations.length ? `共 ${creations.length} 个故事` : '还没有保存的作品'}</span>
        </div>
        ${
          creations.length
            ? `<div class="gallery-grid">
                ${creations
                  .map(
                    (c) => `
                  <article class="creation-card ${st.editingId === c.id ? 'is-editing' : ''}">
                    <div class="creation-preview" style="background:${SCENE_BACKGROUNDS[c.scene] || SCENE_BACKGROUNDS.room}">
                      ${renderSceneDecor(c.scene)}
                      <div class="creation-items">${canvasItemsHTML(c.items, null, true)}</div>
                    </div>
                    <div class="creation-body">
                      <h3>${esc(c.title)}</h3>
                      ${c.text ? `<p>${esc(c.text)}</p>` : ''}
                      <div class="creation-meta">${formatDate(c.createdAt)}${c.audioId ? ` · ${icon('mic')} 有语音` : ''}</div>
                      <div class="creation-actions">
                        <button class="btn btn-secondary btn-sm" type="button" data-edit-creation="${c.id}" aria-label="继续创作" title="继续创作">${icon('edit')}<span>继续创作</span></button>
                        ${c.text ? `<button class="btn btn-ghost btn-sm" type="button" data-play-story="${c.id}" aria-label="听故事" title="听故事">${icon('volume')}<span>听故事</span></button>` : ''}
                        ${c.audioId ? `<button class="btn btn-ghost btn-sm" type="button" data-play-audio="${esc(c.audioId)}" aria-label="听语音" title="听语音">${icon('play')}<span>听语音</span></button>` : ''}
                        <button class="btn btn-ghost btn-sm" type="button" data-delete-creation="${c.id}" aria-label="删除" title="删除">${icon('trash')}<span>删除</span></button>
                      </div>
                    </div>
                  </article>`,
                  )
                  .join('')}
              </div>`
            : `<div class="empty-state gallery-empty">${icon('image')}<p>还没有作品。选一个场景，加一个伙伴或贴纸，就可以开始了。</p></div>`
        }
      </section>
    </section>`;
}

function nextStudioPosition() {
  const spots = [
    { x: 50, y: 68 },
    { x: 32, y: 70 },
    { x: 68, y: 70 },
    { x: 40, y: 48 },
    { x: 60, y: 48 },
    { x: 24, y: 52 },
    { x: 76, y: 52 },
    { x: 50, y: 38 },
  ];
  const base = spots[view.studio.items.length % spots.length];
  return {
    x: Math.min(90, Math.max(10, base.x + (Math.random() * 8 - 4))),
    y: Math.min(86, Math.max(18, base.y + (Math.random() * 8 - 4))),
  };
}

function paintStudioCanvas() {
  const st = view.studio;
  const canvas = document.getElementById('studio-canvas');
  const decor = document.getElementById('studio-decor');
  const layer = document.getElementById('studio-items-layer');
  const empty = document.getElementById('studio-empty-hint');
  const toolbar = document.getElementById('studio-toolbar');
  if (canvas) canvas.style.background = SCENE_BACKGROUNDS[st.scene] || SCENE_BACKGROUNDS.room;
  if (decor) decor.innerHTML = renderSceneDecor(st.scene);
  if (layer) layer.innerHTML = canvasItemsHTML(st.items, st.selectedUid);
  if (empty) empty.hidden = st.items.length > 0;
  if (toolbar) {
    toolbar.innerHTML = studioToolbarHTML();
    toolbar.hidden = !view.space.settings.childText && !st.selectedUid;
  }
  document.querySelectorAll('[data-studio-scene]').forEach((b) => {
    const active = b.getAttribute('data-studio-scene') === st.scene;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

function paintStudioRecorder() {
  const box = document.getElementById('studio-recorder');
  if (box) box.innerHTML = studioRecorderHTML(view.studio);
}

function selectStudioItem(uidValue) {
  view.studio.selectedUid = uidValue;
  document.querySelectorAll('#studio-items-layer .studio-item').forEach((el) => {
    el.classList.toggle('is-selected', el.getAttribute('data-uid') === uidValue);
  });
  const toolbar = document.getElementById('studio-toolbar');
  if (toolbar) {
    toolbar.hidden = false;
    toolbar.innerHTML = studioToolbarHTML();
  }
}

function addStudioItem(kind, ref) {
  const pos = nextStudioPosition();
  const item = { uid: uid('it'), kind, ref, ...pos, scale: 1 };
  view.studio.items.push(item);
  view.studio.selectedUid = item.uid;
  paintStudioCanvas();
}

function mountStudio(root) {
  const section = root.querySelector('#studio-view');
  if (!section) return;

  // 文本输入
  const titleInput = section.querySelector('#studio-title');
  const textInput = section.querySelector('#studio-text');
  titleInput?.addEventListener('input', () => {
    view.studio.title = titleInput.value;
  });
  textInput?.addEventListener('input', () => {
    view.studio.text = textInput.value;
  });

  // 录音
  studioRecorder = createRecorder({
    onState: (st) => {
      const studio = view.studio;
      studio.recState = st.state === 'idle' ? 'idle' : st.state;
      studio.recSeconds = st.seconds || 0;
      if (st.state === 'recording') {
        studio.recState = 'recording';
      }
      if (st.state === 'done') {
        studio.recState = 'done';
        studio.recordedBlob = st.blob;
        studio.recordedUrl = st.url;
      }
      if (st.state === 'idle') {
        studio.recState = studio.audioId ? 'done' : 'idle';
      }
      paintStudioRecorder();
    },
  });
  activeRecorder = studioRecorder;

  // 画布拖拽
  const canvas = section.querySelector('#studio-canvas');
  let drag = null;
  canvas?.addEventListener('pointerdown', (event) => {
    const itemEl = event.target.closest('.studio-item');
    if (!itemEl) return;
    event.preventDefault();
    const uidValue = itemEl.getAttribute('data-uid');
    const item = view.studio.items.find((i) => i.uid === uidValue);
    if (!item) return;
    selectStudioItem(uidValue);
    const rect = canvas.getBoundingClientRect();
    drag = {
      item,
      el: itemEl,
      rect,
      startX: event.clientX,
      startY: event.clientY,
      originX: item.x,
      originY: item.y,
      moved: false,
    };
    itemEl.classList.add('is-dragging');
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  });
  canvas?.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = ((event.clientX - drag.startX) / drag.rect.width) * 100;
    const dy = ((event.clientY - drag.startY) / drag.rect.height) * 100;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) drag.moved = true;
    drag.item.x = Math.min(94, Math.max(6, drag.originX + dx));
    drag.item.y = Math.min(92, Math.max(8, drag.originY + dy));
    drag.el.style.left = `${drag.item.x}%`;
    drag.el.style.top = `${drag.item.y}%`;
  });
  const endDrag = () => {
    if (!drag) return;
    drag.el.classList.remove('is-dragging');
    drag = null;
  };
  canvas?.addEventListener('pointerup', endDrag);
  canvas?.addEventListener('pointercancel', endDrag);

  // 工具栏按钮
  section.querySelector('#studio-toolbar')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const st = view.studio;
    const item = st.items.find((i) => i.uid === st.selectedUid);
    if (!item) return;
    if (btn.matches('[data-item-scale-up]')) {
      item.scale = Math.min(2, +(item.scale + 0.15).toFixed(2));
      paintStudioCanvas();
    } else if (btn.matches('[data-item-scale-down]')) {
      item.scale = Math.max(0.5, +(item.scale - 0.15).toFixed(2));
      paintStudioCanvas();
    } else if (btn.matches('[data-item-remove]')) {
      st.items = st.items.filter((i) => i.uid !== st.selectedUid);
      st.selectedUid = null;
      paintStudioCanvas();
    }
  });

  // 整体点击事件
  section.addEventListener('click', async (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const st = view.studio;

    const sceneBtn = btn.closest('[data-studio-scene]');
    if (sceneBtn) {
      st.scene = sceneBtn.getAttribute('data-studio-scene');
      paintStudioCanvas();
      return;
    }
    const addChar = btn.closest('[data-add-character]');
    if (addChar) {
      addStudioItem('character', addChar.getAttribute('data-add-character'));
      return;
    }
    const addSticker = btn.closest('[data-add-sticker]');
    if (addSticker) {
      addStudioItem('sticker', addSticker.getAttribute('data-add-sticker'));
      return;
    }

    if (btn.matches('[data-studio-rec-start]')) {
      studioRecorder?.start();
      return;
    }
    if (btn.matches('[data-studio-rec-stop]')) {
      studioRecorder?.stop();
      return;
    }
    if (btn.matches('[data-studio-rec-reset]')) {
      if (st.recordedUrl) {
        try {
          URL.revokeObjectURL(st.recordedUrl);
        } catch {
          // ignore
        }
      }
      st.recordedBlob = null;
      st.recordedUrl = null;
      st.recState = 'idle';
      studioRecorder?.reset();
      paintStudioRecorder();
      return;
    }
    if (btn.matches('[data-play-audio]')) {
      playAudioById(btn.getAttribute('data-play-audio'));
      return;
    }

    if (btn.matches('[data-studio-save]')) {
      if (st.recState === 'recording' || st.recState === 'requesting') {
        toast('先点“停止”完成录音，再保存作品。');
        return;
      }
      if (!st.items.length && !st.text.trim()) {
        toast('先加一个伙伴、贴纸，或者写一句故事吧。');
        return;
      }
      let audioId = st.audioId;
      if (st.recordedBlob) {
        audioId = audioId || uid('story');
        await api.putAudio(audioId, st.recordedBlob);
      }
      try {
        const saved = api.saveCreation({
          id: st.editingId || undefined,
          title: st.title,
          scene: st.scene,
          items: st.items,
          text: st.text,
          audioId,
        });
        view.studio = {
          ...st,
          editingId: saved.id,
          audioId: saved.audioId,
          recordedBlob: null,
          recordedUrl: null,
          recState: saved.audioId ? 'done' : 'idle',
          recSeconds: 0,
          selectedUid: null,
        };
        view.space = api.getChildSpace();
        toast('作品已保存。', 'success');
        renderChild(root, ['studio']);
      } catch (error) {
        toast(error?.message || '保存没有成功，请再试一次。', 'warn');
      }
      return;
    }

    if (btn.matches('[data-studio-clear]')) {
      if (st.items.length || st.text.trim()) {
        const ok = await confirmDialog({
          title: '清空画布？',
          message: '画布上的伙伴、贴纸和故事文字会被清空；已经保存的作品不会受影响。',
          confirmText: '清空',
          danger: true,
        });
        if (!ok) return;
      }
      const keepScene = st.scene;
      view.studio = freshStudio();
      view.studio.scene = keepScene;
      renderChild(root, ['studio']);
      return;
    }

    if (btn.matches('[data-studio-new]')) {
      if (st.editingId || st.items.length || st.text.trim()) {
        const ok = await confirmDialog({
          title: '新建空白作品？',
          message: st.editingId ? '当前作品已保存的内容不会丢失；没有保存的新改动会清空。' : '当前画布上的内容会被清空。',
          confirmText: '新建',
        });
        if (!ok) return;
      }
      view.studio = freshStudio();
      renderChild(root, ['studio']);
      return;
    }

    if (btn.matches('[data-edit-creation]')) {
      const id = btn.getAttribute('data-edit-creation');
      const creation = view.space.creations.find((c) => c.id === id);
      if (!creation) return;
      view.studio = {
        editingId: creation.id,
        scene: creation.scene,
        items: creation.items.map((i) => ({ ...i })),
        title: creation.title,
        text: creation.text,
        audioId: creation.audioId || null,
        recordedBlob: null,
        recordedUrl: null,
        recState: creation.audioId ? 'done' : 'idle',
        recSeconds: 0,
        selectedUid: null,
      };
      renderChild(root, ['studio']);
      toast('已载入作品，可以继续修改。');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (btn.matches('[data-play-story]')) {
      const creation = view.space.creations.find((c) => c.id === btn.getAttribute('data-play-story'));
      if (creation) speak(creation.text || creation.title, { force: true, rate: 0.95 });
      return;
    }

    if (btn.matches('[data-delete-creation]')) {
      const creation = view.space.creations.find((c) => c.id === btn.getAttribute('data-delete-creation'));
      if (!creation) return;
      const ok = await confirmDialog({
        title: '删除这份作品？',
        message: `「${creation.title}」删除后不能恢复。`,
        confirmText: '删除',
        danger: true,
      });
      if (!ok) return;
      await api.deleteCreation(creation.id);
      if (view.studio.editingId === creation.id) view.studio = freshStudio();
      view.space = api.getChildSpace();
      renderChild(root, ['studio']);
      toast('作品已删除。');
    }
  });
}

/* ------------------------------------------------------------------ */
/* 渲染入口与清理                                                       */
/* ------------------------------------------------------------------ */

export function cleanupChild() {
  clearTimeout(autoSpeakTimer);
  autoSpeakTimer = null;
  clearTimeout(corePulseTimer);
  corePulseTimer = null;
  stopSpeaking();
  stopAmbient();
  stopAudio();
  if (activeRecorder) {
    activeRecorder.destroy();
    activeRecorder = null;
  }
  studioRecorder = null;
}

export function renderChild(root, parts = []) {
  const nextMode = ['photo', 'body', 'creative', 'studio'].includes(parts[0]) ? parts[0] : 'photo';

  clearTimeout(autoSpeakTimer);
  clearTimeout(corePulseTimer);
  if (activeRecorder) {
    activeRecorder.destroy();
    activeRecorder = null;
  }
  studioRecorder = null;

  if (view.studio.recState === 'recording' || view.studio.recState === 'requesting') {
    view.studio.recState = view.studio.recordedBlob || view.studio.audioId ? 'done' : 'idle';
    view.studio.recSeconds = 0;
  }
  if (view.studio.recState === 'done' && view.studio.recordedBlob) {
    try {
      view.studio.recordedUrl = URL.createObjectURL(view.studio.recordedBlob);
    } catch {
      view.studio.recordedUrl = null;
    }
  }

  const prevMode = view.mode;
  if (prevMode !== nextMode) {
    stopSpeaking();
    stopAudio();
    if (prevMode === 'creative' || nextMode !== 'creative') stopAmbient();
    view.creative.tokenIds = [];
    view.creative.custom = null;
    clearTimeout(autoSpeakTimer);
  }
  view.mode = nextMode;
  view.space = api.getChildSpace();
  setSpeechEnabled(view.space.settings.voice);
  if (!view.space.library.some((c) => c.id === view.categoryId)) {
    view.categoryId = view.space.library[0].id;
  }

  const modeHTML =
    nextMode === 'photo'
      ? photoHTML()
      : nextMode === 'body'
        ? bodyHTML()
        : nextMode === 'creative'
          ? creativeHTML()
          : studioHTML();
  root.innerHTML = childShellHTML(modeHTML);
  bindChildHeader(root);

  if (nextMode === 'photo') mountPhoto(root);
  if (nextMode === 'body') mountBody(root);
  if (nextMode === 'creative') mountCreative(root);
  if (nextMode === 'studio') mountStudio(root);
}
