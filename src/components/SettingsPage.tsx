import React, { useState } from 'react'
import { User, Bell, Shield, Calendar, Palette, Globe, Save, Camera, Mail, Phone } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const SettingsPage: React.FC = () => {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'privacy' | 'calendar' | 'appearance'>('profile')
  const [isLoading, setIsLoading] = useState(false)

  // Settings state
  const [settings, setSettings] = useState({
    notifications: {
      emailReminders: true,
      pushNotifications: true,
      weeklyDigest: false,
      eventUpdates: true,
      taskDeadlines: true,
    },
    privacy: {
      shareCalendar: false,
      showBusyTime: true,
      allowMeetingRequests: true,
      publicProfile: false,
    },
    calendar: {
      defaultView: 'monthly',
      weekStartsOn: 'sunday',
      timeFormat: '12hour',
      timezone: 'America/New_York',
      workingHours: {
        start: '09:00',
        end: '17:00',
      },
    },
    appearance: {
      theme: 'light',
      colorScheme: 'blue',
      compactView: false,
      showWeekends: true,
    },
  })

  const handleSave = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    alert('Settings saved successfully!')
  }

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <img
                  src={user?.picture || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face&auto=format'}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover"
                />
                <button className="absolute bottom-0 right-0 bg-[#424ec3] text-white p-2 rounded-full hover:bg-[#5563ee] transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-medium text-[#0f0f17]">{user?.name}</h3>
                <p className="text-[#8a93e8]">{user?.email}</p>
                <p className="text-sm text-[#8a93e8] mt-1">Connected via Google Account</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={user?.given_name || ''}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={user?.family_name || ''}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Email Address
                </label>
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5 text-[#424ec3]" />
                  <input
                    type="email"
                    value={user?.email || ''}
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                    readOnly
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Phone Number
                </label>
                <div className="flex items-center space-x-2">
                  <Phone className="w-5 h-5 text-[#424ec3]" />
                  <input
                    type="tel"
                    placeholder="Add phone number"
                    className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17] placeholder-[#8a93e8]"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#424ec3]/10 border border-[#424ec3]/20 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 text-[#424ec3] mt-0.5">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium text-[#0f0f17]">Google Account Integration</h4>
                  <p className="text-sm text-[#8a93e8] mt-1">
                    Your profile information is synced with your Google account. Some fields cannot be edited here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'notifications':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Email Notifications</h3>
              <div className="space-y-4">
                {[
                  { key: 'emailReminders', label: 'Event reminders', description: 'Get email reminders before your events' },
                  { key: 'weeklyDigest', label: 'Weekly digest', description: 'Receive a summary of your upcoming week' },
                  { key: 'eventUpdates', label: 'Event updates', description: 'Notifications when events are changed or cancelled' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-[#0f0f17]">{item.label}</div>
                      <div className="text-sm text-[#8a93e8]">{item.description}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications[item.key as keyof typeof settings.notifications]}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            [item.key]: e.target.checked
                          }
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#424ec3]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#424ec3]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Push Notifications</h3>
              <div className="space-y-4">
                {[
                  { key: 'pushNotifications', label: 'Browser notifications', description: 'Show notifications in your browser' },
                  { key: 'taskDeadlines', label: 'Task deadlines', description: 'Remind me when tasks are due' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-[#0f0f17]">{item.label}</div>
                      <div className="text-sm text-[#8a93e8]">{item.description}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.notifications[item.key as keyof typeof settings.notifications]}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            [item.key]: e.target.checked
                          }
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#424ec3]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#424ec3]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'privacy':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Calendar Sharing</h3>
              <div className="space-y-4">
                {[
                  { key: 'shareCalendar', label: 'Share calendar publicly', description: 'Allow others to view your calendar' },
                  { key: 'showBusyTime', label: 'Show busy times', description: 'Others can see when you\'re busy but not event details' },
                  { key: 'allowMeetingRequests', label: 'Allow meeting requests', description: 'Let others send you meeting invitations' },
                  { key: 'publicProfile', label: 'Public profile', description: 'Make your profile visible to other users' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-[#0f0f17]">{item.label}</div>
                      <div className="text-sm text-[#8a93e8]">{item.description}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.privacy[item.key as keyof typeof settings.privacy]}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          privacy: {
                            ...prev.privacy,
                            [item.key]: e.target.checked
                          }
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#424ec3]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#424ec3]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Privacy Notice</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Your Google Calendar data is only accessed with your permission and is never shared with third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'calendar':
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Default View
                </label>
                <select
                  value={settings.calendar.defaultView}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    calendar: { ...prev.calendar, defaultView: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Week Starts On
                </label>
                <select
                  value={settings.calendar.weekStartsOn}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    calendar: { ...prev.calendar, weekStartsOn: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                >
                  <option value="sunday">Sunday</option>
                  <option value="monday">Monday</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Time Format
                </label>
                <select
                  value={settings.calendar.timeFormat}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    calendar: { ...prev.calendar, timeFormat: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                >
                  <option value="12hour">12 Hour (AM/PM)</option>
                  <option value="24hour">24 Hour</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                  Timezone
                </label>
                <select
                  value={settings.calendar.timezone}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    calendar: { ...prev.calendar, timezone: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                >
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Working Hours</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.calendar.workingHours.start}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      calendar: {
                        ...prev.calendar,
                        workingHours: { ...prev.calendar.workingHours, start: e.target.value }
                      }
                    }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0f0f17] mb-2">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={settings.calendar.workingHours.end}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      calendar: {
                        ...prev.calendar,
                        workingHours: { ...prev.calendar.workingHours, end: e.target.value }
                      }
                    }))}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#424ec3] focus:border-transparent text-[#0f0f17]"
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 'appearance':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Theme</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'light', label: 'Light', preview: 'bg-white border-2' },
                  { value: 'dark', label: 'Dark', preview: 'bg-gray-900 border-2' },
                  { value: 'auto', label: 'Auto', preview: 'bg-gradient-to-r from-white to-gray-900 border-2' },
                ].map(theme => (
                  <button
                    key={theme.value}
                    onClick={() => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, theme: theme.value }
                    }))}
                    className={`p-4 rounded-lg border-2 transition-colors ${
                      settings.appearance.theme === theme.value
                        ? 'border-[#424ec3] bg-[#424ec3]/10'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-full h-16 rounded ${theme.preview} mb-2`}></div>
                    <div className="font-medium text-[#0f0f17]">{theme.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Color Scheme</h3>
              <div className="grid grid-cols-4 gap-4">
                {[
                  { value: 'blue', color: 'bg-[#424ec3]' },
                  { value: 'green', color: 'bg-green-500' },
                  { value: 'purple', color: 'bg-purple-500' },
                  { value: 'red', color: 'bg-red-500' },
                ].map(scheme => (
                  <button
                    key={scheme.value}
                    onClick={() => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, colorScheme: scheme.value }
                    }))}
                    className={`p-4 rounded-lg border-2 transition-colors ${
                      settings.appearance.colorScheme === scheme.value
                        ? 'border-[#0f0f17]'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-full h-8 rounded ${scheme.color}`}></div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-[#0f0f17] mb-4">Display Options</h3>
              <div className="space-y-4">
                {[
                  { key: 'compactView', label: 'Compact view', description: 'Show more information in less space' },
                  { key: 'showWeekends', label: 'Show weekends', description: 'Display Saturday and Sunday in calendar views' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-[#0f0f17]">{item.label}</div>
                      <div className="text-sm text-[#8a93e8]">{item.description}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.appearance[item.key as keyof typeof settings.appearance] as boolean}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          appearance: {
                            ...prev.appearance,
                            [item.key]: e.target.checked
                          }
                        }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#424ec3]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#424ec3]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="pt-20 max-w-6xl mx-auto p-6 bg-[#f3f4f9] min-h-screen">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg">
        <div className="border-b border-gray-200">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-2xl font-bold text-[#0f0f17]">Settings</h1>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 text-red-500 hover:text-red-600 transition-colors font-medium"
            >
              Sign Out
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex space-x-8 px-6">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 pb-4 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-[#424ec3] text-[#424ec3]'
                      : 'border-transparent text-[#8a93e8] hover:text-[#0f0f17]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {renderTabContent()}
        </div>

        {/* Save Button */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="flex items-center space-x-2 px-6 py-2 bg-[#424ec3] text-white rounded-lg hover:bg-[#5563ee] transition-colors disabled:opacity-50 font-medium"
            >
              <Save className="w-4 h-4" />
              <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
