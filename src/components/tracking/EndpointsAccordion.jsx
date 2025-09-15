import React, { useState } from 'react';
import { EditableField } from '../common/EditableField';

export const EndpointsAccordion = ({ endpoints, componentId, onUpdate, onDelete, onAddEndpoint }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-slate-50 p-3">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-1 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none rounded">
        <span>{isOpen ? 'Ocultar' : 'Mostrar'} {(endpoints || []).length} Endpoint(s)</span>
        <svg className={`w-4 h-4 transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </button>
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[1000px] pt-2' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
        <table className="w-full text-xs border-separate border-spacing-0">
          <thead className="bg-slate-200">
            <tr>
              <th className="p-2 text-left w-2/4 font-semibold text-slate-600 border-b border-slate-300">Descripción</th>
              <th className="p-2 text-center font-semibold text-slate-600 border-b border-slate-300">Permiso URL</th>
              <th className="p-2 text-center font-semibold text-slate-600 border-b border-slate-300">Permiso Usuario</th>
              <th className="p-2 text-center font-semibold text-slate-600 border-b border-slate-300">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {(endpoints || []).map(endpoint => (
              <tr key={endpoint.id} className="border-b last:border-b-0 border-slate-200">
                <td className="p-2"><EditableField value={endpoint.description} onSave={(val) => onUpdate(endpoint.id, { description: val }, 'endpoints')} placeholder="Añadir descripción..." /></td>
                <td className="p-2 text-center">
                  <input
                    type="checkbox"
                    checked={endpoint.requires_url_permission}
                    onChange={(e) => onUpdate(endpoint.id, { requires_url_permission: e.target.checked }, 'endpoints')}
                    className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                  />
                </td>
                <td className="p-2 text-center">
                  <input
                    type="checkbox"
                    checked={endpoint.requires_user_permission}
                    onChange={(e) => onUpdate(endpoint.id, { requires_user_permission: e.target.checked }, 'endpoints')}
                    className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                  />
                </td>
                <td className="p-2 text-center">
                  <button
                    onClick={() => onDelete(endpoint.id, `¿Seguro que quieres eliminar el endpoint "${endpoint.description}"?`, 'endpoints')}
                    className="text-red-500 hover:text-red-700 font-semibold p-1"
                    title="Eliminar Endpoint"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={() => onAddEndpoint(componentId)} className="text-orange-600 text-xs mt-2 hover:underline font-semibold">+ Agregar Endpoint</button>
      </div>
    </div>
  );
};