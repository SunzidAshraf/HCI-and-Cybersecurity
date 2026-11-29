import { getServiceSupabase } from '../../lib/supabase';

// Daily keep-alive ping & health check to prevent Supabase Free Tier from auto-pausing
export default async function handler(req, res) {
  try {
    const supabase = getServiceSupabase();
    if (!supabase) {
      return res.status(503).json({ ok: false, error: 'Supabase not configured' });
    }

    const { count, error } = await supabase
      .from('participants')
      .select('participant_id', { count: 'exact', head: true });

    if (error) throw error;

    return res.status(200).json({
      ok: true,
      supabase: 'connected',
      participants_count: count || 0,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({
      ok: false,
      supabase: 'unreachable',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
}
