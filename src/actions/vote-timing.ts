import { supabase } from "../lib/supabase";

type PollResponseInput = {
  meetingId: string;
  name: string;
  email: string;
  userId: string;
  availability: {
    [dateId: string]: {
      [time: string]: boolean; // e.g., { "09:00": true, "10:00": false }
    };
  };
};

export async function createPollResponse(input: PollResponseInput) {
  // Step 1: Create poll_responses row
  const { data: responseData, error: responseError } = await supabase
    .from('poll_responses')
    .insert([
      {
        meeting_id: input.meetingId,
        name: input.name,
        email: input.email,
        user_id: input.userId
      },
    ])
    .select();

  if (responseError) {
    console.error('Error inserting poll response:', responseError);
    throw responseError;
  }

  const response = responseData?.[0];
  if (!response) {
    throw new Error('Poll response creation failed');
  }

  // Step 2: Flatten availability into rows
  const timesToInsert: {
    poll_response_id: string;
    available_date_id: string;
    time: string;
    is_available: boolean;
  }[] = [];

  for (const [dateId, times] of Object.entries(input.availability)) {
    for (const [time, isAvailable] of Object.entries(times)) {
      timesToInsert.push({
        poll_response_id: response.id,
        available_date_id: dateId,
        time,
        is_available: isAvailable,
      });
    }
  }

  // Step 3: Insert into poll_response_times
  const { error: availabilityError } = await supabase
    .from('poll_response_times')
    .insert(timesToInsert);

  if (availabilityError) {
    console.error('Error inserting poll response times:', availabilityError);
    throw availabilityError;
  }

  return response;
}
