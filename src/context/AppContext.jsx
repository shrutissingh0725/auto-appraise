import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { store, initStorage } from '../utils/storage.js';
import { SEED_USERS } from '../data/seedData.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser]     = useState(null);
  const [appraisals, setAppraisals]       = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [goals, setGoals]                 = useState([]);
  const [toast, setToast]                 = useState(null);
  const [page, setPage]                   = useState('dashboard');
  const [loading, setLoading]             = useState(true);

  useEffect(() => {
    initStorage(SEED_USERS);
    const u = store.get('sas_current_user');
    if (u) setCurrentUser(u);
    setAppraisals(store.get('sas_appraisals', []));
    setNotifications(store.get('sas_notifications', []));
    setGoals(store.get('sas_goals', []));
    setLoading(false);
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => setToast(t => t?.msg === msg ? null : t), 3500);
  }, []);

  // Returns the matched user (without logging in) or false
  const verifyCredentials = useCallback((email, password) => {
    const users = store.get('sas_users', SEED_USERS);
    return users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password) || false;
  }, []);

  // Called after 2FA is verified
  const completeLogin = useCallback((user) => {
    store.set('sas_current_user', user);
    setCurrentUser(user);
    setPage('dashboard');
    showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
  }, [showToast]);

  // Legacy direct login (kept for compatibility, now only used internally)
  const login = useCallback((email, password) => {
    const users = store.get('sas_users', SEED_USERS);
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) return false;
    store.set('sas_current_user', u);
    setCurrentUser(u);
    setPage('dashboard');
    showToast(`Welcome back, ${u.name.split(' ')[0]}!`);
    return true;
  }, [showToast]);

  const logout = useCallback(() => {
    store.del('sas_current_user');
    setCurrentUser(null);
    setPage('dashboard');
  }, []);

  const refreshAppraisals = useCallback(() => {
    const list = store.get('sas_appraisals', []);
    setAppraisals([...list]);
    return list;
  }, []);

  const saveAppraisal = useCallback((appraisal) => {
    const list = store.get('sas_appraisals', []);
    const idx = list.findIndex(a => a.id === appraisal.id);
    if (idx >= 0) list[idx] = appraisal; else list.push(appraisal);
    store.set('sas_appraisals', list);
    setAppraisals([...list]);
    if (appraisal.status === 'submitted') {
      addNotification(`${currentUser.name} submitted appraisal for FY ${appraisal.year}`, 'manager');
    }
  }, [currentUser]);

  const updateAppraisalStatus = useCallback((id, status, comment) => {
    const list = store.get('sas_appraisals', []);
    const idx = list.findIndex(a => a.id === id);
    if (idx < 0) return;
    list[idx] = {
      ...list[idx], status,
      managerComment: comment || list[idx].managerComment,
      reviewedAt: new Date().toISOString(),
    };
    store.set('sas_appraisals', list);
    setAppraisals([...list]);
    showToast(status === 'approved' ? '✅ Appraisal approved!' : '🔁 Revision requested');
  }, [showToast]);

  const addNotification = useCallback((msg, forRole = 'all') => {
    const notifs = store.get('sas_notifications', []);
    notifs.unshift({ id: Date.now(), msg, forRole, read: false, ts: new Date().toISOString() });
    store.set('sas_notifications', notifs);
    setNotifications([...notifs]);
  }, []);

  const markNotificationsRead = useCallback(() => {
    const notifs = store.get('sas_notifications', []).map(n => ({ ...n, read: true }));
    store.set('sas_notifications', notifs);
    setNotifications([...notifs]);
  }, []);

  // ── Goals ──────────────────────────────────────────────────────────────────
  const saveGoal = useCallback((goal) => {
    const list = store.get('sas_goals', []);
    const idx = list.findIndex(g => g.id === goal.id);
    if (idx >= 0) list[idx] = goal; else list.push(goal);
    store.set('sas_goals', list);
    setGoals([...list]);
  }, []);

  const deleteGoal = useCallback((goalId) => {
    const list = store.get('sas_goals', []).filter(g => g.id !== goalId);
    store.set('sas_goals', list);
    setGoals([...list]);
  }, []);

  const refreshGoals = useCallback(() => {
    const list = store.get('sas_goals', []);
    setGoals([...list]);
    return list;
  }, []);

  return (
    <AppContext.Provider value={{
      currentUser, appraisals, notifications, goals, toast, page, loading,
      setPage, showToast,
      verifyCredentials, completeLogin, login, logout,
      saveAppraisal, updateAppraisalStatus,
      markNotificationsRead, refreshAppraisals,
      saveGoal, deleteGoal, refreshGoals,
    }}>
      {children}
    </AppContext.Provider>
  );
}
