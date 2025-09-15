import React, { useState } from 'react';
import { EditableField } from '../common/EditableField';
import { AccordionSection } from './AccordionSection';

export const EpicCard = ({ epic, epicCount, onUpdate, onDelete, onAddComponent, onAddHu, onAddEndpoint, onAddPr }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-t border-slate-200" id={`epic-${epic.id}`}>
      <div className="p-4 bg-slate-100 hover:bg-slate-200 cursor-pointer flex justify-between items-center" onClick={() => setIsOpen(!isOpen)}>
        <div>
          <h3 className="text-lg text-slate-800"><EditableField label="Épica:" value={epic.name} onSave={val => onUpdate(epic.id, { name: val }, 'epics')} /></h3>
          <div className="text-sm text-slate-500">Gestor Técnico: <EditableField value={epic.gestor_tecnico} onSave={val => onUpdate(epic.id, { gestor_tecnico: val }, 'epics')} /></div>
        </div>
        <div className="flex items-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(epic.id, `¿Estás seguro de que quieres eliminar la épica "${epic.name}"?`, 'epics');
            }}
            className="text-xs font-semibold text-red-500 hover:text-red-700 mr-4 disabled:text-slate-400 disabled:cursor-not-allowed"
            disabled={epicCount <= 1}
            title={epicCount <= 1 ? "No se puede eliminar la última épica. Elimine el MVP completo." : "Eliminar Épica"}
          >
            Eliminar Épica
          </button>
          <svg className={`w-6 h-6 transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </div>
      </div>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-full' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
        <div className="divide-y divide-slate-200">
          <AccordionSection title="Backend" components={epic.backend} onAddComponent={() => onAddComponent(epic.id, 'backend')} onUpdate={onUpdate} onDelete={onDelete} onAddHu={onAddHu} onAddEndpoint={onAddEndpoint} onAddPr={onAddPr} />
          <AccordionSection title="Frontend" components={epic.frontend} onAddComponent={() => onAddComponent(epic.id, 'frontend')} onUpdate={onUpdate} onDelete={onDelete} onAddHu={onAddHu} onAddPr={onAddPr} />
          <AccordionSection title="Base de Datos" components={epic.database} onAddComponent={() => onAddComponent(epic.id, 'database')} onUpdate={onUpdate} onDelete={onDelete} onAddHu={onAddHu} onAddPr={onAddPr} />
        </div>
      </div>
    </div>
  );
};