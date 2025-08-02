import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { createPollResponse } from '../actions/vote-timing'
import { useAuth } from '../contexts/AuthContext'
import { getUserIdByEmail } from '../actions/get-user'

type Meeting = {
    id: string
    title: string
    description: string
    location: string
}

type AvailableDate = {
    id: string
    date: string
    available_times: { id: string; time: string }[]
}

export default function PollPage() {
    const { pollCode } = useParams()
    const navigate = useNavigate()
      const { user } = useAuth()
    

    const [meeting, setMeeting] = useState<Meeting | null>(null)
    const [availableDates, setAvailableDates] = useState<AvailableDate[]>([])
    const [availability, setAvailability] = useState<{ [dateId: string]: { [time: string]: boolean } }>({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadPoll = async () => {
            if (!pollCode) return

            // Step 1: Fetch meeting using poll_code
            const { data: meetings, error: meetingError } = await supabase
                .from('meetings')
                .select('*')
                .eq('poll_code', pollCode)
                .limit(1)

            if (meetingError || !meetings || meetings.length === 0) {
                alert('Invalid poll link')
                navigate('/')
                return
            }

            const meeting = meetings[0]
            setMeeting(meeting)

            console.log(meeting)

            // Step 2: Fetch available dates + times
            const { data: dates } = await supabase
                .from('available_dates')
                .select('id, date, available_times(id, time)')
                .eq('meeting_id', meeting.id)

            setAvailableDates(dates || [])
            setLoading(false)
        }

        loadPoll()
    }, [pollCode, navigate])

    const toggleTime = (dateId: string, time: string) => {
        setAvailability(prev => {
            const current = prev[dateId] || {}
            return {
                ...prev,
                [dateId]: {
                    ...current,
                    [time]: !current[time],
                },
            }
        })
    }

    const handleSubmit = async () => {
        const dbUserId = await getUserIdByEmail(user.email)

        try {
            await createPollResponse({
                meetingId: meeting!.id,
                name: user.name,
                email: user.email,
                userId: dbUserId,
                availability,
            })
            alert('Thanks for voting!')
            // navigate('/')
        } catch (error) {
            console.error(error)
            alert('Failed to submit response.')
        }
    }

    if (loading) {
        return <div className="p-6 text-gray-600">Loading poll...</div>
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold mb-2">{meeting?.title}</h1>
            <p className="text-gray-600 mb-4">{meeting?.description}</p>
            <p className="text-gray-500 mb-6">Location: {meeting?.location}</p>

            {availableDates.map(date => (
                <div key={date.id} className="mb-6">
                    <h2 className="font-semibold text-lg mb-2">
                        {new Date(date.date).toLocaleDateString()}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {date.available_times.map(({ id, time }) => {
                            const isSelected = availability[date.id]?.[time] || false
                            return (
                                <button
                                    key={id}
                                    onClick={() => toggleTime(date.id, time)}
                                    className={`px-4 py-2 text-sm rounded border transition ${isSelected
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-100'
                                        }`}
                                >
                                    {time}
                                </button>
                            )
                        })}
                    </div>
                </div>
            ))}

            <div className="mt-8 space-y-4">
                {/* <input
                    type="text"
                    placeholder="Your Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full border px-4 py-2 rounded-lg"
                />
                <input
                    type="email"
                    placeholder="Your Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full border px-4 py-2 rounded-lg"
                /> */}
                <button
                    onClick={handleSubmit}
                    className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition"
                >
                    Submit Vote
                </button>
            </div>
        </div>
    )
}
