export const store = {
  get: (key, fallback = null) => {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set: (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  },
  del: (key) => { try { localStorage.removeItem(key); } catch {} },
};

export function initStorage(seedUsers) {
  store.set('sas_users', seedUsers); // always sync latest seed data
  if (!store.get('sas_appraisals')) store.set('sas_appraisals', []);
  if (!store.get('sas_notifications')) store.set('sas_notifications', []);
  if (!store.get('sas_goals')) store.set('sas_goals', []);
  if (!store.get('sas_2fa_pending')) store.set('sas_2fa_pending', {});
}
