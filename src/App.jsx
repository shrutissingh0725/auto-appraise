import { AppProvider, useApp } from './context/AppContext.jsx';
import { Sidebar, TopBar } from './components/common/Layout.jsx';
import { Toast } from './components/common/UI.jsx';
import LoginPage from './components/auth/LoginPage.jsx';
import Dashboard from './components/dashboard/Dashboard.jsx';
import AppraisalForm from './components/appraisal/AppraisalForm.jsx';
import History from './components/appraisal/History.jsx';
import ReviewPanel from './components/review/ReviewPanel.jsx';
import Analytics from './components/analytics/Analytics.jsx';
import AdminPanel from './components/admin/AdminPanel.jsx';
import ProfilePage from './components/auth/ProfilePage.jsx';
import PerformanceDashboard from './components/performance/PerformanceDashboard.jsx';
import GoalTracker from './components/goals/GoalTracker.jsx';

function PageRouter() {
  const { page } = useApp();
  switch (page) {
    case 'dashboard':   return <Dashboard />;
    case 'appraisal':   return <AppraisalForm />;
    case 'history':     return <History />;
    case 'review':      return <ReviewPanel />;
    case 'analytics':   return <Analytics />;
    case 'admin':       return <AdminPanel />;
    case 'profile':     return <ProfilePage />;
    case 'performance': return <PerformanceDashboard />;
    case 'goals':       return <GoalTracker />;
    default:            return <Dashboard />;
  }
}

function Shell() {
  const { currentUser, toast } = useApp();

  if (!currentUser) return (
    <>
      <LoginPage />
      <Toast toast={toast} />
    </>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: 'var(--sidebar-width)', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopBar />
        <main style={{ flex: 1, padding: '28px 30px', background: 'var(--bg)' }}>
          <PageRouter />
        </main>
      </div>
      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
