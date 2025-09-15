import React from 'react';

export const SuccessModal = ({ isOpen, message, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">¡Éxito!</h3>
        <p className="text-slate-600 mb-6">{message}</p>
        <div className="flex justify-center">
          <button onClick={onClose} className="px-6 py-2 rounded bg-orange-600 text-white hover:bg-orange-700 font-semibold">Entendido</button>
        </div>
      </div>
    </div>
  );
};