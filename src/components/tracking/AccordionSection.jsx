import React, { useState } from 'react';
import { ComponentRow } from './ComponentRow';

export const AccordionSection = ({ title, components, onUpdate, onDelete, onAddComponent, onAddHu, onAddEndpoint, onAddPr }) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-4 text-left text-base font-semibold text-slate-600 hover:bg-slate-50 focus:outline-none">
        <span>{title} <span className="text-sm font-normal bg-slate-200 text-slate-600 rounded-full px-2 py-0.5">{(components || []).length}</span></span>
        <svg className={`w-5 h-5 transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </button>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[2000px]' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
         <div className="overflow-x-auto p-2">
            <table className="w-full text-sm text-left">
                <thead className="bg-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                        <th className="px-4 py-2 w-1/5">Componente</th>
                        <th className="px-4 py-2 w-1/4">Descripción</th>
                        <th className="px-4 py-2 w-1/4">Detalles de Desarrollo</th>
                        <th className="px-4 py-2 w-1/5">Info. Branching</th>
                        <th className="px-4 py-2">Estado</th>
                        <th className="px-4 py-2">Acciones</th>
                    </tr>
                </thead>
                <tbody className="bg-white">
                    {(components || []).map(comp => <ComponentRow key={comp.id} component={comp} onUpdate={onUpdate} onDelete={onDelete} onAddHu={onAddHu} onAddEndpoint={onAddEndpoint} onAddPr={onAddPr} />)}
                </tbody>
            </table>
            <button onClick={onAddComponent} className="text-sm font-semibold text-orange-600 mt-2 p-2 hover:underline">+ Agregar Componente de {title}</button>
         </div>
      </div>
    </div>
  );
};