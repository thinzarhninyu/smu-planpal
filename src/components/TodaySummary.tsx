import React, { useState, useEffect } from 'react'
import { Cloud, Sun, CloudRain, Plus, Check, X, Smile, Meh, Frown, Heart, Zap, Coffee } from 'lucide-react'

interface TodoItem {
  id: string
  text: string
  completed: boolean
}

interface WeatherData {
  temperature: number
  condition: string
  icon: 'sun' | 'cloud' | 'rain'
  location: string
}

const TodaySummary: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [newTodo, setNewTodo] = useState('')
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [isLoadingWeather, setIsLoadingWeather] = useState(true)

  // Load todos from localStorage on component mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('sigma-todos')
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }

    const savedMood = localStorage.getItem('sigma-mood-' + new Date().toDateString())
    if (savedMood) {
      setSelectedMood(savedMood)
    }

    // Simulate weather API call (placeholder for Google Weather API)
    setTimeout(() => {
      setWeather({
        temperature: 28,
        condition: 'Partly Cloudy',
        icon: 'cloud',
        location: 'Singapore'
      })
      setIsLoadingWeather(false)
    }, 1000)
  }, [])

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem('sigma-todos', JSON.stringify(todos))
  }, [todos])

  // Save mood to localStorage whenever mood changes
  useEffect(() => {
    if (selectedMood) {
      localStorage.setItem('sigma-mood-' + new Date().toDateString(), selectedMood)
    }
  }, [selectedMood])

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem: TodoItem = {
        id: Date.now().toString(),
        text: newTodo.trim(),
        completed: false
      }
      setTodos([...todos, newTodoItem])
      setNewTodo('')
    }
  }

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo()
    }
  }

  const moods = [
    { id: 'excited', label: 'Excited', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-100' },
    { id: 'happy', label: 'Happy', icon: Smile, color: 'text-green-500', bg: 'bg-green-100' },
    { id: 'motivated', label: 'Motivated', icon: Heart, color: 'text-red-500', bg: 'bg-red-100' },
    { id: 'focused', label: 'Focused', icon: Coffee, color: 'text-blue-500', bg: 'bg-blue-100' },
    { id: 'neutral', label: 'Neutral', icon: Meh, color: 'text-gray-500', bg: 'bg-gray-100' },
    { id: 'tired', label: 'Tired', icon: Frown, color: 'text-purple-500', bg: 'bg-purple-100' },
  ]

  const getWeatherIcon = (icon: string) => {
    switch (icon) {
      case 'sun':
        return <Sun className="w-8 h-8 text-yellow-500" />
      case 'rain':
        return <CloudRain className="w-8 h-8 text-blue-500" />
      default:
        return <Cloud className="w-8 h-8 text-gray-500" />
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-[#424ec3] rounded-xl flex items-center justify-center shadow-md">
          <Sun className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-[#0f0f17]">Today Summary</h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Weather Section */}
        <div className="bg-[#f3f4f9] rounded-xl p-4">
          <h3 className="font-semibold text-[#0f0f17] mb-3 flex items-center space-x-2">
            <Cloud className="w-4 h-4 text-[#424ec3]" />
            <span>Weather</span>
          </h3>
          {isLoadingWeather ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#424ec3]"></div>
            </div>
          ) : weather ? (
            <div className="text-center space-y-2">
              {getWeatherIcon(weather.icon)}
              <div className="space-y-1">
                <div className="text-2xl font-bold text-[#0f0f17]">{weather.temperature}°C</div>
                <div className="text-sm text-[#8a93e8] font-medium">{weather.condition}</div>
                <div className="text-xs text-[#8a93e8]">{weather.location}</div>
              </div>
            </div>
          ) : (
            <div className="text-center text-[#8a93e8] py-4">
              <p className="text-sm">Weather unavailable</p>
            </div>
          )}
        </div>

        {/* Todo List Section */}
        <div className="bg-[#f3f4f9] rounded-xl p-4">
          <h3 className="font-semibold text-[#0f0f17] mb-3 flex items-center space-x-2">
            <Check className="w-4 h-4 text-[#424ec3]" />
            <span>Today's Tasks</span>
          </h3>
          
          <div className="space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a task..."
                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#424ec3] focus:border-transparent"
              />
              <button
                onClick={addTodo}
                className="px-3 py-2 bg-[#424ec3] text-white rounded-lg hover:bg-[#5563ee] transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {todos.map(todo => (
                <div key={todo.id} className="flex items-center space-x-2 group">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                      todo.completed
                        ? 'bg-[#424ec3] border-[#424ec3] text-white'
                        : 'border-gray-300 hover:border-[#424ec3]'
                    }`}
                  >
                    {todo.completed && <Check className="w-3 h-3" />}
                  </button>
                  <span className={`flex-1 text-sm ${
                    todo.completed 
                      ? 'line-through text-[#8a93e8]' 
                      : 'text-[#0f0f17]'
                  }`}>
                    {todo.text}
                  </span>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {todos.length === 0 && (
                <p className="text-[#8a93e8] text-sm text-center py-2">No tasks yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Vibe Check Section */}
        <div className="bg-[#f3f4f9] rounded-xl p-4">
          <h3 className="font-semibold text-[#0f0f17] mb-3 flex items-center space-x-2">
            <Heart className="w-4 h-4 text-[#424ec3]" />
            <span>Vibe Check</span>
          </h3>
          
          <div className="space-y-3">
            <p className="text-sm text-[#8a93e8] font-medium">How are you feeling today?</p>
            <div className="grid grid-cols-2 gap-2">
              {moods.map(mood => {
                const Icon = mood.icon
                const isSelected = selectedMood === mood.id
                
                return (
                  <button
                    key={mood.id}
                    onClick={() => setSelectedMood(mood.id)}
                    className={`p-2 rounded-lg transition-all text-center ${
                      isSelected
                        ? `${mood.bg} ${mood.color} ring-2 ring-[#424ec3] ring-opacity-50`
                        : 'bg-white hover:bg-gray-50 text-[#8a93e8]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mx-auto mb-1 ${isSelected ? mood.color : 'text-[#8a93e8]'}`} />
                    <span className="text-xs font-medium">{mood.label}</span>
                  </button>
                )
              })}
            </div>
            {selectedMood && (
              <div className="text-center">
                <p className="text-sm text-[#424ec3] font-medium">
                  Feeling {moods.find(m => m.id === selectedMood)?.label.toLowerCase()} today! 
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TodaySummary
