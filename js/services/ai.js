// AI 服务接口层。
// 当前使用 mockProvider：用可预期的模板生成草稿，方便在没有任何外部依赖的情况下体验完整流程。
// 接入真实大模型时：实现一个新的 provider，遵守相同方法签名，然后调用 setAIProvider(realProvider)。
// 注意：真实调用应通过自己的后端代理完成，密钥不得写入前端。

import { AI_NOTICE, SCENARIOS } from '../data/content.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function formatObservationDraft({ scenarioTitle, tags = [], text = '', hasAudio = false }) {
  const lines = [];
  lines.push(`场景：${scenarioTitle || '观察'}`);
  if (tags.length) lines.push(`关键词：${tags.join('、')}`);
  let body = String(text || '').trim();
  if (!body) {
    body = hasAudio ? '（已保存语音记录，可稍后补充文字）' : '（还没有填写文字，可稍后补充）';
  }
  lines.push(`家长记录：${body}`);
  if (hasAudio) lines.push('附带：1 段语音记录');
  return lines.join('\n');
}

export function buildObservationTitle({ scenarioTitle, tags = [] }) {
  const first = tags[0];
  return first ? `${scenarioTitle} · ${first}` : `${scenarioTitle}观察`;
}

/* ------------------------------------------------------------------ */
/* Mock：把阶段目标拆成家庭生活任务                                       */
/* ------------------------------------------------------------------ */

function goalTemplates(goal, child) {
  const title = goal.title || '';
  const area = goal.area || '';
  const name = child?.name || '孩子';
  const interest = child?.interests?.[0] || '他喜欢的事';

  const express = [
    {
      routine: '吃饭',
      title: '吃饭时，用图片卡说“我还要”或“我吃饱了”',
      steps: [
        '把“我要”和“我不想”的图片卡放在餐桌旁，不要求孩子必须用。',
        '家长先示范一次：指着卡片说“我还要”。',
        '等孩子用任何方式表达（看、指、拿、说），立刻回应，并帮他说出来。',
        '如果孩子没有使用卡片，也不撤回，安静吃完这一餐。',
      ],
      script: '“我还要。” / “我吃饱了。”',
      observe: '孩子更常用哪种方式表达？在什么情况下更愿意用卡片？',
    },
    {
      routine: '玩耍',
      title: '玩喜欢的活动时，练习说“再来一次”或“够了”',
      steps: [
        '选择孩子当下最想玩的活动，哪怕只玩两三分钟。',
        '家长示范：“再来一次。”然后等 5–10 秒。',
        '孩子用看、指、递、说任何方式表示继续或停止，都立刻回应。',
        '结束后帮孩子说一句：“今天玩得很开心，我们下次再玩。”',
      ],
      script: '“再来一次。” / “够了，不玩了。”',
      observe: '孩子会不会主动表示继续或停止？用的是什么方式？',
    },
    {
      routine: '睡前',
      title: '睡前用感受卡说一件今天的事',
      steps: [
        '睡前选 2–3 张感受卡（开心、难过、累、生气）放在床上。',
        '家长先说自己的：“妈妈今天有点累。”',
        '邀请孩子指一张，不要求解释；如果孩子愿意说，就认真听。',
      ],
      script: '“你今天像哪一张？”',
      observe: '孩子选了哪张卡？有没有主动补充什么？',
    },
  ];

  const transition = [
    {
      routine: '出门',
      title: '出门前一起看 3 步流程',
      steps: [
        '出门前 5 分钟，和孩子一起看“出门”流程图片：穿鞋、背包、牵手走。',
        '让孩子指一下下一步，或者自己选先做哪一步。',
        '如果孩子说“不要”，先接住：“你现在不想出门，我知道了。”再给两个选择。',
      ],
      script: '“你想先穿鞋，还是先背书包？”',
      observe: '孩子对预告的反应如何？哪个选择更容易接受？',
    },
    {
      routine: '睡前',
      title: '睡前 5 分钟预告 + 二选一',
      steps: [
        '在关灯前 5 分钟说：“再听一遍故事，我们就关灯。”',
        '给两个选择：“你想再听一遍，还是再抱一下？”',
        '按约定的结束方式温和收尾，不额外延长，也不催促。',
      ],
      script: '“再听一遍故事，还是再抱一下？然后我们关灯。”',
      observe: '孩子能否接受预告？需要重复几次？',
    },
    {
      routine: '玩耍',
      title: '结束玩耍前，用计时器或图片预告',
      steps: [
        '在孩子玩得正投入时，提前 5 分钟把计时器放在他看得到的地方。',
        '说：“计时器响了，我们就收起来，去吃饭。”',
        '计时器响后，允许孩子带一样小玩具去餐桌，作为过渡。',
      ],
      script: '“还有 5 分钟，你想再玩一次，还是再搭一块？”',
      observe: '孩子看到计时器后的反应？是否需要再多给一次预告？',
    },
  ];

  const selfcare = [
    {
      routine: '洗漱',
      title: '洗漱时选择先刷牙还是先洗脸',
      steps: [
        '把牙刷、杯子和毛巾放在孩子看得到的位置。',
        '问：“你想先刷牙，还是先洗脸？”',
        '孩子完成其中一步后，由大人接手或一起完成剩下的步骤。',
      ],
      script: '“你想先刷牙，还是先洗脸？”',
      observe: '孩子选了哪一步？是否愿意自己拿牙刷或毛巾？',
    },
    {
      routine: '吃早餐',
      title: '早餐时自己完成一个步骤',
      steps: [
        '把早餐放在固定位置，让孩子先坐下来。',
        '邀请孩子选一个自己能做的步骤：拿勺子、撕开包装、把杯子放好。',
        '完成后具体地说出来：“你自己把勺子放好了。”',
      ],
      script: '“你想自己拿勺子，还是自己倒牛奶？”',
      observe: '孩子选了哪个步骤？完成后的反应如何？',
    },
    {
      routine: '睡前',
      title: '睡前把睡衣放到固定位置',
      steps: [
        '把睡衣放在床边的固定位置，让孩子看得到。',
        '邀请孩子拿睡衣，或者选择先穿上衣还是先穿裤子。',
        '不追求独立完成，孩子参与一步就可以。',
      ],
      script: '“睡衣在这里，你想自己拿，还是我帮你拿？”',
      observe: '孩子是否愿意自己拿？需要怎样的提示？',
    },
  ];

  const generic = [
    {
      routine: '吃饭',
      title: `在吃饭时练习「${title}」的一小步`,
      steps: [
        '把目标变成一个吃饭时能看到、能做到的小动作。',
        '家长先示范一次，然后等 5–10 秒。',
        '孩子用任何方式参与，都立刻回应并描述你看到的。',
      ],
      script: `“我们试试「${title}」里最小的一步，好吗？”`,
      observe: '孩子对哪一个具体步骤最有反应？',
    },
    {
      routine: '出门',
      title: `在出门前练习「${title}」的一小步`,
      steps: [
        '出门前用一句话或图片说明今天要去哪里。',
        '邀请孩子做一个选择，或者指出流程里的下一步。',
        '如果孩子不愿意，先接住，再给两个可以接受的选择。',
      ],
      script: '“你今天想选哪一个？”',
      observe: '孩子在出门前更愿意参与哪个环节？',
    },
  ];

  if (area.includes('沟通') || /表达|沟通|需求|帮助/.test(title)) return express;
  if (area.includes('情绪') || /情绪|转换|过渡|预告|调节/.test(title)) return transition;
  if (area.includes('自理') || /自理|吃饭|洗漱|穿衣|睡前/.test(title)) return selfcare;
  return generic.map((task) => ({
    ...task,
    script: task.script.replace('今天想去哪里', `和${name}有关的事`).replace('喜欢的东西', interest),
  }));
}

const mockProvider = {
  name: 'mock-template',
  async decomposeGoal({ goal, child }) {
    await delay(520 + Math.random() * 260);
    const tasks = goalTemplates(goal, child).slice(0, 3);
    return {
      tasks,
      notice: `${AI_NOTICE} 以下任务是按目标方向起草的初稿，请按孩子的实际情况修改后再发布。`,
    };
  },

  async summarizeStage({ child, goals, tasks, records, feedback }) {
    await delay(650 + Math.random() * 300);
    const name = child?.name || '孩子';
    const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const scenarioTitle = (id) => SCENARIOS.find((s) => s.id === id)?.title || '其他';
    const responseLabel = { tried: '试过了', hard: '有点难', not_yet: '还没试' };

    const lines = [];
    lines.push(`${name} · 阶段总结草稿`);
    lines.push(`（本阶段 · 生成于 ${today}；AI 辅助整理，需老师核对后使用）`);
    lines.push('');

    lines.push('一、本阶段目标回顾');
    if (goals.length) {
      goals.forEach((g, index) => {
        lines.push(`${index + 1}. 【${g.area}】${g.title}`);
        if (g.criteria) lines.push(`   我们怎样知道有进步：${g.criteria}`);
      });
    } else {
      lines.push('本阶段暂未设置阶段目标。');
    }
    lines.push('');

    lines.push('二、家庭生活场景中的观察（仅基于家长主动分享的记录）');
    const shared = records.filter((r) => r.shared);
    if (shared.length) {
      const groupMap = new Map();
      for (const r of shared) {
        if (!groupMap.has(r.scenarioId)) groupMap.set(r.scenarioId, []);
        groupMap.get(r.scenarioId).push(r);
      }
      for (const [sid, list] of groupMap.entries()) {
        const tagCount = new Map();
        for (const r of list) for (const tag of r.tags || []) tagCount.set(tag, (tagCount.get(tag) || 0) + 1);
        const topTags = [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
        const latest = list[0];
        const excerpt = (latest.text || '').length > 72 ? `${latest.text.slice(0, 72)}…` : latest.text || '（语音记录）';
        lines.push(
          `- ${scenarioTitle(sid)}：共 ${list.length} 条记录${topTags.length ? `，常出现的关键词：${topTags.join('、')}` : ''}。最近一条：${excerpt}`,
        );
      }
    } else {
      lines.push('本阶段暂无家长主动分享的观察记录。');
    }
    lines.push('');

    lines.push('三、孩子的表达与选择');
    const expressiveTags = [];
    for (const r of shared) {
      for (const tag of r.tags || []) {
        if (/指|说|声音|主动|表达|选择|图片卡|流程/.test(tag)) expressiveTags.push(tag);
      }
    }
    const uniqueExpressive = [...new Set(expressiveTags)].slice(0, 6);
    if (uniqueExpressive.length) {
      lines.push(`- 从家长分享的记录里，可以看到这些表达或参与方式：${uniqueExpressive.join('、')}。`);
      const example = shared.find((r) => /指|说|图片卡|流程/.test((r.tags || []).join('')) || /指|说|拿|选/.test(r.text || ''));
      if (example) {
        const quote = (example.text || '').slice(0, 60);
        lines.push(`- 一个具体片段：「${quote}${(example.text || '').length > 60 ? '…' : ''}」`);
      }
    } else {
      lines.push('- 目前记录里对孩子表达方式的描述还比较少，下一阶段可以多留意他用看、指、拿、靠近等任何方式表达的瞬间。');
    }
    lines.push('');

    lines.push('四、家庭任务反馈');
    if (tasks.length) {
      tasks.forEach((t) => {
        const fb = feedback.find((f) => f.taskId === t.id);
        const status = t.status === 'published' ? '已发布' : '草稿';
        const fbText = fb ? `家长反馈：${responseLabel[fb.response] || '已反馈'}` : '家长暂未反馈';
        lines.push(`- 【${status}】${t.title}（${t.routine}）：${fbText}`);
      });
    } else {
      lines.push('本阶段暂无家庭任务。');
    }
    lines.push('');

    lines.push('五、下一阶段可以尝试的方向');
    const suggestions = [];
    const hasEmotion = shared.some((r) => r.scenarioId === 'emotion' || r.scenarioId === 'refuse');
    const hasSelfcare = shared.some((r) => r.scenarioId === 'selfcare');
    const hasCommunicate = shared.some((r) => r.scenarioId === 'communicate');
    const hasOutside = shared.some((r) => r.scenarioId === 'outside');
    const hardTask = feedback.find((f) => f.response === 'hard');
    if (hasCommunicate) suggestions.push('继续把最常用的 6–8 张表达卡放在餐桌、客厅和包里，保持“随时能拿到”。');
    if (hasEmotion) suggestions.push('把“提前预告 + 两个选择”作为固定做法，并记录哪些预告方式最有效。');
    if (hasOutside) suggestions.push('外出继续先看流程图片，允许缩短行程，把“安全回来”当作成功。');
    if (hasSelfcare) suggestions.push('在洗漱、起床、睡前流程中保留孩子能选的小步骤，不追求每次全部独立完成。');
    if (hardTask) suggestions.push(`家庭任务「${hardTask.taskId ? tasks.find((t) => t.id === hardTask.taskId)?.title || '' : ''}」反馈为“有点难”，下一阶段可以缩小步骤或换一个时段再试。`);
    if (!suggestions.length) suggestions.push('保持家长自愿分享的节奏，不增加额外记录负担；先从一件最想尝试的小事开始。');
    suggestions.slice(0, 4).forEach((s) => lines.push(`- ${s}`));
    lines.push('');

    lines.push('六、需要与家长进一步确认');
    lines.push('- 这些观察是否符合家里最近的情况？有没有漏掉的重要背景？');
    lines.push('- 哪些方法在家里最顺手，哪些执行起来有困难？');
    lines.push('- 下一阶段，家长最希望优先支持哪一件小事？');

    lines.push('');
    lines.push('说明：本草稿只使用了家长主动分享的记录与家庭任务反馈，不代表完整评估；最终内容请老师核对、修改后使用。');

    return { text: lines.join('\n'), notice: AI_NOTICE };
  },
};

let provider = mockProvider;

export function setAIProvider(nextProvider) {
  if (nextProvider && typeof nextProvider.decomposeGoal === 'function' && typeof nextProvider.summarizeStage === 'function') {
    provider = nextProvider;
  }
}

export function getAIProviderName() {
  return provider.name || 'custom-provider';
}

export async function decomposeGoal(input) {
  return provider.decomposeGoal(input);
}

export async function summarizeStage(input) {
  return provider.summarizeStage(input);
}
