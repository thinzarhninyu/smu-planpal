import { supabase } from '../lib/supabase'

export type Meeting = {
  id: string
  title: string
  description: string | null
  location: string | null
  duration: string
  poll_code: string
  selected_time: string | null
  user_id: string
  created_at: string
  // Add any other fields in your `meetings` table here
}

export async function getMeetingById(meetingId: string): Promise<Meeting | null> {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .eq('id', meetingId)
    .single()

  if (error) {
    console.error('Error fetching meeting:', error)
    return null
  }

  return data as Meeting
}
