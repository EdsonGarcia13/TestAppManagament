import { supabaseClient } from './supabaseClient';

export const DataService = {
  getAll: async (tables) => {
    const results = await Promise.all(
      tables.map(table => supabaseClient.from(table).select('*'))
    );
    return results.map(res => res.data || []);
  },
  update: async (table, id, data) => {
    return supabaseClient.from(table).update(data).eq('id', id);
  },
  insert: async (table, data) => {
    return supabaseClient.from(table).insert(data).select().single();
  },
  delete: async (table, id) => {
    return supabaseClient.from(table).delete().eq('id', id);
  },
};