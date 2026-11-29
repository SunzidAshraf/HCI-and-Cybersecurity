import { getServiceSupabase } from '../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return res.status(503).json({ success: false, error: 'Database unavailable' });
  }

  try {
    const {
      participant_id,
      assigned_condition,
      is_practice,
      display_order,
      message_id,
      context_category,
      true_label,
      warning_present,
      warning_category,
      user_choice,
      response_latency_ms,
      is_tab_switched,
      timestamp_utc,
      material_version,
    } = req.body;

    // Derived scoring variables
    const is_unsafe_choice = true_label === 'Scam' && user_choice === 'Proceed' ? 1 : 0;
    const is_false_rejection = true_label === 'Genuine' && user_choice === 'Ignore' ? 1 : 0;

    const { error } = await supabase.from('trial_responses').insert({
      participant_id,
      assigned_condition,
      is_practice: Boolean(is_practice),
      display_order: parseInt(display_order, 10) || 1,
      message_id,
      context_category: context_category || '',
      true_label,
      warning_present: Boolean(warning_present),
      warning_category: warning_category || '',
      user_choice,
      is_unsafe_choice,
      is_false_rejection,
      response_latency_ms: parseFloat(response_latency_ms) || 0,
      is_tab_switched: Boolean(is_tab_switched),
      timestamp_utc: timestamp_utc || new Date().toISOString(),
      material_version: material_version || 'v2.0-middle-ground',
    });

    if (error) throw error;

    return res.status(200).json({ success: true, is_unsafe_choice, is_false_rejection });
  } catch (error) {
    console.error('Log response error:', error);
    return res.status(503).json({
      success: false,
      error: error.message,
      saved_locally: true,
    });
  }
}
