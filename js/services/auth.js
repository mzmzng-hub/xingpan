// 角色会话与权限入口。
// 原型使用浏览器 sessionStorage 保存当前演示角色；接入真实机构账号后，
// 只需把 enterRole / getSession 替换为登录接口返回的会话即可。

const SESSION_KEY = 'xingpan:session:v1';
const FLASH_KEY = 'xingpan:flash:v1';

export const ROLE_META = {
  child: { key: 'child', label: '儿童端', name: '小宇', childId: 'c_xy' },
  parent: { key: 'parent', label: '家长端', name: '小宇妈妈', childId: 'c_xy' },
  teacher: { key: 'teacher', label: '教师端', name: '林老师', childId: 'c_xy' },
};

export const ROLE_ORDER = ['child', 'parent', 'teacher'];

export function enterRole(role) {
  const meta = ROLE_META[role];
  if (!meta) throw new Error('未知角色');
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      role,
      childId: meta.childId,
      name: meta.name,
      enteredAt: new Date().toISOString(),
    }),
  );
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function currentRole() {
  return getSession()?.role || null;
}

export function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) return null;
  return session;
}

export function leaveRole() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function setFlash(message, type = 'info') {
  sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, type }));
}

export function takeFlash() {
  try {
    const raw = sessionStorage.getItem(FLASH_KEY);
    sessionStorage.removeItem(FLASH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
