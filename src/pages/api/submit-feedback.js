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
      clarity_rating,
      feedback_helped_decide,
      feedback_confusing,
      feedback_disagreed,
      total_duration_sec,
    } = req.body;

    const parsedClarity = parseInt(clarity_rating, 10);
    const validClarity = parsedClarity >= 1 && parsedClarity <= 5 ? parsedClarity : null;

    const { error } = await supabase
      .from('participants')
      .update({
        clarity_rating: validClarity,
        feedback_helped_decide: feedback_helped_decide || '',
        feedback_confusing: feedback_confusing || '',
        feedback_disagreed: feedback_disagreed || '',
        total_duration_sec: parseFloat(total_duration_sec) || 0,
        session_status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('participant_id', participant_id);

    if (error) throw error;

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Submit feedback error:', error);
    return res.status(503).json({
      success: false,
      error: error.message,
      saved_locally: true,
    });
  }
}
