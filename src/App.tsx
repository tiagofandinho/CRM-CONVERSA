import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { Login } from '@/pages/public/Login';
import { Signup } from '@/pages/public/Signup';
import { ForgotPassword } from '@/pages/public/ForgotPassword';
import { ResetPassword } from '@/pages/public/ResetPassword';
import { Dashboard } from '@/pages/Dashboard';
import { Inbox } from '@/pages/Inbox';
import { Contacts } from '@/pages/Contacts';
import { FlowBuilder } from '@/pages/FlowBuilder';
import { Campaigns } from '@/pages/Campaigns';
import { Automation } from '@/pages/Automation';
import { Integrations } from '@/pages/Integrations';
import { Team } from '@/pages/Team';
import { ApiDocs } from '@/pages/ApiDocs';
import { TemplateMarketplace } from '@/pages/TemplateMarketplace';
import { WhiteLabel } from '@/pages/WhiteLabel';
import { CRM } from '@/pages/CRM';
import { CRMWorkflows } from '@/pages/CRM/Workflows';
import { ReportsPanel as CRMReports } from '@/pages/CRM/components/ReportsPanel';
import { CRMSettings } from '@/pages/CRM/Settings';
import { MainLayout } from '@/components/layout/MainLayout';
import { useLocation } from '@/hooks/useLocation';
import { SettingsLayout } from '@/pages/Settings/SettingsLayout';
import { ReportsPage } from '@/pages/Reports/ReportsPage';

function Router() {
  const { user, loading, isPasswordRecovery } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#155B9C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (user && isPasswordRecovery) {
    return <ResetPassword />;
  }

  if (!user) {
    if (location === '/signup') {
      return <Signup />;
    }
    if (location === '/forgot-password') {
      return <ForgotPassword />;
    }
    return <Login />;
  }

  let content;
  switch (location) {
    case '/crm':
      content = <CRM />;
      break;
    case '/crm/workflows':
      content = <CRMWorkflows />;
      break;
    case '/crm/reports':
      content = <CRMReports />;
      break;
    case '/crm/settings':
      content = <CRMSettings />;
      break;
    case '/inbox':
      content = <Inbox />;
      break;
    case '/contacts':
      content = <Contacts />;
      break;
    case '/flows':
      content = <FlowBuilder />;
      break;
    case '/campaigns':
      content = <Campaigns />;
      break;
    case '/automation':
      content = <Automation />;
      break;
    case '/reports':
      content = <ReportsPage />;
      break;
    case '/integrations':
      content = <Integrations />;
      break;
    case '/team':
      content = <Team />;
      break;
    case '/api':
      content = <ApiDocs />;
      break;
    case '/settings':
    case '/settings/':
      content = <SettingsLayout activeTab="organization" />;
      break;
    case '/settings/billing':
      content = <SettingsLayout activeTab="billing" />;
      break;
    case '/settings/channels':
      content = <SettingsLayout activeTab="channels" />;
      break;
    case '/settings/team':
      content = <SettingsLayout activeTab="team" />;
      break;
    case '/settings/privacy':
      content = <SettingsLayout activeTab="privacy" />;
      break;
    case '/settings/pipelines':
      content = <SettingsLayout activeTab="pipelines" />;
      break;
    case '/settings/custom-fields':
      content = <SettingsLayout activeTab="custom-fields" />;
      break;
    case '/settings/canned-responses':
      content = <SettingsLayout activeTab="canned-responses" />;
      break;
    case '/settings/roles':
      content = <SettingsLayout activeTab="roles" />;
      break;
    case '/templates':
      content = <TemplateMarketplace />;
      break;
    case '/white-label':
      content = <WhiteLabel />;
      break;
    default:
      content = <Dashboard />;
  }

  return <MainLayout>{content}</MainLayout>;
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
