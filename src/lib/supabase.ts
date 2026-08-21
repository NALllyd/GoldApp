import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  'https://barufiwdnahtwklxytus.supabase.co';

const supabasePublishableKey =
  'sb_publishable_cbzkfzXfUkSTTk7QqiUv_Q_gaLtpgrl';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);