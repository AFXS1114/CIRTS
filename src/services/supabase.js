import { createClient } from '@supabase/supabase-js';

// Get these values from your Supabase project settings
// For local development, we fallback to empty strings or placeholder if not set
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);
