// actions/get-meetings-by-user.ts
import { supabase } from '../lib/supabase'

export async function getMeetingsByUser(userId: string) {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching meetings:', error)
    return []
  }

  return data
}
