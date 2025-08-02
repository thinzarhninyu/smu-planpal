import React, { useEffect, useState } from 'react'
import { Calendar, Clock, Users, Plus, Copy, Link, CheckCircle, MapPin } from 'lucide-react'
import { createMeeting } from '../actions/create-meeting'
import { BASE_URL } from '../lib/const'
import { useAuth } from '../contexts/AuthContext'
import { getUserIdByEmail } from '../actions/get-user'
import { getBestTimeSlotsForMeeting } from '../actions/get-best-meeting-slots'
import { getParticipantsForMeeting } from '../actions/get-participants'
import { scheduleMeetingTime } from '../actions/schedule-meeting'
import { useNavigate } from 'react-router-dom'

interface Participant {
  // id: string
  name: string
  email: string
  // avatar: string
  // availability: { [key: string]: boolean }
  availability: {
    [date: string]: string[] // e.g., "2025-08-01": ["09:00", "14:00"]
  }
}

const MeetUpWhenPage: React.FC = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [step, setStep] = useState<'create' | 'share' | 'results'>('create')
  const [pollCode, setPollCode] = useState('')
  const [meetingId, setMeetingId] = useState('')
  const [meetingTitle, setMeetingTitle] = useState('')
  const [meetingDescription, setMeetingDescription] = useState('')
  const [meetingLocation, setMeetingLocation] = useState('')
  const [duration, setDuration] = useState(60)
  const [selectedDates, setSelectedDates] = useState<string[]>([])
  const [selectedDatesWithTimes, setSelectedDatesWithTimes] = useState<{
    [date: string]: string[];
  }>({});
  const [participants, setParticipants] = useState<Participant[]>([])
  const [dataFetched, setDataFetched] = useState(false)

  const [shareLink, setShareLink] = useState('')
  const [bestSlots, setBestSlots] = useState<{
    id: string // available_time.id
    date: string
    time: string
    count: number
  }[]>([])

  const handleDateToggle = (date: string) => {
    setSelectedDatesWithTimes(prev => {
      const exists = !!prev[date];
      if (exists) {
        const updated = { ...prev };
        delete updated[date];
        return updated;
      } else {
        return { ...prev, [date]: ['09:00', '10:00', '14:00'] }; // default times
      }
    });
  };

  const handleCreateMeeting = async () => {
    const generatedCode = `${Math.random().toString(36).substr(2, 9)}`
    const generatedLink = `${BASE_URL}/meet/${generatedCode}`
    setShareLink(generatedLink)
    setPollCode(generatedCode)

    if (!user) return

    const userId = await getUserIdByEmail(user.email)
    if (!userId) {
      console.error('No user ID found')
      return
    }

    const possibleDates = Object.entries(selectedDatesWithTimes).map(([date, times]) => ({
      date,
      times,
    }))

    try {
      const result = await createMeeting({
        userId,
        title: meetingTitle,
        description: meetingDescription,
        location: meetingLocation,
        duration,
        possibleDates,
        pollLink: generatedCode,
      })

      setMeetingId(result?.id)
      setStep('share')
    } catch (error) {
      console.error('Failed to create meeting:', error)
      alert('There was an error creating the meeting.')
    }
  }


  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink)
    alert('Link copied to clipboard!')
  }

  const generateFullDayTimes = () => {
    const times: string[] = []
    for (let hour = 0; hour < 24; hour++) {
      times.push(`${String(hour).padStart(2, '0')}:00`)
      times.push(`${String(hour).padStart(2, '0')}:30`)
    }
    return times
  }

  const allTimes = generateFullDayTimes()

  // Inside your component:
  useEffect(() => {
    const loadData = async () => {
      if (step === 'results' && meetingId && !dataFetched) {
        const participants = await getParticipantsForMeeting(meetingId)
        const slots = await getBestTimeSlotsForMeeting(meetingId)

        setParticipants(participants)
        setBestSlots(slots)
        setDataFetched(true)

      }
    }

    loadData()
  }, [step, meetingId, dataFetched])


  console.log(participants)

  const renderCreateStep = () => (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create a Meeting Poll</h1>
          <p className="text-gray-600">Find the perfect time when everyone can meet</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Title *
            </label>
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="Team Standup Meeting"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={meetingDescription}
              onChange={(e) => setMeetingDescription(e.target.value)}
              placeholder="Weekly team sync to discuss progress and blockers"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  placeholder="Conference Room A or Zoom"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">
              Select Possible Dates *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 14 }, (_, i) => {
                const date = new Date()
                date.setDate(date.getDate() + i)
                const dateStr = date.toISOString().split('T')[0]
                const isSelected = selectedDates.includes(dateStr)

                return (
                  <button
                    key={dateStr}
                    onClick={() => handleDateToggle(dateStr)}
                    className={`p-4 rounded-lg border-2 transition-colors ${isSelected
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                  >
                    <div className="text-sm font-medium">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className="text-lg font-bold">
                      {date.getDate()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {date.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                  </button>
                )
              })}
            </div>
            {Object.entries(selectedDatesWithTimes).map(([date, times]) => (
              <div key={date} className="mt-4">
                <div className="font-medium text-gray-700 mb-2">
                  Select Times for {new Date(date).toLocaleDateString()}
                </div>
                <div className="flex flex-wrap gap-2">
                  {allTimes.map(time => {
                    const isSelected = times.includes(time)
                    return (
                      <button
                        key={time}
                        onClick={() => {
                          setSelectedDatesWithTimes(prev => {
                            const currentTimes = prev[date] || []
                            return {
                              ...prev,
                              [date]: isSelected
                                ? currentTimes.filter(t => t !== time)
                                : [...currentTimes, time],
                            }
                          })
                        }}
                        className={`px-3 py-2 rounded-md text-sm border transition ${isSelected
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
                          }`}
                      >
                        {time}
                      </button>
                    )
                  })}

                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-6">
            <button
              onClick={handleCreateMeeting}
              disabled={!meetingTitle || Object.keys(selectedDatesWithTimes).length === 0}
              className="flex items-center space-x-2 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              <span>Create Meeting Poll</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderShareStep = () => (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Meeting Poll Created!</h1>
          <p className="text-gray-600">Share this link with participants to collect their availability</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">{meetingTitle}</h2>
          {meetingDescription && (
            <p className="text-gray-600 mb-4">{meetingDescription}</p>
          )}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{duration} minutes</span>
            </div>
            {meetingLocation && (
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{meetingLocation}</span>
              </div>
            )}
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{selectedDates.length} possible dates</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share Link
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={shareLink}
                readOnly
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
              />
              <button
                onClick={copyShareLink}
                className="flex items-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-4">
            <button
             onClick={() => navigate(`/meetup/${meetingId}`)}
              className="flex items-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>View Results</span>
            </button>
            <button
              onClick={() => {
                setStep('create')
                setDataFetched(false)
              }}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Create Another Poll
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderResultsStep = () => {
    // fetchParticipants();
    // console.log(participants)
    // getBestTimeSlots();

    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{meetingTitle}</h1>
            <p className="text-gray-600">Meeting availability results</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Best Time Slots */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Best Available Times</h2>
              <div className="space-y-4">
                {bestSlots.map((slot, index) => (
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
                        <div className="text-gray-600">
                          {/* {slot.startTime} - {slot.endTime} */}
                          {slot.time}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">
                          {slot.count}/{participants.length}
                        </div>
                        <div className="text-sm text-gray-500">available</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {participants.map(participant => (
                        <div
                          key={participant.email}
                          className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${participant.availability[slot.date]?.includes(slot.time)
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                            }`}
                        >
                          {/* <img
                            src={participant.avatar}
                            alt={participant.name}
                            className="w-5 h-5 rounded-full"
                          /> */}
                          <span>{participant.name.split(' ')[0]}</span>
                          {participant.availability[slot.date]?.includes(slot.time) ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <div className="w-3 h-3 rounded-full bg-red-400"></div>
                          )}
                        </div>
                      ))}
                    </div>

                    {index === 0 && slot.count === participants.length && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                          onClick={async () => {
                            const success = await scheduleMeetingTime(meetingId, slot.date, slot.time)
                            if (success) {
                              alert('Meeting time successfully scheduled!')
                            } else {
                              alert('Failed to schedule the meeting.')
                            }
                          }}
                        >
                          Schedule This Time
                        </button>
                      </div>
                    )}

                    {/* {index === 0 && slot.count === participants.length && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors">
                          Schedule This Time
                        </button>
                      </div>
                    )} */}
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
                {participants.map(participant => (
                  <div key={participant.email} className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                    {/* <img
                      src={participant.avatar}
                      alt={participant.name}
                      className="w-10 h-10 rounded-full"
                    /> */}
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{participant.name}</div>
                      <div className="text-sm text-gray-500">{participant.email}</div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {Object.values(participant.availability).filter(Boolean).length}/{Object.keys(participant.availability).length}
                    </div>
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
                    onClick={copyShareLink}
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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {step === 'create' && renderCreateStep()}
      {step === 'share' && renderShareStep()}
      {step === 'results' && renderResultsStep()}
    </div>
  )
}

export default MeetUpWhenPage
