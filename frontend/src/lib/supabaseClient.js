
import { createClient } from '@supabase/supabase-js';

// User would need to provide these. For now, we'll use prompts or placeholders.
// Ideally, these come from .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xyz.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
