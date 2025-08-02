import React from 'react'
import { Calendar, Users, Settings, Heart } from 'lucide-react'
import { PageType } from '../App'

interface BottomNavigationProps {
  currentPage: PageType | 'moodboard'
  onPageChange: (page: PageType | 'moodboard') => void
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ currentPage, onPageChange }) => {
  const navItems = [
    { id: 'calendar' as const, label: 'Calendar', icon: Calendar },
    { id: 'meetup' as const, label: 'Meet Up', icon: Users },
    { id: 'moodboard' as const, label: 'Mood Board', icon: Heart },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg md:hidden">
      <div className="grid grid-cols-4">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`flex flex-col items-center justify-center py-3 px-2 transition-colors ${
                isActive
                  ? 'text-[#424ec3] bg-[#424ec3]/5'
                  : 'text-[#8a93e8] hover:text-[#424ec3] hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-[#424ec3]' : 'text-[#8a93e8]'}`} />
              <span className={`text-xs font-medium ${isActive ? 'text-[#424ec3]' : 'text-[#8a93e8]'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default BottomNavigation
