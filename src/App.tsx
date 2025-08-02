import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

import LandingPage from './components/LandingPage'
import Navigation from './components/Navigation'
import BottomNavigation from './components/BottomNavigation'
import CalendarPage from './components/CalendarPage'
import MeetUpWhenPage from './components/MeetUpWhenPage'
import MoodBoardPage from './components/MoodBoardPage'
import SettingsPage from './components/SettingsPage'
import PollPage from './pages/Vote'

import { Loader } from 'lucide-react'
import MeetingResults from './pages/MeetingResult'
import UserMeetings from './pages/Meetings'

export type PageType = 'calendar' | 'meetup' | 'moodboard' | 'settings'

type AuthenticatedAppProps = {
  currentPage: PageType
  setCurrentPage: (page: PageType) => void
}

function AuthenticatedApp({ currentPage, setCurrentPage }: AuthenticatedAppProps) {
  return (
    <>
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="pt-16 pb-20">
        <Routes>
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/meetup" element={<MeetUpWhenPage />} />
          <Route path="/moodboard" element={<MoodBoardPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/meetup/:meetingId" element={<MeetingResults />} />
          <Route path="/meet/:pollCode" element={<PollPage />} />
          <Route path="/meetups" element={<UserMeetings />} />

        </Routes>
      </main>
      <BottomNavigation currentPage={currentPage} onPageChange={setCurrentPage} />
    </>
  )
}

function ProtectedRoutes() {
  const { user, isLoading } = useAuth()
  const [currentPage, setCurrentPage] = useState<PageType>('calendar')

  if (isLoading) {
    return (
      <div className="min-h-screen hue-motion-bg flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LandingPage />
  }

  return (
    <AuthenticatedApp currentPage={currentPage} setCurrentPage={setCurrentPage} />
  )
}

function AppRouter() {
  return (
    <Routes>
      {/* Public route */}
      {/* <Route path="/meet/:pollCode" element={<PollPage />} /> */}

      {/* Protected app routes */}
      <Route path="/" element={<Navigate to="/calendar" />} />
      <Route path="*" element={<ProtectedRoutes />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRouter />
      </Router>
    </AuthProvider>
  )
}

export default App
