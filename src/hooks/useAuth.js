import { useState, useEffect } from 'react';
import { AuthService } from '../api/auth';

export const useAuth = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session } } = await AuthService.getSession();
      setSession(session);
      setLoading(false);
    };

    getInitialSession();

    const { data: authListener } = AuthService.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    const { error } = await AuthService.signIn(email, password);
    setLoading(false);
    return error;
  };

  const logout = async () => {
    setLoading(true);
    await AuthService.signOut();
    setLoading(false);
  };

  return { session, loading, login, logout };
};