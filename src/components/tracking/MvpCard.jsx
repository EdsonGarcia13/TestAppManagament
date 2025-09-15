import React, { useState } from 'react';
import { EditableField } from '../common/EditableField';
import { AccordionSection } from './AccordionSection';
import { EpicCard } from './EpicCard'; // <--- ¡Esta importación faltaba!

export const MvpCard = ({ mvp, onUpdate, onDelete, onAddEpic, onAddComponent, onAddHu, onAddEndpoint, onAddPr }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Asegúrate de que onDelete reciba todos los argumentos necesarios
  const handleDeleteMvp = (e) => {
    e.stopPropagation(); // Evita que el click en el botón cierre el acordeón
    onDelete(mvp.id, `¿Estás seguro de que quieres eliminar el MVP "${mvp.name}"?`, 'mvps');
  };

  const handleAddEpicClick = (e) => {
    e.stopPropagation(); // Evita que el click en el botón cierre el acordeón
    onAddEpic(mvp.id);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden" id={`mvp-${mvp.id}`}>
      <div className="p-4 bg-slate-50 rounded-t-xl flex justify-between items-center cursor-pointer hover:bg-slate-100" onClick={() => setIsOpen(!isOpen)}>
        <h2 className="text-xl text-slate-900"><EditableField label="MVP:" value={mvp.name} onSave={val => onUpdate(mvp.id, { name: val }, 'mvps')} isTitle={true} /></h2>
        <div className="flex items-center">
          <button onClick={handleAddEpicClick} className="text-sm font-semibold text-orange-600 hover:text-orange-700 mr-4">+ Agregar Épica</button>
          <button onClick={handleDeleteMvp} className="text-sm font-semibold text-red-600 hover:text-red-800 mr-4">Eliminar MVP</button>
          <svg className={`w-6 h-6 transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-full' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
        <div className="divide-y divide-slate-200">
          {(mvp.epics || []).map(epic => (
            <EpicCard
              key={epic.id}
              epic={epic}
              epicCount={(mvp.epics || []).length}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onAddComponent={onAddComponent}
              onAddHu={onAddHu}
              onAddEndpoint={onAddEndpoint}
              onAddPr={onAddPr}
            />
          ))}
        </div>
      </div>
    </div>
  );
};