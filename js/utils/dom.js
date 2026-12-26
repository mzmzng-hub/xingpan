import { renderIcon } from './icons.js';

export function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const icon = renderIcon;

export function qs(sel, root = document) {
  return root.querySelector(sel);
}

export function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

export function on(root, eventName, selector, handler) {
  root.addEventListener(eventName, (event) => {
    const target = event.target.closest(selector);
    if (target && root.contains(target)) handler(event, target);
  });
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function clone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

const pad = (n) => String(n).padStart(2, '0');

export function formatTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function formatDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function dayLabel(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  if (diff > 1 && diff < 7) return `${diff} 天前`;
  return formatDate(iso);
}

export function daysAgoIso(days, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 6) return '夜深了';
  if (h < 11) return '上午好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

export function toast(message, type = 'default', duration = 2800) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `${type === 'success' ? icon('check') : type === 'warn' ? icon('alert') : icon('info')}<span>${esc(message)}</span>`;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  setTimeout(() => {
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 300);
  }, duration);
}

export function openModal({ title, subtitle = '', body = '', size = '', onMount, onClose, dismissible = true }) {
  const root = document.getElementById('modal-root');
  const previouslyFocused = document.activeElement;
  root.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop>
      <section class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header class="modal-head">
          <div>
            <h2 id="modal-title" class="modal-title">${esc(title)}</h2>
            ${subtitle ? `<p class="modal-subtitle">${esc(subtitle)}</p>` : ''}
          </div>
          <button class="icon-btn" type="button" data-modal-close aria-label="关闭">${icon('x')}</button>
        </header>
        <div class="modal-body">${body}</div>
      </section>
    </div>`;
  document.body.classList.add('modal-open');

  const backdrop = qs('[data-modal-backdrop]', root);
  const modal = qs('.modal', root);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    try {
      onClose?.();
    } catch {
      // ignore cleanup errors
    }
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus();
    }
  };

  const onKey = (event) => {
    if (event.key === 'Escape' && dismissible) close();
  };
  document.addEventListener('keydown', onKey);

  backdrop.addEventListener('mousedown', (event) => {
    if (event.target === backdrop && dismissible) close();
  });
  qs('[data-modal-close]', root)?.addEventListener('click', close);

  if (onMount) onMount(modal, close);

  const firstFocusable = modal.querySelector('input, textarea, select, button:not([data-modal-close])');
  if (firstFocusable) setTimeout(() => firstFocusable.focus({ preventScroll: true }), 30);

  return { close, modal };
}

export function confirmDialog({
  title,
  message,
  confirmText = '确定',
  cancelText = '取消',
  danger = false,
}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value, close) => {
      if (settled) return;
      settled = true;
      resolve(value);
      close?.();
    };
    const modal = openModal({
      title,
      body: `
        <p class="confirm-message">${esc(message)}</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" type="button" data-confirm-cancel>${esc(cancelText)}</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-confirm-ok>${esc(confirmText)}</button>
        </div>`,
      onMount(el, close) {
        el.querySelector('[data-confirm-cancel]').addEventListener('click', () => finish(false, close));
        el.querySelector('[data-confirm-ok]').addEventListener('click', () => finish(true, close));
        el.querySelector('[data-modal-close]').addEventListener('click', () => finish(false));
      },
    });
    const backdrop = document.querySelector('[data-modal-backdrop]');
    backdrop?.addEventListener('mousedown', (event) => {
      if (event.target === backdrop) finish(false);
    });
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') finish(false);
      },
      { once: true },
    );
    return modal;
  });
}

export function navigate(path) {
  const next = `#/${String(path).replace(/^#?\/?/, '')}`;
  if (location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = next;
  }
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function speakButtonHTML(label = '说给我听', attrs = '') {
  return `<button class="btn btn-primary" type="button" ${attrs}>${icon('volume')}<span>${esc(label)}</span></button>`;
}

export function aiNoteHTML(text = 'AI 辅助信息，仅供老师与家长参考，不构成医学诊断或治疗建议。') {
  return `<div class="ai-note">${icon('sparkles')}<span>${esc(text)}</span></div>`;
}

export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
