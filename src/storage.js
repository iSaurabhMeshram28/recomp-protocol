import { supabase } from '../supabase';

const PROFILE_KEY = 'recomp-profile';

export { PROFILE_KEY };

export function setupStorage(userId) {
  window.storage = {
    async get(key) {
      try {
        const { data } = await supabase
          .from('kv_store')
          .select('value')
          .eq('user_id', userId)
          .eq('data_key', key)
          .maybeSingle();
        if (data?.value) {
          localStorage.setItem(key, data.value);
          return { value: data.value };
        }
      } catch (e) {
        console.warn('[Storage] Supabase read failed, falling back to localStorage:', e);
      }
      const value = localStorage.getItem(key);
      return value !== null ? { value } : {};
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      try {
        await supabase.from('kv_store').upsert(
          {
            user_id: userId,
            data_key: key,
            value,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,data_key' }
        );
      } catch (e) {
        console.warn('[Storage] Supabase write failed, data saved locally only:', e);
      }
    },
  };
}
