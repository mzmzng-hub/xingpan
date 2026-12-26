import { leaveRole } from '../services/auth.js';
import { navigate } from './dom.js';

export function bindShell(root) {
  root.querySelectorAll('[data-open-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('xingpan:open-settings'));
    });
  });
  root.querySelectorAll('[data-switch-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      leaveRole();
      navigate('');
    });
  });
}

export function brandHTML(href) {
  return `
    <a class="brand" href="${href}" aria-label="星畔">
      <span class="brand-mark">${'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>'}</span>
      <span class="brand-text">星畔<small>生活支持</small></span>
    </a>`;
}
