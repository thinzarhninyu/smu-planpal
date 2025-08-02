import { supabase } from "../lib/supabase"

type CreateMeetingInput = {
    userId: string;
    title: string;
    description?: string;
    location?: string;
    duration?: number; // ISO 8601 duration or something your DB accepts
    pollLink?: string;
    possibleDates: {
        date: string;
        times: string[];
    }[];
};

export async function createMeeting(input: CreateMeetingInput) {
    // Step 1: Insert the meeting
    const { data: meetingData, error: meetingError } = await supabase
        .from('meetings')
        .insert([
            {
                user_id: input.userId,
                title: input.title,
                description: input.description,
                location: input.location,
                duration: input.duration,
                poll_code: input.pollLink,
            },
        ])
        .select();

    if (meetingError) {
        console.error('Error creating meeting:', meetingError);
        throw meetingError;
    }

    const meeting = meetingData?.[0];
    if (!meeting) {
        throw new Error('Failed to create meeting.');
    }

    // Step 2: Insert available_dates and available_times
    for (const dateEntry of input.possibleDates) {
        const { data: dateData, error: dateError } = await supabase
            .from('available_dates')
            .insert([
                {
                    meeting_id: meeting.id,
                    date: dateEntry.date,
                },
            ])
            .select();

        if (dateError) {
            console.error('Error inserting available date:', dateError);
            throw dateError;
        }

        const availableDate = dateData?.[0];
        if (!availableDate) {
            throw new Error('Failed to insert available date.');
        }

        // Insert times for this date
        const timesToInsert = dateEntry.times.map((time: string) => ({
            available_date_id: availableDate.id,
            time: time,
        }));

        const { error: timesError } = await supabase
            .from('available_times')
            .insert(timesToInsert);

        if (timesError) {
            console.error('Error inserting available times:', timesError);
            throw timesError;
        }
    }

    return meeting;
}
