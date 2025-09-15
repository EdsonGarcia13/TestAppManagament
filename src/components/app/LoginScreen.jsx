import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth'; // Importa el hook de autenticación

export const LoginScreen = () => {
  const { login, loading } = useAuth(); // Usa el hook
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const loginError = await login(email, password); // Llama a la función del hook
    if (loginError) {
      setError(loginError.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <img
            src="./logo-login.jpg"
            alt="Logo de Consiss"
            className="w-24 h-24 mx-auto"
            onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/100x100/FFFFFF/0A246A?text=Logo'; }}
          />
          <h2 className="mt-6 text-2xl font-bold text-center text-slate-900">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-sm text-center text-slate-600">
            Accede al panel de seguimiento de artefactos.
          </p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          {error && <p className="p-3 text-sm text-red-700 bg-red-100 rounded-md">{error}</p>}
          <div>
            <label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-3 py-2 mt-1 placeholder-slate-400 border rounded-md shadow-sm appearance-none border-slate-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-3 py-2 mt-1 placeholder-slate-400 border rounded-md shadow-sm appearance-none border-slate-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="Tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 font-bold text-white bg-orange-600 rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
            >
              {loading ? 'Accediendo...' : 'Acceder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};