import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Plus, Clock, CheckSquare, Square, Eye, EyeOff, Users, Loader } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { googleCalendar } from '../services/googleCalendar'
import { GoogleCalendarEvent, GoogleCalendar, GoogleTask } from '../types/google'
import TodaySummary from './TodaySummary'

type ViewType = 'daily' | 'weekly' | 'monthly' | 'yearly'

// Memoized components for better performance
const TimeSlot = React.memo(({ slot }: { slot: { hour: number; time: string } }) => (
  <div className="h-16 border-b border-gray-200 flex items-start justify-end pr-2 pt-1">
    <span className="text-xs text-[#8a93e8] font-medium">{slot.time}</span>
  </div>
))

const EventCard = React.memo(({ event, position }: { event: GoogleCalendarEvent; position: { top: number; height: number } }) => (
  <div
    className="absolute left-2 right-2 bg-[#424ec3] text-white rounded-lg p-2 shadow-sm border-l-4 border-[#5563ee] z-10"
    style={{
      top: `${position.top}px`,
      height: `${position.height}px`,
      minHeight: '30px'
    }}
  >
    <div className="text-sm font-medium truncate">{event.summary}</div>
    <div className="text-xs opacity-90">
      {event.start.dateTime ? new Date(event.start.dateTime).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }) : 'All day'}
    </div>
    {event.location && (
      <div className="text-xs opacity-75 truncate">{event.location}</div>
    )}
  </div>
))

const WeeklyEventCard = React.memo(({ event, position }: { event: GoogleCalendarEvent; position: { top: number; height: number } }) => (
  <div
    className="absolute left-1 right-1 bg-[#424ec3] text-white rounded p-1 shadow-sm border-l-2 border-[#5563ee] z-10"
    style={{
      top: `${position.top}px`,
      height: `${position.height}px`,
      minHeight: '20px'
    }}
  >
    <div className="text-xs font-medium truncate">{event.summary}</div>
    {position.height > 30 && (
      <div className="text-xs opacity-90">
        {event.start.dateTime ? new Date(event.start.dateTime).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        }) : 'All day'}
      </div>
    )}
  </div>
))

const CalendarPage: React.FC = () => {
  const { user } = useAuth()
  const [currentView, setCurrentView] = useState<ViewType>('monthly')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Google Calendar data
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([])
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([])
  const [tasks, setTasks] = useState<GoogleTask[]>([])
  const [visibleCalendars, setVisibleCalendars] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (user) {
      loadCalendarData()
    }
  }, [user])

  const loadCalendarData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const calendarList = await googleCalendar.getCalendars()
      setCalendars(calendarList)
      
      const calendarIds = new Set(calendarList.map(cal => cal.id))
      setVisibleCalendars(calendarIds)

      const allEvents: GoogleCalendarEvent[] = []
      for (const calendar of calendarList) {
        try {
          const calendarEvents = await googleCalendar.getEvents(calendar.id)
          allEvents.push(...calendarEvents)
        } catch (error) {
          console.warn(`Failed to load events for calendar ${calendar.summary}:`, error)
        }
      }
      setEvents(allEvents)

      try {
        const taskList = await googleCalendar.getTasks()
        setTasks(taskList)
      } catch (error) {
        console.warn('Failed to load tasks:', error)
      }

    } catch (error) {
      console.error('Failed to load calendar data:', error)
      setError('Failed to load calendar data. Please try refreshing the page.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const toggleCalendarVisibility = useCallback((calendarId: string) => {
    setVisibleCalendars(prev => {
      const newSet = new Set(prev)
      if (newSet.has(calendarId)) {
        newSet.delete(calendarId)
      } else {
        newSet.add(calendarId)
      }
      return newSet
    })
  }, [])

  const toggleTask = useCallback(async (task: GoogleTask) => {
    try {
      const updatedTask = await googleCalendar.updateTask('@default', task.id, {
        ...task,
        status: task.status === 'completed' ? 'needsAction' : 'completed'
      })
      
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t))
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }, [])

  const visibleEvents = useMemo(() => {
    return events.filter(event => {
      const eventCalendar = calendars.find(cal => 
        event.organizer?.email === cal.id || 
        event.creator?.email === cal.id ||
        cal.id === 'primary'
      )
      return eventCalendar && visibleCalendars.has(eventCalendar.id)
    })
  }, [events, calendars, visibleCalendars])

  const getEventsForDate = useCallback((date: Date) => {
    return visibleEvents.filter(event => {
      const eventDate = event.start.dateTime 
        ? new Date(event.start.dateTime)
        : new Date(event.start.date!)
      return eventDate.toDateString() === date.toDateString()
    })
  }, [visibleEvents])

  const getDaysInMonth = useCallback((date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }, [])

  const getWeekDates = useCallback((date: Date) => {
    const week = []
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      week.push(day)
    }
    
    return week
  }, [])

  const navigateDate = useCallback((direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      switch (currentView) {
        case 'daily':
          newDate.setDate(prev.getDate() + (direction === 'next' ? 1 : -1))
          break
        case 'weekly':
          newDate.setDate(prev.getDate() + (direction === 'next' ? 7 : -7))
          break
        case 'monthly':
          newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1))
          break
        case 'yearly':
          newDate.setFullYear(prev.getFullYear() + (direction === 'next' ? 1 : -1))
          break
      }
      return newDate
    })
  }, [currentView])

  const handleDateClick = useCallback((date: Date) => {
    setSelectedDate(date)
    setCurrentDate(date)
    setCurrentView('daily')
  }, [])

  const timeSlots = useMemo(() => {
    const slots = []
    for (let hour = 5; hour < 29; hour++) {
      const displayHour = hour >= 24 ? hour - 24 : hour
      const period = hour < 12 || hour >= 24 ? 'AM' : 'PM'
      const displayHour12 = displayHour === 0 ? 12 : displayHour > 12 ? displayHour - 12 : displayHour
      
      slots.push({
        hour: hour,
        time: `${displayHour12}:00 ${period}`
      })
    }
    return slots
  }, [])

  const getEventPosition = useCallback((event: GoogleCalendarEvent) => {
    if (!event.start.dateTime) return null
    
    const startTime = new Date(event.start.dateTime)
    const startHour = startTime.getHours()
    const startMinute = startTime.getMinutes()
    
    let relativeHour = startHour >= 5 ? startHour - 5 : startHour + 19
    const topPosition = (relativeHour * 60 + startMinute) * (64 / 60)
    
    let height = 60
    if (event.end.dateTime) {
      const endTime = new Date(event.end.dateTime)
      const durationMs = endTime.getTime() - startTime.getTime()
      const durationMinutes = durationMs / (1000 * 60)
      height = Math.max(30, (durationMinutes * 64) / 60)
    }
    
    return { top: topPosition, height }
  }, [])

  const getWeeklyEventPosition = useCallback((event: GoogleCalendarEvent) => {
    if (!event.start.dateTime) return null
    
    const startTime = new Date(event.start.dateTime)
    const startHour = startTime.getHours()
    const startMinute = startTime.getMinutes()
    
    let relativeHour = startHour >= 5 ? startHour - 5 : startHour + 19
    const topPosition = (relativeHour * 60 + startMinute) * (48 / 60) // Smaller height for weekly view
    
    let height = 45
    if (event.end.dateTime) {
      const endTime = new Date(event.end.dateTime)
      const durationMs = endTime.getTime() - startTime.getTime()
      const durationMinutes = durationMs / (1000 * 60)
      height = Math.max(20, (durationMinutes * 48) / 60)
    }
    
    return { top: topPosition, height }
  }, [])

  const renderCalendarView = () => {
    switch (currentView) {
      case 'daily':
        const dayEvents = visibleEvents.filter(event => {
          const eventDate = event.start.dateTime 
            ? new Date(event.start.dateTime)
            : new Date(event.start.date!)
          return eventDate.toDateString() === currentDate.toDateString()
        })

        return (
          <div className="space-y-6">
            {/* Today Summary - Only show for current date */}
            {currentDate.toDateString() === new Date().toDateString() && (
              <TodaySummary />
            )}
            
            <div>
              <h3 className="text-lg font-semibold text-[#0f0f17] mb-4">
                {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              
              <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex">
                  <div className="w-16 sm:w-20 bg-gray-50/80 backdrop-blur-sm border-r border-gray-200">
                    {timeSlots.map((slot) => (
                      <TimeSlot key={slot.hour} slot={slot} />
                    ))}
                  </div>
                  
                  <div className="flex-1 relative">
                    {timeSlots.map((slot) => (
                      <div key={slot.hour} className="h-16 border-b border-gray-100"></div>
                    ))}
                    
                    {dayEvents.map(event => {
                      const position = getEventPosition(event)
                      if (!position) return null
                      
                      return (
                        <EventCard key={event.id} event={event} position={position} />
                      )
                    })}
                    
                    {dayEvents.filter(event => !event.start.dateTime).map(event => (
                      <div key={event.id} className="absolute top-2 left-2 right-2 bg-[#8a93e8] text-white rounded-lg p-2 shadow-sm">
                        <div className="text-sm font-medium">{event.summary}</div>
                        <div className="text-xs opacity-90">All day</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      
      case 'weekly':
        const weekDates = getWeekDates(currentDate)
        
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#0f0f17]">
              Week of {weekDates[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </h3>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex">
                {/* Time column */}
                <div className="w-16 bg-gray-50/80 backdrop-blur-sm border-r border-gray-200">
                  {timeSlots.map((slot) => (
                    <div key={slot.hour} className="h-12 border-b border-gray-200 flex items-start justify-end pr-2 pt-1">
                      <span className="text-xs text-[#8a93e8] font-medium">{slot.time}</span>
                    </div>
                  ))}
                </div>
                
                {/* Day columns */}
                {weekDates.map((date, dayIndex) => {
                  const dayEvents = getEventsForDate(date)
                  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
                  const isToday = date.toDateString() === new Date().toDateString()
                  
                  return (
                    <div key={dayIndex} className="flex-1 border-r border-gray-200 last:border-r-0">
                      {/* Day header */}
                      <div className={`p-2 text-center border-b border-gray-200 ${isToday ? 'bg-[#424ec3] text-white' : 'bg-gray-50/80 backdrop-blur-sm'}`}>
                        <div className="text-xs font-medium">{dayName}</div>
                        <div className={`text-sm font-bold ${isToday ? 'text-white' : 'text-[#0f0f17]'}`}>
                          {date.getDate()}
                        </div>
                      </div>
                      
                      {/* Time slots */}
                      <div className="relative">
                        {timeSlots.map((slot) => (
                          <div key={slot.hour} className="h-12 border-b border-gray-100"></div>
                        ))}
                        
                        {/* Events */}
                        {dayEvents.map(event => {
                          const position = getWeeklyEventPosition(event)
                          if (!position) return null
                          
                          return (
                            <WeeklyEventCard key={event.id} event={event} position={position} />
                          )
                        })}
                        
                        {/* All day events */}
                        {dayEvents.filter(event => !event.start.dateTime).map((event, index) => (
                          <div 
                            key={event.id} 
                            className="absolute left-1 right-1 bg-[#8a93e8] text-white rounded p-1 shadow-sm"
                            style={{ top: `${2 + index * 22}px`, height: '20px' }}
                          >
                            <div className="text-xs font-medium truncate">{event.summary}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      
      case 'yearly':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#0f0f17]">{currentDate.getFullYear()}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="font-medium text-sm text-[#8a93e8] mb-2">
                    {new Date(currentDate.getFullYear(), i).toLocaleDateString('en-US', { month: 'long' })}
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-xs">
                    {getDaysInMonth(new Date(currentDate.getFullYear(), i)).map((date, index) => {
                      if (!date) return <div key={index} className="aspect-square"></div>

                      const dayEvents = getEventsForDate(date)
                      
                      return (
                        <div key={index} className="aspect-square relative">
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#8a93e8] hover:bg-gray-100/50 rounded transition-colors">
                            <span>{date.getDate()}</span>
                            {dayEvents.length > 0 && (
                              <div className="flex space-x-0.5 mt-0.5">
                                {dayEvents.slice(0, 3).map((_, eventIndex) => (
                                  <div key={eventIndex} className="w-1 h-1 bg-[#424ec3] rounded-full"></div>
                                ))}
                                {dayEvents.length > 3 && (
                                  <div className="w-1 h-1 bg-[#5563ee] rounded-full"></div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      
      default:
        return (
          <div className="space-y-4">
            {/* Compact monthly calendar - 50% width */}
            <div className="max-w-md mx-auto">
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-[#8a93e8]">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getDaysInMonth(currentDate).map((date, index) => {
                  if (!date) return <div key={index} className="aspect-square"></div>

                  const dayEvents = getEventsForDate(date)

                  return (
                    <div key={index} className="aspect-square">
                      <button
                        onClick={() => handleDateClick(date)}
                        className={`w-full h-full p-1 text-sm rounded-lg transition-colors font-medium ${
                          date.toDateString() === new Date().toDateString()
                            ? 'bg-[#424ec3] text-white shadow-md'
                            : date.toDateString() === selectedDate.toDateString()
                            ? 'bg-[#5563ee] text-white shadow-md'
                            : 'hover:bg-gray-100/50 text-[#0f0f17]'
                        }`}
                      >
                        <div>{date.getDate()}</div>
                        <div className="mt-1 space-y-1">
                          {dayEvents.slice(0, 2).map(event => (
                            <div key={event.id} className="w-1.5 h-1.5 rounded-full bg-[#5563ee] mx-auto"></div>
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#8a93e8] mx-auto"></div>
                          )}
                        </div>
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
    }
  }

  if (isLoading) {
    return (
      <div className="pt-16 pb-20 md:pb-6 max-w-7xl mx-auto p-4 sm:p-6 min-h-screen hue-motion-bg">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-3">
            <Loader className="w-6 h-6 animate-spin text-[#424ec3]" />
            <span className="text-[#8a93e8] font-medium">Loading your calendar...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pt-16 pb-20 md:pb-6 max-w-7xl mx-auto p-4 sm:p-6 min-h-screen hue-motion-bg">
        <div className="bg-red-50/90 backdrop-blur-sm border border-red-200 rounded-xl p-6">
          <div className="flex items-center space-x-2">
            <div className="text-red-600 font-medium">Error loading calendar</div>
          </div>
          <p className="text-red-500 mt-2">{error}</p>
          <button
            onClick={loadCalendarData}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-16 pb-20 md:pb-6 max-w-7xl mx-auto p-4 sm:p-6 min-h-screen hue-motion-bg">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border-b border-gray-200 space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl sm:text-2xl font-bold text-[#0f0f17]">
                  {currentView === 'yearly' 
                    ? currentDate.getFullYear()
                    : currentDate.toLocaleDateString('en-US', { 
                        month: 'long', 
                        year: 'numeric',
                        ...(currentView === 'daily' && { day: 'numeric', weekday: 'long' })
                      })
                  }
                </h2>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => navigateDate('prev')}
                    className="p-2 hover:bg-gray-100/50 rounded-lg transition-colors text-[#8a93e8]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => navigateDate('next')}
                    className="p-2 hover:bg-gray-100/50 rounded-lg transition-colors text-[#8a93e8]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-1 bg-gray-100/50 backdrop-blur-sm rounded-lg p-1">
                {(['daily', 'weekly', 'monthly', 'yearly'] as ViewType[]).map(view => (
                  <button
                    key={view}
                    onClick={() => setCurrentView(view)}
                    className={`px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                      currentView === view
                        ? 'bg-[#424ec3] text-white shadow-sm'
                        : 'text-[#8a93e8] hover:bg-gray-200/50'
                    }`}
                  >
                    {view.charAt(0).toUpperCase() + view.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-6">
              {renderCalendarView()}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-[#0f0f17]">My Calendars</h3>
              <button className="text-[#424ec3] hover:text-[#5563ee] transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {calendars.map(calendar => (
                <div key={calendar.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleCalendarVisibility(calendar.id)}
                      className="flex items-center space-x-2"
                    >
                      {visibleCalendars.has(calendar.id) ? (
                        <Eye className="w-4 h-4 text-[#424ec3]" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#8a93e8]" />
                      )}
                    </button>
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={calendar.backgroundColor ? { backgroundColor: calendar.backgroundColor } : { backgroundColor: '#424ec3' }}
                    ></div>
                    <div className="flex items-center space-x-2">
                      {calendar.primary ? (
                        <Calendar className="w-4 h-4 text-[#424ec3]" />
                      ) : (
                        <Users className="w-4 h-4 text-[#424ec3]" />
                      )}
                      <span className={`text-sm font-medium ${visibleCalendars.has(calendar.id) ? 'text-[#0f0f17]' : 'text-[#8a93e8]'}`}>
                        {calendar.summary}
                      </span>
                    </div>
                  </div>
                  {calendar.primary && (
                    <span className="text-xs text-[#424ec3] bg-[#424ec3]/10 px-2 py-1 rounded font-medium">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-[#0f0f17]">Google Tasks</h3>
              <button className="text-[#424ec3] hover:text-[#5563ee] transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {tasks.map(task => (
                <div key={task.id} className="flex items-start space-x-3 group">
                  <button
                    onClick={() => toggleTask(task)}
                    className="mt-0.5 flex-shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <CheckSquare className="w-5 h-5 text-green-500" />
                    ) : (
                      <Square className="w-5 h-5 text-[#424ec3] hover:text-[#5563ee]" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-[#8a93e8]' : 'text-[#0f0f17]'}`}>
                      {task.title}
                    </p>
                    {task.due && (
                      <div className="flex items-center space-x-1 mt-1">
                        <Clock className="w-3 h-3 text-[#424ec3]" />
                        <span className="text-xs text-[#8a93e8] font-medium">
                          {new Date(task.due).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {task.notes && (
                      <p className="text-xs text-[#8a93e8] mt-1">{task.notes}</p>
                    )}
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <p className="text-[#8a93e8] text-center py-4">No tasks found</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CalendarPage
