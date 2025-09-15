import React from 'react';

export const Header = ({ onLogout }) => (
  <header className="bg-[#0A246A] shadow-lg mb-8 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto flex items-center justify-between p-3">
      <div className="flex items-center">
        <img
          src="./logo.jpg"
          alt="Logo de Consiss"
          className="h-16 mr-4"
          onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/100x64/0A246A/FFFFFF?text=CONSISS'; }}
        />
        <h1 className="text-white text-lg md:text-xl font-bold tracking-widest uppercase">
          Artefactos Técnicos de Seguimiento
        </h1>
      </div>
      <button
        onClick={onLogout}
        className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
      >
        Cerrar Sesión
      </button>
    </div>
  </header>
);