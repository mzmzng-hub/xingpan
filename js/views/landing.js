import { enterRole, takeFlash } from '../services/auth.js';
import { icon, esc, navigate, scrollToTop } from '../utils/dom.js';
import { APP_META } from '../data/content.js';

const ROLES = [
  {
    key: 'child',
    num: '01',
    icon: 'sparkles',
    tone: 'clay',
    title: '儿童端',
    lead: '我想说，我自己来选',
    desc: '不依赖识字：常驻核心词、身体感觉图卡、真实图片卡、创意台和自由创作，孩子用点选、声音和图片就能表达。',
    points: ['常驻“停一停 / 帮帮我”等核心词', '身体感觉图卡：太吵了、想动一动……', '默认隐藏文字标签，靠图片、图标和语音操作'],
    cta: '进入儿童端',
  },
  {
    key: 'parent',
    num: '02',
    icon: 'heart',
    tone: 'sage',
    title: '家长端',
    lead: '难的时候，先有一小步可以走',
    desc: '不用填长表格，也不用先想清楚问题。选一个此刻最像的情境，再选你想要的帮助方式。',
    points: ['6 类常见困难，5 种求助方式', '简短、分步骤的支持建议', '语音 / 文字记录，可选分享给老师'],
    cta: '进入家长端',
  },
  {
    key: 'teacher',
    num: '03',
    icon: 'clipboard',
    tone: 'sky',
    title: '老师端',
    lead: '把目标拆进生活，把记录变成总结',
    desc: '阶段目标 → 家庭生活任务 → 家长分享 → 场景整理 → 阶段总结草稿，一条清楚的连接。',
    points: ['目标拆解为可编辑的家庭任务', '只看家长主动分享的记录', 'AI 草稿明确标注，随时可改'],
    cta: '进入老师端',
  },
];

const PRINCIPLES = [
  { icon: 'users', title: '尊重个体差异', text: '不预设所有孩子都适用同一种交互方式，也不把口语能力等同于智力。' },
  { icon: 'hand', title: '拒绝也是一种表达', text: '孩子可以说“我不要”。系统不把他当成被动训练对象，也不以完成率作为唯一指标。' },
  { icon: 'leaf', title: '不增加额外负担', text: '不强迫拍照、不强制记录、不填复杂问卷。家长可以只看建议，什么都不留下。' },
  { icon: 'lock', title: '数据留在本地', text: '原型只使用虚构演示数据，保存于当前浏览器本地。老师只能看到家长主动分享的记录。' },
];

export function renderLanding(root) {
  const flash = takeFlash();
  const flashHTML = flash
    ? `<div class="flash flash-${esc(flash.type || 'info')}" role="status">${icon('info')}<span>${esc(flash.message)}</span></div>`
    : '';

  root.innerHTML = `
    <div class="landing">
      <header class="landing-nav">
        <div class="landing-inner landing-nav-inner">
          <a class="brand" href="#/" aria-label="${APP_META.name} 首页">
            <span class="brand-mark">${icon('star')}</span>
            <span class="brand-text">${APP_META.name}<small>${APP_META.version}</small></span>
          </a>
          <div class="landing-note">自闭症儿童生活支持与自主表达系统 · 网页原型</div>
        </div>
      </header>

      <main id="main">
        <section class="hero landing-inner">
          <div class="hero-copy">
            <p class="eyebrow">不是把孩子训练成同一种样子</p>
            <h1>让表达有出口，<br />让生活有支持。</h1>
            <p class="hero-lead">
              让小宇能说出“我要什么、我不想要什么”；让家长在难的时候有一小步可以走；让老师少做一些重复的事，把时间留给真正重要的陪伴。
            </p>
            <div class="hero-actions">
              <a class="btn btn-primary btn-lg" href="#roles">${icon('arrowRight')}<span>选择一个入口体验</span></a>
              <a class="btn btn-ghost btn-lg" href="#principles">看看设计原则</a>
            </div>
            <ul class="hero-values">
              <li>${icon('check')}<span>孩子的表达与选择</span></li>
              <li>${icon('check')}<span>家长的低负担支持</span></li>
              <li>${icon('check')}<span>老师的效率与整理</span></li>
            </ul>
          </div>

          <div class="hero-art" aria-hidden="true">
            <figure class="hero-card hero-card-a">
              <img src="./assets/images/water.jpg" alt="" />
              <figcaption>${icon('volume')}<span>我要喝水</span></figcaption>
            </figure>
            <figure class="hero-card hero-card-b">
              <img src="./assets/images/happy.jpg" alt="" />
              <figcaption>${icon('volume')}<span>我现在很开心</span></figcaption>
            </figure>
            <figure class="hero-card hero-card-c">
              <img src="./assets/images/hug.jpg" alt="" />
              <figcaption>${icon('volume')}<span>我想要抱抱</span></figcaption>
            </figure>
            <div class="hero-float">
              <span class="hero-float-dot"></span>
              图片 · 声音 · 身体感觉
            </div>
          </div>
        </section>

        ${flashHTML ? `<div class="landing-inner">${flashHTML}</div>` : ''}

        <section id="roles" class="section landing-inner">
          <div class="section-head">
            <p class="eyebrow">三个入口</p>
            <h2>同一个孩子，三种视角</h2>
            <p class="section-lead">三个端共享同一份本地演示数据，但看到的内容和能做的事各不相同。</p>
          </div>
          <div class="role-grid">
            ${ROLES.map(
              (role) => `
              <article class="role-card tone-${role.tone}">
                <div class="role-card-top">
                  <span class="role-num">${role.num}</span>
                  <span class="role-icon">${icon(role.icon)}</span>
                </div>
                <div class="role-kicker">${role.title}</div>
                <h3>${role.lead}</h3>
                <p class="role-desc">${role.desc}</p>
                <ul class="role-list">
                  ${role.points.map((p) => `<li>${icon('check')}<span>${p}</span></li>`).join('')}
                </ul>
                <button class="btn btn-primary role-cta" type="button" data-enter-role="${role.key}">
                  <span>${role.cta}</span>${icon('arrowRight')}
                </button>
              </article>`,
            ).join('')}
          </div>
        </section>

        <section id="principles" class="section principles">
          <div class="landing-inner">
            <div class="section-head">
              <p class="eyebrow">先确定的几件事</p>
              <h2>在功能之前，先把边界放清楚</h2>
            </div>
            <div class="principle-grid">
              ${PRINCIPLES.map(
                (p) => `
                <article class="principle-card">
                  <span class="principle-icon">${icon(p.icon)}</span>
                  <h3>${p.title}</h3>
                  <p>${p.text}</p>
                </article>`,
              ).join('')}
            </div>
          </div>
        </section>

        <footer class="landing-footer">
          <div class="landing-inner">
            <p><strong>原型说明</strong>　本页面是公益黑客松阶段的网页原型，所有功能均为待验证假设。演示数据全部为虚构，不收集真实儿童信息。支持建议为辅助信息，不构成医学诊断或治疗建议；如涉及健康或安全，请及时联系专业人员或就医。</p>
            <p class="landing-footer-meta">${APP_META.name} · ${APP_META.slogan} · 图片素材由 AI 生成，仅用于原型演示</p>
          </div>
        </footer>
      </main>
    </div>`;

  root.querySelectorAll('[data-enter-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-enter-role');
      enterRole(role);
      scrollToTop();
      navigate(role);
    });
  });
}
