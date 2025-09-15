import React, { useEffect } from 'react';
import { useTrackerData } from '../hooks/useTrackerData';
import { useAuth } from '../hooks/useAuth';
import { useModals } from '../hooks/useModals';
import { Header } from '../components/app/Header';
import { MvpCard } from '../components/tracking/MvpCard';
import { ConfirmationModal, SuccessModal } from '../components/common'; // Asegúrate de que estos importes sean correctos

export const TrackerPage = () => {
  const { session, logout } = useAuth();
  const {
    mvps,
    loadingData,
    filters,
    mvpOptions,
    gestorTecnicoOptions,
    epicOptions,
    sprintOptions,
    handleFilterChange,
    handleAddMvp,
    handleAddEpic,
    handleAddAddComponent, // Nombre de la función para añadir componente
    handleAddHu,
    handleAddPr,
    handleAddEndpoint,
    handleUpdate,
    handleDelete,
  } = useTrackerData(session);

  const { confirmationModal, closeConfirmationModal, successModal, closeSuccessModal, scrollToId, triggerScrollToId } = useModals();

  useEffect(() => {
    if (scrollToId) {
      requestAnimationFrame(() => {
        const element = document.getElementById(scrollToId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        triggerScrollToId(null); // Resetea el scroll después de usarlo
      });
    }
  }, [scrollToId, triggerScrollToId]);

  if (loadingData) return <div className="flex items-center justify-center min-h-screen text-xl font-semibold text-slate-700">Cargando datos...</div>;

  return (
    <div className="bg-slate-100 min-h-screen font-sans">
      <Header onLogout={logout} />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <ConfirmationModal isOpen={confirmationModal.isOpen} message={confirmationModal.message} onConfirm={confirmationModal.onConfirm} onCancel={closeConfirmationModal} />
        <SuccessModal
          isOpen={successModal.isOpen}
          message={successModal.message}
          onClose={closeSuccessModal}
        />
        <div className="mb-8 bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col sm:flex-row flex-wrap gap-4 items-center">
          <div className="flex-grow w-full sm:w-auto"><label className="block text-sm font-medium text-slate-700 mb-2">MVP:</label><select value={filters.mvp} onChange={e => handleFilterChange('mvp', e.target.value)} className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" disabled={filters.gestorTecnico !== 'all'}><option value="all">Todos</option>{mvpOptions.map(({id, name}) => <option key={id} value={id}>{name}</option>)}</select></div>
          <div className="flex-grow w-full sm:w-auto"><label className="block text-sm font-medium text-slate-700 mb-2">Gestor Técnico:</label><select value={filters.gestorTecnico} onChange={e => handleFilterChange('gestorTecnico', e.target.value)} className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" disabled={filters.mvp !== 'all'}><option value="all">Todos</option>{gestorTecnicoOptions.map(({id, name}) => <option key={id} value={id}>{name}</option>)}</select></div>
          <div className="flex-grow w-full sm:w-auto"><label className="block text-sm font-medium text-slate-700 mb-2">Épica:</label><select value={filters.epic} onChange={e => handleFilterChange('epic', e.target.value)} className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" disabled={filters.mvp === 'all' && filters.gestorTecnico === 'all'}><option value="all">Todas</option>{epicOptions.map(({id, name}) => <option key={id} value={id}>{name}</option>)}</select></div>
          <div className="flex-grow w-full sm:w-auto"><label className="block text-sm font-medium text-slate-700 mb-2">Sprint:</label><select value={filters.sprint} onChange={e => handleFilterChange('sprint', e.target.value)} className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" disabled={filters.epic === 'all'}><option value="all">Todos</option>{sprintOptions.map(({id, name}) => <option key={id} value={id}>{name}</option>)}</select></div>
        </div>
        <div className="mb-6">
          <button onClick={handleAddMvp} className="bg-orange-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-orange-700 shadow-sm flex items-center gap-2 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
            Agregar MVP
          </button>
        </div>
        <div className="space-y-6">
          {mvps.map(mvp => (
            <MvpCard
              key={mvp.id}
              mvp={mvp}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onAddEpic={handleAddEpic}
              onAddComponent={handleAddAddComponent} // Pasa la función addComponent
              onAddHu={handleAddHu}
              onAddEndpoint={handleAddEndpoint}
              onAddPr={handleAddPr}
            />
          ))}
          {mvps.length === 0 && !loadingData && (
            <div className="text-center py-12 px-6 bg-white rounded-lg shadow-sm">
              <h3 className="text-xl font-semibold text-slate-700">No se encontraron resultados</h3>
              <p className="text-slate-500 mt-2">Prueba a cambiar los filtros o a añadir un nuevo MVP.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};