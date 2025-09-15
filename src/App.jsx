import React, { useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useModals } from './hooks/useModals';
import { LoginScreen } from './components/app/LoginScreen';
import { TrackerPage } from './views/TrackerPage';

function App() {
  const { session, loading } = useAuth();
  const { scrollToId, triggerScrollToId } = useModals(); // Consume el hook de modales para el scroll

  useEffect(() => {
    if (scrollToId) {
      requestAnimationFrame(() => {
        const element = document.getElementById(scrollToId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        triggerScrollToId(null);
      });
    }
  }, [scrollToId, triggerScrollToId]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-xl font-semibold text-slate-700">Cargando sesión...</div>;
  }

  return (
    <>
      {session ? <TrackerPage /> : <LoginScreen />}
    </>
  );
}

export default App;