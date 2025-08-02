import React from 'react'
import { Calendar, Users, Settings, LogOut, Heart } from 'lucide-react'
import { PageType } from '../App'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

type ExtendedPageType = PageType | 'moodboard'

interface NavigationProps {
  currentPage: ExtendedPageType
  onPageChange: (page: ExtendedPageType) => void
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange }) => {
  const { user, signOut } = useAuth()
  // const location = useLocation()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  const navItems: { id: ExtendedPageType; label: string; icon: React.ElementType, route: string }[] = [
    { id: 'calendar', label: 'Calendar', icon: Calendar, route: '/calendar' },
    { id: 'meetup', label: 'Meet Up When', icon: Users, route: '/meetups' },
    { id: 'moodboard', label: 'Mood Board', icon: Heart, route: '/moodboard' },
    { id: 'settings', label: 'Settings', icon: Settings, route: '/settings' },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-blue-900/80 backdrop-blur-md border-b border-blue-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-medium text-white">Sigma</span>
              <span className="text-blue-300 ml-2">Calendar</span>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map(({ id, label, icon: Icon, route }) => (
              <Link
                key={id}
                to={route}
                onClick={() => onPageChange(id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${currentPage === id
                  ? 'bg-blue-600 text-white'
                  : 'text-blue-200 hover:text-white hover:bg-blue-800/50'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-3">
                {user.picture && (
                  <img
                    src={user.picture}
                    alt={user.name || 'User'}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <div className="hidden lg:block">
                  <div className="text-sm font-medium text-white">
                    {user.name || 'Anonymous'}
                  </div>
                  <div className="text-xs text-blue-300">{user.email}</div>
                </div>
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="p-2 text-blue-200 hover:text-white hover:bg-blue-800/50 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navigation
