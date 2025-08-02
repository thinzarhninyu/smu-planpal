import { supabase } from '../lib/supabase'

type Participant = {
  name: string
  email: string
  availability: {
    [date: string]: string[]
  }
}

export async function getParticipantsForMeeting(meetingId: string): Promise<Participant[]> {
  // Step 1: Get poll_responses
  const { data: responses, error: responseError } = await supabase
    .from('poll_responses')
    .select('id, name, email')
    .eq('meeting_id', meetingId)

  if (responseError || !responses) {
    throw responseError || new Error('No participants found')
  }

  const responseIds = responses.map(r => r.id)

  // Step 2: Get all available_dates to map ID → date
  const { data: dateRecords, error: dateError } = await supabase
    .from('available_dates')
    .select('id, date')
    .eq('meeting_id', meetingId)

  if (dateError || !dateRecords) {
    throw dateError || new Error('Could not fetch available dates')
  }

  const dateMap = Object.fromEntries(dateRecords.map(d => [d.id, d.date]))

  // Step 3: Get availability responses
  const { data: availabilityData, error: availabilityError } = await supabase
    .from('poll_response_times')
    .select('poll_response_id, available_date_id, time, is_available')
    .in('poll_response_id', responseIds)
    .eq('is_available', true)

  if (availabilityError || !availabilityData) {
    throw availabilityError || new Error('No availability found')
  }

  // Step 4: Build availability map
  const availabilityMap: {
    [poll_response_id: string]: {
      [date: string]: string[]
    }
  } = {}

  for (const { poll_response_id, available_date_id, time } of availabilityData) {
    const date = dateMap[available_date_id]
    if (!date) continue

    if (!availabilityMap[poll_response_id]) {
      availabilityMap[poll_response_id] = {}
    }

    if (!availabilityMap[poll_response_id][date]) {
      availabilityMap[poll_response_id][date] = []
    }

    availabilityMap[poll_response_id][date].push(time)
  }

  // Step 5: Combine
  return responses.map(({ id, name, email }) => ({
    name,
    email,
    availability: availabilityMap[id] || {},
  }))
}
