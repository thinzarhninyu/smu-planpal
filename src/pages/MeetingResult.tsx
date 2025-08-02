// components/MeetingResults.tsx
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CheckCircle, Link } from 'lucide-react'
import { getParticipantsForMeeting } from '../actions/get-participants'
import { getBestTimeSlotsForMeeting } from '../actions/get-best-meeting-slots'
import { scheduleMeetingTime } from '../actions/schedule-meeting'
import { supabase } from '../lib/supabase'
import { BASE_URL } from '../lib/const'
import { googleCalendar } from '../services/googleCalendar'

interface Participant {
    name: string
    email: string
    availability: {
        [date: string]: string[]
    }
}

interface BestSlot {
    id: string
    date: string
    time: string
    count: number
}

export default function MeetingResults() {
    const { meetingId } = useParams()
    const [participants, setParticipants] = useState<Participant[]>([])
    const [bestSlots, setBestSlots] = useState<BestSlot[]>([])
    const [meetingTitle, setMeetingTitle] = useState('')
    const [meetingDescription, setMeetingDescription] = useState('')
    const [meetingDuration, setMeetingDuration] = useState('')
    const [meetingLocation, setMeetingLocation] = useState('')
    const [pollCode, setPollCode] = useState('')
    const shareLink = `${BASE_URL}/meet/${pollCode}`
    const [selectedTime, setSelectedTime] = useState<string | null>(null)

    const handleCopy = () => {
        navigator.clipboard.writeText(shareLink)
        alert('Link copied!')
    }

    function toISODateTime(date: string, time: string): string {
        const [hours, minutes] = time.split(':');
        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            throw new Error(`Invalid date: ${date}`);
        }

        parsedDate.setHours(Number(hours), Number(minutes), 0, 0);

        if (isNaN(parsedDate.getTime())) {
            throw new Error(`Invalid time or date-time: ${date} ${time}`);
        }

        return parsedDate.toISOString();
    }

    function parseCustomDuration(duration: string): number {
        // Custom format: HH:mm:SSS → where mm is actually *hours*
        const [hhStr, mmStr, msStr] = duration.split(':')
        const hours = parseInt(mmStr, 10) // your mm is actually "hours"
        const minutes = parseInt(hhStr, 10)
        const milliseconds = parseInt(msStr, 10)

        if (isNaN(hours) || isNaN(minutes) || isNaN(milliseconds)) {
            throw new Error(`Invalid custom duration format: ${duration}`)
        }

        return (hours * 60 * 60 * 1000) + (minutes * 60 * 1000) + milliseconds
    }

    useEffect(() => {
        if (!meetingId) return;

        const fetchAllData = async () => {
            const [{ data: meeting }, participantsData, bestSlotsData] = await Promise.all([
                supabase.from('meetings').select('*').eq('id', meetingId).single(),
                getParticipantsForMeeting(meetingId),
                getBestTimeSlotsForMeeting(meetingId)
            ]);

            if (meeting) {
                setMeetingTitle(meeting.title);
                setMeetingDescription(meeting.description);
                setPollCode(meeting.poll_code);
                setMeetingDuration(meeting.duration)
                setMeetingLocation(meeting.location)
                if (meeting.selected_time) {
                    setSelectedTime(meeting.selected_time); // 💡 store scheduled time like "2025-08-01 14:00"
                }
            }

            setParticipants(participantsData);
            setBestSlots(bestSlotsData);
        };

        fetchAllData();
    }, [meetingId]);


    const handleSchedule = async (date: string, time: string) => {
        const success = await scheduleMeetingTime(meetingId!, date, time);

        if (!success) {
            alert('Failed to schedule meeting time');
            return;
        }


        const startDateTime = toISODateTime(date, time)
        const durationMs = parseCustomDuration(meetingDuration)

        const endDateTime = new Date(new Date(startDateTime).getTime() + durationMs).toISOString()

        try {
            await googleCalendar.createEvent('primary', {
                summary: meetingTitle,
                description: meetingDescription,
                location: meetingLocation,
                start: {
                    dateTime: startDateTime,
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                },
                end: {
                    dateTime: endDateTime,
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                },
                attendees: participants.map(p => ({
                    email: p.email,
                    displayName: p.name,
                    responseStatus: 'needsAction'
                })),
            });

            alert('Meeting scheduled and added to your calendar!');
        } catch (error) {
            alert('Meeting scheduled, but failed to create calendar event');
            console.error(error);
        }
    };

    const maxCount = Math.max(...bestSlots.map(s => s.count))


    return (
        <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm p-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{meetingTitle}</h1>
                    <p className="text-gray-600">{meetingDescription}</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Best Time Slots */}
                    <div className="lg:col-span-2">
                        <h2 className="text-xl font-semibold text-gray-900 mb-6">Best Available Times</h2>
                        <div className="space-y-4">
                            {bestSlots.map((slot) => (
                                <div key={slot.id} className="border border-gray-200 rounded-lg p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <div className="text-lg font-semibold text-gray-900">
                                                {new Date(slot.date).toLocaleDateString('en-US', {
                                                    weekday: 'long',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </div>
                                            <div className="text-gray-600">{slot.time}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-green-600">
                                                {slot.count}/{participants.length}
                                            </div>
                                            <div className="text-sm text-gray-500">available</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center flex-wrap gap-2">
                                        {participants.map(p => (
                                            <div
                                                key={p.email}
                                                className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${p.availability[slot.date]?.includes(slot.time)
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                    }`}
                                            >
                                                <span>{p.name.split(' ')[0]}</span>
                                                {p.availability[slot.date]?.includes(slot.time) ? (
                                                    <CheckCircle className="w-3 h-3" />
                                                ) : (
                                                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* {index === 0 && slot.count === participants.length && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <button
                                                onClick={() => handleSchedule(slot.date, slot.time)}
                                                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                                            >
                                                Schedule This Time
                                            </button>
                                        </div>
                                    )} */}

                                    {slot.count === maxCount && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            {selectedTime &&
                                                new Date(selectedTime).getTime() === new Date(`${slot.date}T${slot.time}`).getTime() ? (

                                                <div className="w-full text-center text-green-600 font-semibold py-2">
                                                    ✅ Scheduled
                                                </div>
                                            ) : !selectedTime ? (
                                                <button
                                                    onClick={() => handleSchedule(slot.date, slot.time)}
                                                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                                                >
                                                    Schedule This Time
                                                </button>
                                            ) : null}
                                        </div>
                                    )}


                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Participants */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-6">
                            Participants ({participants.length})
                        </h2>
                        <div className="space-y-4">
                            {participants.map(p => (
                                <div key={p.email} className="p-4 border border-gray-200 rounded-lg">
                                    <div className="font-medium text-gray-900">{p.name}</div>
                                    <div className="text-sm text-gray-500">{p.email}</div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                                <Link className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium text-blue-900">Share Link</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="text"
                                    value={shareLink}
                                    readOnly
                                    className="flex-1 px-2 py-1 text-xs border border-blue-200 rounded bg-white"
                                />
                                <button
                                    onClick={handleCopy}
                                    className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                                >
                                    Copy
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
