import { supabaseClient } from './supabaseClient';

export const AuthService = {
  signIn: async (email, password) => {
    return supabaseClient.auth.signInWithPassword({ email, password });
  },
  signOut: async () => {
    return supabaseClient.auth.signOut();
  },
  getSession: async () => {
    return supabaseClient.auth.getSession();
  },
  onAuthStateChange: (callback) => {
    return supabaseClient.auth.onAuthStateChange(callback);
  },
};