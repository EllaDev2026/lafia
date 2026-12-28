import { BrowserRouter, Route, Routes } from 'react-router';
import AppLayout from './components/layout/AppLayout.jsx';
import RequireSession from './components/session/RequireSession.jsx';
import { IngestionProvider } from './hooks/useIngestion.jsx';
import { SessionProvider } from './hooks/useSession.jsx';
import { PlatformProvider } from './hooks/usePlatform.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DataIngestion from './pages/DataIngestion.jsx';
import DataQuality from './pages/DataQuality.jsx';
import Documentation from './pages/Documentation.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import PrivacySecurity from './pages/PrivacySecurity.jsx';
import ResearchQuery from './pages/ResearchQuery.jsx';
import ResearchResults from './pages/ResearchResults.jsx';
import Welcome from './pages/Welcome.jsx';

export default function App() {
  return (
    <BrowserRouter><SessionProvider>
      <ToastProvider>
        <PlatformProvider><IngestionProvider>
          <Routes>
            <Route path="bienvenue" element={<Welcome />} />
            <Route path="connexion" element={<Login />} />
            <Route element={<RequireSession />}><Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="fichiers" element={<DataIngestion />} />
              <Route path="qualite" element={<DataQuality />} />
              <Route path="confidentialite" element={<PrivacySecurity />} />
              <Route path="recherche" element={<ResearchQuery />} />
              <Route path="resultat" element={<ResearchResults />} />
              <Route path="documentation" element={<Documentation />} />
              <Route path="*" element={<NotFound />} />
            </Route></Route>
          </Routes>
        </IngestionProvider></PlatformProvider>
      </ToastProvider>
    </SessionProvider></BrowserRouter>
  );
}
