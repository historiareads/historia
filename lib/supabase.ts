import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Browser client — safe to use in Client Components
export const supabase = createClient(supabaseUrl, supabaseAnon);

// Server-only client — bypasses RLS, for API routes and seed scripts
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRole);