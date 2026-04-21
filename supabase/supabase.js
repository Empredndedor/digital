import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// ⚠️ REEMPLAZA ESTOS VALORES CON LOS DE TU PROYECTO EN SUPABASE.COM
const SUPABASE_URL = "https://gooqsxhedinloabyoafz.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdvb3FzeGhlZGlubG9hYnlvYWZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4MDQ0MzIsImV4cCI6MjA5MjM4MDQzMn0.6cdClTOQ4Wcrw23UQ-gn0UxTMZrWL62b6ur8bZiYZVo";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);