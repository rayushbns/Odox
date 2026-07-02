import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://roebuatmarziwxwhbumk.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvZWJ1YXRtYXJ6aXd4d2hidW1rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4OTI3MDUsImV4cCI6MjA5NjQ2ODcwNX0.hYWI3ERjIHSX9exDw8h7R6p8zAKyBFHiYFqYf9AbMlA';

// Detect if Supabase is properly configured (i.e. not the placeholder or empty)
export const isSupabaseConfigured = 
  supabaseUrl.trim() !== '' && 
  supabaseAnonKey.trim() !== '' && 
  supabaseUrl.startsWith('https://') &&
  supabaseUrl !== 'YOUR_SUPABASE_URL' &&
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY';

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;
