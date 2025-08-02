import React, { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { getMeetingsByUser } from '../actions/get-meetings-by-userid'
import { getUserIdByEmail } from '../actions/get-user'

interface Meeting {
    id: string
    title: string
    description: string
    created_at: string
}

export default function UserMeetings() {
    const [meetings, setMeetings] = useState<Meeting[]>([])
    const { user } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (!user) return


        const fetchMeetings = async () => {
            const dbUserId = await getUserIdByEmail(user.email)
            const data = await getMeetingsByUser(dbUserId)
            setMeetings(data)
        }

        fetchMeetings()
    }, [user])

    const handleClick = (meetingId: string) => {
        navigate(`/meetup/${meetingId}`)
    }

    const handleCreate = () => {
        navigate('/meetup')
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">Your Meetings</h1>
                <button
                    onClick={handleCreate}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                >
                    + Create Meetup
                </button>
            </div>

            {meetings.length === 0 ? (
                <p className="text-gray-500">No meetings created yet.</p>
            ) : (
                <ul className="space-y-4">
                    {meetings.map(meeting => (
                        <li
                            key={meeting.id}
                            onClick={() => handleClick(meeting.id)}
                            className="cursor-pointer border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                        >
                            <h2 className="text-lg font-semibold text-gray-800">{meeting.title}</h2>
                            <p className="text-sm text-gray-600">{meeting.description}</p>
                            <p className="text-xs text-gray-400 mt-1">
                                Created at {new Date(meeting.created_at).toLocaleString()}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
