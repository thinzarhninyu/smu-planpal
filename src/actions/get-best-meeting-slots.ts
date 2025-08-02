import { supabase } from '../lib/supabase'

type BestSlot = {
  id: string // available_time.id
  date: string
  time: string
  count: number
}

export async function getBestTimeSlotsForMeeting(meetingId: string): Promise<BestSlot[]> {
  // Step 1: Get all available_dates for the meeting
  const { data: dates, error: dateError } = await supabase
    .from('available_dates')
    .select('id, date')
    .eq('meeting_id', meetingId)

  if (dateError || !dates) {
    throw dateError || new Error('No available dates found')
  }

  const dateMap = Object.fromEntries(dates.map(d => [d.id, d.date]))

  // Step 2: Get poll_response_times for these dates with available_time ID
  const dateIds = dates.map(d => d.id)

  // const { data: times, error: timeError } = await supabase
  //   .from('poll_response_times')
  //   .select('available_date_id, time, id') // this id is poll_response_time.id — not what you want

  // 👇 To get the actual available_time ID, we need a join or match from available_times
  // Alternative: get all available_times directly
  const { data: allTimes, error: allTimesError } = await supabase
    .from('available_times')
    .select('id, available_date_id, time')

  if (allTimesError || !allTimes) {
    throw allTimesError || new Error('Could not fetch available times')
  }

  const { data: responses, error: responseError } = await supabase
    .from('poll_response_times')
    .select('available_date_id, time')
    .in('available_date_id', dateIds)
    .eq('is_available', true)

  if (responseError || !responses) {
    throw responseError || new Error('No poll responses found')
  }

  // Step 3: Match response time to available_time.id
  const availableTimeMap = new Map<string, string>() // key: `${dateId}_${time}` => available_time.id
  for (const at of allTimes) {
    availableTimeMap.set(`${at.available_date_id}_${at.time}`, at.id)
  }

  // Step 4: Count votes
  const counts: Record<string, BestSlot> = {}

  for (const { available_date_id, time } of responses) {
    const date = dateMap[available_date_id]
    const key = `${available_date_id}_${time}`
    const slotId = availableTimeMap.get(key)

    if (!slotId || !date) continue

    const uniqueKey = `${date}_${time}`

    if (!counts[uniqueKey]) {
      counts[uniqueKey] = {
        id: slotId,
        date,
        time,
        count: 0,
      }
    }

    counts[uniqueKey].count += 1
  }

  return Object.values(counts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
}
