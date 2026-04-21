/**
 * SupabaseClient.js
 * Centralized Supabase client with auth state management.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Global State for current tenant
export const AppState = {
  user: null,
  profile: null,
  organization: null,
  features: {},

  async initialize() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    this.user = user;

    // Load Profile with Organization ID
    const { data: profile } = await supabase
      .from('profiles')
      .select('*, organization:organizations(*)')
      .eq('id', user.id)
      .single();

    this.profile = profile;
    this.organization = profile?.organization;

    return this.profile;
  }
};
