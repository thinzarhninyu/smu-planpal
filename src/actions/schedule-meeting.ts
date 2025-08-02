// actions/schedule-time.ts
import { supabase } from '../lib/supabase'

export async function scheduleMeetingTime(meetingId: string, date: string, time: string): Promise<boolean> {
  if (!date || !time) {
    console.error('Missing date or time')
    return false
  }

  // Ensure time is in HH:mm format
  const [hourStr, minuteStr] = time.split(':')
  const year = parseInt(date.slice(0, 4))
  const month = parseInt(date.slice(5, 7)) - 1 // month is zero-indexed
  const day = parseInt(date.slice(8, 10))
  const hour = parseInt(hourStr)
  const minute = parseInt(minuteStr)

  const timestamp = new Date(Date.UTC(year, month, day, hour, minute)).toISOString()

  const { error } = await supabase
    .from('meetings')
    .update({ selected_time: timestamp })
    .eq('id', meetingId)

  if (error) {
    console.error('Error scheduling time:', error)
    return false
  }

  return true
}
