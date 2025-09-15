import React, { useState } from 'react';

export const EditableField = ({ value, onSave, isTitle = false, placeholder = "Vacío", type = 'input' }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(value);

  const startEditing = () => {
    setText(value || '');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (text !== (value || '')) {
      onSave(text);
    }
    setIsEditing(false);
  };

  if (isEditing) {
    const commonProps = {
      value: text,
      onChange: (e) => setText(e.target.value),
      onBlur: handleSave,
      autoFocus: true,
      className: `bg-white border border-orange-500 rounded px-2 py-1 w-full text-sm`
    };
    return (
      <div className="w-full">
        {type === 'textarea' ? (
          <textarea {...commonProps} rows="3" />
        ) : (
          <input {...commonProps} type="text" onKeyDown={(e) => e.key === 'Enter' && handleSave()} />
        )}
      </div>
    );
  }

  return (
    <div onClick={startEditing} className="cursor-pointer hover:bg-orange-100 p-1 rounded-md min-w-[50px] inline-flex items-center group w-full">
      <span className={`w-full ${isTitle ? 'font-bold' : ''}`}>{value || <span className="text-slate-400">{placeholder}</span>}</span>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block ml-2 text-slate-400 opacity-0 group-hover:opacity-50 transition-opacity" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
    </div>
  );
};