import React, { useState } from 'react';
import { EditableField } from '../common/EditableField';

export const UserStoryAccordion = ({ userStories, onUpdate, onDelete, onAddHu, onAddPr }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!userStories || userStories.length === 0) {
    return (
      <div>
        <button onClick={onAddHu} className="text-orange-600 text-xs mt-2 hover:underline font-semibold">+ Agregar HU</button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-1 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50 focus:outline-none rounded">
        <span>{isOpen ? 'Ocultar' : 'Mostrar'} {userStories.length} HU{userStories.length > 1 ? 's' : ''}</span>
        <svg className={`w-4 h-4 transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </button>

      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[1000px] pt-2' : 'max-h-0'}`} style={{ overflow: 'hidden' }}>
        {(userStories || []).map(story => (
          <div key={story.id} className="p-2 border rounded bg-white mb-2 last:mb-0 text-xs shadow-sm">
            <div className="flex justify-between items-start mb-1">
              <div className="font-semibold flex-grow flex items-start flex-wrap">
                <span className="mr-1 pt-1">HU:</span>
                <span className="flex-grow break-all min-w-[120px]">
                  <EditableField
                    value={story.title}
                    onSave={(val) => onUpdate(story.id, { hu: JSON.stringify({ title: val, description: story.description }) }, 'user_stories')}
                  />
                </span>
                <span className="ml-1 pt-1">(Sprint: <EditableField value={String(story.sprint)} onSave={(val) => onUpdate(story.id, { sprint: parseInt(val, 10) || 0 }, 'user_stories')}/>)</span>
              </div>
              <button
                onClick={() => onDelete(story.id, `¿Seguro que quieres eliminar la HU "${story.title}"?`, 'user_stories')}
                className="text-red-500 hover:text-red-700 font-semibold text-xs ml-2 p-1 flex-shrink-0"
                title="Eliminar HU"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <div className="mb-2">
              <strong className="block mb-1">Responsable:</strong>
              <EditableField value={story.responsable} onSave={(val) => onUpdate(story.id, { responsable: val }, 'user_stories')}/>
            </div>
            <div className="mb-2">
              <strong className="block mb-1">Descripción:</strong>
              <EditableField
                type="textarea"
                value={story.description}
                placeholder="Añade una descripción..."
                onSave={(val) => onUpdate(story.id, { hu: JSON.stringify({ title: story.title, description: val }) }, 'user_stories')}
              />
            </div>
            <div className="mb-2">
              <strong className="block mb-1">Prototipo:</strong>
              <EditableField
                value={story.prototype_url}
                placeholder="Añade una URL..."
                onSave={(val) => onUpdate(story.id, { prototype_url: val }, 'user_stories')}
              />
            </div>
            <div className="mb-2">
              <strong className="block mb-1">URL Prueba Unitaria:</strong>
              <EditableField
                value={story.unit_test_url}
                placeholder="Añade una URL..."
                onSave={(val) => onUpdate(story.id, { unit_test_url: val }, 'user_stories')}
              />
            </div>
             <div className="mt-1">
                {(story.prs || []).map(pr => (
                    <div key={pr.id} className="flex items-center justify-between mb-1">
                        <div className="flex items-start flex-grow">
                            <strong className="mr-1 mt-1">PR:</strong>
                            <div className="w-full break-all"><EditableField value={pr.link} onSave={(val) => onUpdate(pr.id, { link: val }, 'prs')} /></div>
                        </div>
                        <button
                            onClick={() => onDelete(pr.id, `¿Seguro que quieres eliminar el PR "${pr.link}"?`, 'prs')}
                            className="text-red-400 hover:text-red-600 p-1 flex-shrink-0 ml-2"
                            title="Eliminar PR"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                        </button>
                    </div>
                ))}
                <button onClick={() => onAddPr(story.id)} className="text-blue-600 text-xs mt-1 hover:underline font-semibold">+ Agregar PR</button>
             </div>
          </div>
        ))}
        <button onClick={onAddHu} className="text-orange-600 text-xs mt-2 hover:underline font-semibold">+ Agregar HU</button>
      </div>
    </div>
  );
};