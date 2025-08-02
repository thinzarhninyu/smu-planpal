import { GoogleCalendarEvent, GoogleCalendar, GoogleTask } from '../types/google'
import { googleAuth } from './googleAuth'

class GoogleCalendarService {
  async getCalendars(): Promise<GoogleCalendar[]> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.calendar.calendarList.list()
      return response.result.items || []
    } catch (error) {
      console.error('Error fetching calendars:', error)
      throw error
    }
  }

  async getEvents(calendarId: string = 'primary', timeMin?: string, timeMax?: string): Promise<GoogleCalendarEvent[]> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.calendar.events.list({
        calendarId,
        timeMin: timeMin || new Date().toISOString(),
        timeMax: timeMax || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        showDeleted: false,
        singleEvents: true,
        orderBy: 'startTime'
      })
      
      return response.result.items || []
    } catch (error) {
      console.error('Error fetching events:', error)
      throw error
    }
  }

  async createEvent(calendarId: string = 'primary', event: Partial<GoogleCalendarEvent>): Promise<GoogleCalendarEvent> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.calendar.events.insert({
        calendarId,
        resource: event
      })
      
      return response.result
    } catch (error) {
      console.error('Error creating event:', error)
      throw error
    }
  }

  async updateEvent(calendarId: string = 'primary', eventId: string, event: Partial<GoogleCalendarEvent>): Promise<GoogleCalendarEvent> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.calendar.events.update({
        calendarId,
        eventId,
        resource: event
      })
      
      return response.result
    } catch (error) {
      console.error('Error updating event:', error)
      throw error
    }
  }

  async deleteEvent(calendarId: string = 'primary', eventId: string): Promise<void> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      await window.gapi.client.calendar.events.delete({
        calendarId,
        eventId
      })
    } catch (error) {
      console.error('Error deleting event:', error)
      throw error
    }
  }

  async getTasks(taskListId: string = '@default'): Promise<GoogleTask[]> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.tasks.tasks.list({
        tasklist: taskListId,
        showCompleted: true,
        showDeleted: false
      })
      
      return response.result.items || []
    } catch (error) {
      console.error('Error fetching tasks:', error)
      throw error
    }
  }

  async createTask(taskListId: string = '@default', task: Partial<GoogleTask>): Promise<GoogleTask> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.tasks.tasks.insert({
        tasklist: taskListId,
        resource: task
      })
      
      return response.result
    } catch (error) {
      console.error('Error creating task:', error)
      throw error
    }
  }

  async updateTask(taskListId: string = '@default', taskId: string, task: Partial<GoogleTask>): Promise<GoogleTask> {
    if (!googleAuth.isSignedIn()) {
      throw new Error('User not authenticated')
    }

    try {
      const response = await window.gapi.client.tasks.tasks.update({
        tasklist: taskListId,
        task: taskId,
        resource: task
      })
      
      return response.result
    } catch (error) {
      console.error('Error updating task:', error)
      throw error
    }
  }
}

export const googleCalendar = new GoogleCalendarService()
