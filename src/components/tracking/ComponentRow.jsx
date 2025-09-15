import React, { useState, useMemo } from 'react';
import { EditableField } from '../common/EditableField';
import { StatusSelector } from '../common/StatusSelector';
import { UserStoryAccordion } from './UserStoryAccordion';
import { EndpointsAccordion } from './EndpointsAccordion';
import { parseCommits } from '../../utils/dataParsers'; // Importa el parser

export const ComponentRow = ({ component, onUpdate, onDelete, onAddHu, onAddEndpoint, onAddPr }) => {
  const [commitsOpen, setCommitsOpen] = useState(false);

  const parsedCommits = useMemo(() => {
    return parseCommits(component.commits);
  }, [component.commits]);

  const handleCommitsSave = (newCommits) => {
    onUpdate(component.id, { commits: JSON.stringify(newCommits) }, 'components');
  };

  const handleCommitChange = (index, field, value) => {
    const newCommits = [...parsedCommits];
    newCommits[index] = { ...newCommits[index], [field]: value };
    handleCommitsSave(newCommits);
  };

  const addCommit = () => {
    const newCommits = [...parsedCommits, { message: 'Nuevo commit (editar)', description: 'Añade una descripción...' }];
    handleCommitsSave(newCommits);
  };

  const deleteCommit = (index) => {
    const newCommits = parsedCommits.filter((_, i) => i !== index);
    handleCommitsSave(newCommits);
  };

  return (
    <React.Fragment>
      <tr className="hover:bg-slate-50 border-t-4 border-slate-200" id={`component-${component.id}`}>
        <td className="px-4 py-3 font-medium text-slate-800 align-top">
          <div className="text-sm font-bold text-slate-500 mb-1">Componente:</div>
          <EditableField
            value={component.componente}
            onSave={(val) => onUpdate(component.id, { componente: val }, 'components')}
          />
        </td>
        <td className="px-4 py-3 text-slate-600 text-sm align-top"><EditableField value={component.descripcion} onSave={(val) => onUpdate(component.id, { descripcion: val }, 'components')} /></td>
        <td className="px-4 py-3 align-top">
          <UserStoryAccordion
              userStories={component.userStories}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onAddHu={() => onAddHu(component.id)}
              onAddPr={onAddPr}
          />
        </td>
        <td className="px-4 py-3 text-xs align-top">
          <div className="flex flex-col space-y-2">
            <div><span className="font-semibold text-slate-700">Dev:</span> <EditableField value={component.rama_desarrollo} onSave={(val) => onUpdate(component.id, { rama_desarrollo: val }, 'components')}/></div>
            <div><span className="font-semibold text-slate-700">Integration:</span> <EditableField value={component.rama_integradora} onSave={(val) => onUpdate(component.id, { rama_integradora: val }, 'components')}/></div>
            <div>
              <button onClick={() => setCommitsOpen(!commitsOpen)} className="w-full flex justify-between items-center py-1 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 focus:outline-none rounded">
                <span>{commitsOpen ? 'Ocultar' : 'Mostrar'} {parsedCommits.length} Commit(s)</span>
                <svg className={`w-4 h-4 transform transition-transform text-slate-500 ${commitsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </button>
              <div className={`transition-all duration-300 ease-in-out ${commitsOpen ? 'max-h-[500px] pt-2 overflow-y-auto' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
                {parsedCommits.map((commit, index) => (
                    <div key={index} className="p-2 border rounded bg-white/50 mb-2 last:mb-0 text-xs shadow-sm">
                        <div className="flex justify-between items-start">
                            <div className="flex-grow font-semibold"><EditableField value={commit.message} onSave={(val) => handleCommitChange(index, 'message', val)} /></div>
                            <button onClick={() => deleteCommit(index)} title="Eliminar Commit" className="text-red-400 hover:text-red-600 p-1 flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                            </button>
                        </div>
                        <div className="mt-1"><EditableField value={commit.description} placeholder="Añade una descripción..." onSave={(val) => handleCommitChange(index, 'description', val)} /></div>
                    </div>
                ))}
                <button onClick={addCommit} className="text-orange-600 text-xs mt-1 hover:underline font-semibold">+ Agregar Commit</button>
              </div>
            </div>
          </div>
        </td>
        <td className="px-4 py-3 text-center text-xs align-top space-y-2">
          <div><StatusSelector value={component.estado.dev} onSave={(val) => onUpdate(component.id, { estado: {...component.estado, dev: val}}, 'components')} /> DEV</div>
          <div><StatusSelector value={component.estado.qa} onSave={(val) => onUpdate(component.id, { estado: {...component.estado, qa: val}}, 'components')} /> QA</div>
          <div><StatusSelector value={component.estado.prod} onSave={(val) => onUpdate(component.id, { estado: {...component.estado, prod: val}}, 'components')} /> PROD</div>
        </td>
        <td className="px-4 py-3 text-center align-top"><button onClick={() => onDelete(component.id, `¿Seguro que quieres eliminar el componente "${component.componente}"?`, 'components')} className="text-red-500 hover:text-red-700 font-semibold text-xs">Eliminar</button></td>
      </tr>
      {component.category === 'backend' && (
        <tr className="bg-slate-50">
          <td colSpan="6" className="p-0">
            <EndpointsAccordion
              endpoints={component.endpoints || []}
              componentId={component.id}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onAddEndpoint={onAddEndpoint}
            />
          </td>
        </tr>
      )}
    </React.Fragment>
  );
};