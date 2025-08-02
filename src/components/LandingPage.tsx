import React, { useState, useEffect, useRef } from 'react'
import { Calendar, Clock, Users, Zap, CheckCircle, Star, ArrowRight, Shield, Smartphone, Globe } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const LandingPage: React.FC = () => {
  const { signIn, isLoading } = useAuth()
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isScrolled, setIsScrolled] = useState(false)
  const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0)
  const [currentMonth, setCurrentMonth] = useState(0)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const features = [
    {
      icon: Zap,
      title: "Google Sync",
      description: "Seamlessly connect with your Google Calendar. All your events, meetings, and reminders in perfect sync.",
      color: "#424ec3"
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Share calendars, coordinate meetings, and keep your team aligned with powerful collaboration tools.",
      color: "#5563ee"
    },
    {
      icon: Clock,
      title: "Smart Scheduling",
      description: "Intelligent scheduling suggestions and time optimization to help you make the most of every day.",
      color: "#8a93e8"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your data is encrypted and secure. We never store your personal information without permission.",
      color: "#424ec3"
    },
    {
      icon: Smartphone,
      title: "Mobile Ready",
      description: "Access your calendar anywhere, anytime. Fully responsive design that works on all devices.",
      color: "#5563ee"
    },
    {
      icon: Globe,
      title: "Global Access",
      description: "Work across time zones with automatic timezone detection and smart scheduling suggestions.",
      color: "#8a93e8"
    }
  ]

  const months = ['January', 'February', 'March', 'April', 'May', 'June']

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (scrollTop / docHeight) * 100
      
      setScrollProgress(progress)
      setIsScrolled(scrollTop > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    const elements = document.querySelectorAll('.fade-in-element')
    elements.forEach((el) => observerRef.current?.observe(el))

    return () => observerRef.current?.disconnect()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeatureIndex((prev) => (prev + 1) % features.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [features.length])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMonth((prev) => (prev + 1) % months.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [months.length])

  const handleGoogleSignIn = async () => {
    try {
      await signIn()
    } catch (error: any) {
      console.error('Sign in failed:', error)
    }
  }

  return (
    <div className="min-h-screen hue-motion-bg relative overflow-hidden">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200/30 z-50">
        <div 
          className="h-full bg-gradient-to-r from-[#424ec3] to-[#5563ee] transition-all duration-300 ease-out"
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-out ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100/50' 
          : 'bg-transparent'
      }`}>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 sm:w-10 h-8 sm:h-10 bg-[#424ec3] rounded-xl flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105">
              <Calendar className="h-4 sm:h-6 w-4 sm:w-6 text-white" />
            </div>
            <div>
              <span className="text-lg sm:text-2xl font-bold text-[#0f0f17]">Sigma</span>
              <span className="text-sm sm:text-lg text-[#8a93e8] ml-2 font-medium">Calendar</span>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-[#8a93e8] hover:text-[#424ec3] transition-all duration-300 font-medium hover:scale-105">Features</a>
            <a href="#about" className="text-[#8a93e8] hover:text-[#424ec3] transition-all duration-300 font-medium hover:scale-105">About</a>
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="bg-[#424ec3] hover:bg-[#5563ee] text-white px-6 py-2.5 rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center space-x-2 shadow-md font-medium hover:scale-102 hover:shadow-glow"
            >
              <span>{isLoading ? 'Connecting...' : 'Sign In'}</span>
            </button>
          </div>
          <div className="md:hidden">
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="bg-[#424ec3] hover:bg-[#5563ee] text-white px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-50 text-sm font-medium hover:scale-102 hover:shadow-glow"
            >
              {isLoading ? 'Connecting...' : 'Sign In'}
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 pt-24 sm:pt-32">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 sm:space-y-8 text-center lg:text-left fade-in-element">
              <div className="space-y-4 sm:space-y-6">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-[#0f0f17] leading-tight">
                  Organize Your
                  <br />
                  <span className="text-[#424ec3] animate-gradient-text">Perfect Day</span>
                </h1>
                <p className="text-lg sm:text-xl text-[#8a93e8] leading-relaxed max-w-xl mx-auto lg:mx-0 font-medium">
                  Connect seamlessly with Google Calendar. Collaborate effortlessly. Experience productivity redefined with elegant simplicity.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="group bg-white/80 backdrop-blur-md text-[#0f0f17] px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:shadow-glow transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-3 shadow-md border border-white/50 font-semibold hover:scale-102 hover:bg-[#5563ee] hover:text-white glassmorphism"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>{isLoading ? 'Connecting...' : 'Continue with Google'}</span>
                  {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-2 sm:space-y-0 sm:space-x-8 text-[#8a93e8] text-sm font-medium">
                <div className="flex items-center space-x-2 animate-pulse-dot">
                  <div className="w-2 h-2 bg-[#424ec3] rounded-full animate-pulse"></div>
                  <span>Free to use</span>
                </div>
                <div className="flex items-center space-x-2 animate-pulse-dot" style={{ animationDelay: '1s' }}>
                  <div className="w-2 h-2 bg-[#424ec3] rounded-full animate-pulse"></div>
                  <span>Secure sync</span>
                </div>
                <div className="flex items-center space-x-2 animate-pulse-dot" style={{ animationDelay: '2s' }}>
                  <div className="w-2 h-2 bg-[#424ec3] rounded-full animate-pulse"></div>
                  <span>Real-time updates</span>
                </div>
              </div>
            </div>

            <div className="relative mt-8 lg:mt-0 fade-in-element">
              <div className="glassmorphism rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-xl border border-white/30 hover:shadow-2xl transition-all duration-500 hover:scale-105 tilt-card">
                {/* Calendar Demo */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#0f0f17] text-lg">{months[currentMonth]} 2024</h3>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-[#424ec3] rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-[#5563ee] rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                      <div className="w-2 h-2 bg-[#8a93e8] rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-2 text-center text-sm">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                      <div key={i} className="font-medium text-[#8a93e8] py-2">{day}</div>
                    ))}
                    {Array.from({ length: 35 }, (_, i) => (
                      <div key={i} className="py-2 text-[#0f0f17] hover:bg-[#424ec3] hover:text-white rounded-lg transition-all duration-200 cursor-pointer relative">
                        {i + 1 <= 30 ? i + 1 : ''}
                        {(i + 1) % 7 === 0 && i < 28 && (
                          <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#424ec3] rounded-full animate-pulse"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop&crop=entropy&auto=format"
                  alt="Modern workspace with calendar planning"
                  className="w-full h-48 sm:h-64 object-cover rounded-xl sm:rounded-2xl"
                />
              </div>
              <div className="absolute -top-3 sm:-top-6 -right-3 sm:-right-6 w-16 sm:w-24 h-16 sm:h-24 bg-[#424ec3]/10 rounded-full blur-xl animate-float"></div>
              <div className="absolute -bottom-3 sm:-bottom-6 -left-3 sm:-left-6 w-20 sm:w-32 h-20 sm:h-32 bg-[#5563ee]/10 rounded-full blur-xl animate-float-delayed"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Carousel Section */}
      <section id="features" className="px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-12 sm:mb-16 fade-in-element">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0f0f17]">Powerful Features</h2>
            <p className="text-lg sm:text-xl text-[#8a93e8] max-w-2xl mx-auto font-medium">
              Everything you need to manage your time effectively
            </p>
          </div>

          {/* Auto-rotating Feature Carousel */}
          <div className="relative overflow-hidden rounded-3xl mb-16">
            <div 
              className="flex transition-transform duration-1000 ease-in-out"
              style={{ transform: `translateX(-${currentFeatureIndex * 100}%)` }}
            >
              {features.map((feature, index) => {
                const IconComponent = feature.icon
                return (
                  <div key={index} className="w-full flex-shrink-0">
                    <div className="glassmorphism rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl border border-white/30 mx-4 hover:shadow-2xl transition-all duration-500 tilt-card">
                      <div className="flex flex-col sm:flex-row items-center space-y-6 sm:space-y-0 sm:space-x-8">
                        <div 
                          className="w-20 sm:w-24 h-20 sm:h-24 rounded-2xl flex items-center justify-center shadow-lg"
                          style={{ backgroundColor: feature.color }}
                        >
                          <IconComponent className="w-10 sm:w-12 h-10 sm:h-12 text-white" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                          <h3 className="text-2xl sm:text-3xl font-bold text-[#0f0f17] mb-4">{feature.title}</h3>
                          <p className="text-lg text-[#8a93e8] leading-relaxed font-medium">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {/* Carousel Indicators */}
            <div className="flex justify-center space-x-2 mt-8">
              {features.map((_, index) => (
                <button
                  key={index}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentFeatureIndex 
                      ? 'bg-[#424ec3] scale-125' 
                      : 'bg-[#8a93e8]/30 hover:bg-[#8a93e8]/50'
                  }`}
                  onClick={() => setCurrentFeatureIndex(index)}
                />
              ))}
            </div>
          </div>

          {/* Static Feature Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#424ec3] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Zap className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Google Sync</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Seamlessly connect with your Google Calendar. All your events, meetings, and reminders in perfect sync.
              </p>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#5563ee] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Users className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Team Collaboration</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Share calendars, coordinate meetings, and keep your team aligned with powerful collaboration tools.
              </p>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element sm:col-span-2 lg:col-span-1">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#8a93e8] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Clock className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Smart Scheduling</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Intelligent scheduling suggestions and time optimization to help you make the most of every day.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Features */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#424ec3] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Shield className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Secure & Private</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Your data is encrypted and secure. We never store your personal information without permission.
              </p>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#5563ee] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Smartphone className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Mobile Ready</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Access your calendar anywhere, anytime. Fully responsive design that works on all devices.
              </p>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element sm:col-span-2 lg:col-span-1">
              <div className="w-12 sm:w-16 h-12 sm:h-16 bg-[#8a93e8] rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-md">
                <Globe className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#0f0f17] mb-3 sm:mb-4">Global Access</h3>
              <p className="text-[#8a93e8] leading-relaxed font-medium text-sm sm:text-base">
                Work across time zones with automatic timezone detection and smart scheduling suggestions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="space-y-4 mb-12 sm:mb-16 fade-in-element">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0f0f17]">Loved by Users</h2>
            <p className="text-[#8a93e8] text-lg font-medium">See what people are saying about Sigma Calendar</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="flex items-center justify-center mb-4 sm:mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 sm:w-5 h-4 sm:h-5 text-[#424ec3] fill-current animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
              <p className="text-[#0f0f17] mb-4 sm:mb-6 leading-relaxed font-medium text-sm sm:text-base">
                "Sigma Calendar transformed how I manage my time. The Google sync is flawless and the interface is beautifully clean."
              </p>
              <div className="flex items-center justify-center space-x-3 sm:space-x-4">
                <img 
                  src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face&auto=format"
                  alt="Sarah"
                  className="w-10 sm:w-12 h-10 sm:h-12 rounded-full shadow-md hover:scale-110 transition-transform duration-300"
                />
                <div className="text-left">
                  <div className="font-bold text-[#0f0f17] text-sm sm:text-base">Sarah Chen</div>
                  <div className="text-xs sm:text-sm text-[#8a93e8] font-medium">Product Manager</div>
                </div>
              </div>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element">
              <div className="flex items-center justify-center mb-4 sm:mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 sm:w-5 h-4 sm:h-5 text-[#424ec3] fill-current animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
              <p className="text-[#0f0f17] mb-4 sm:mb-6 leading-relaxed font-medium text-sm sm:text-base">
                "Finally, a calendar app that gets out of your way. Elegant design meets powerful functionality."
              </p>
              <div className="flex items-center justify-center space-x-3 sm:space-x-4">
                <img 
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face&auto=format"
                  alt="Mike"
                  className="w-10 sm:w-12 h-10 sm:h-12 rounded-full shadow-md hover:scale-110 transition-transform duration-300"
                />
                <div className="text-left">
                  <div className="font-bold text-[#0f0f17] text-sm sm:text-base">Mike Rodriguez</div>
                  <div className="text-xs sm:text-sm text-[#8a93e8] font-medium">Software Engineer</div>
                </div>
              </div>
            </div>

            <div className="glassmorphism rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border border-white/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-2 tilt-card fade-in-element sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-center mb-4 sm:mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 sm:w-5 h-4 sm:h-5 text-[#424ec3] fill-current animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
              <p className="text-[#0f0f17] mb-4 sm:mb-6 leading-relaxed font-medium text-sm sm:text-base">
                "The team collaboration features are incredible. We've never been more organized and productive."
              </p>
              <div className="flex items-center justify-center space-x-3 sm:space-x-4">
                <img 
                  src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face&auto=format"
                  alt="Emily"
                  className="w-10 sm:w-12 h-10 sm:h-12 rounded-full shadow-md hover:scale-110 transition-transform duration-300"
                />
                <div className="text-left">
                  <div className="font-bold text-[#0f0f17] text-sm sm:text-base">Emily Taylor</div>
                  <div className="text-xs sm:text-sm text-[#8a93e8] font-medium">Design Lead</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 sm:px-6 py-12 sm:py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glassmorphism rounded-2xl sm:rounded-3xl p-8 sm:p-12 shadow-xl border border-white/30 hover:shadow-2xl transition-all duration-500 tilt-card fade-in-element">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6 text-[#0f0f17]">Ready to get started?</h2>
            <p className="text-lg sm:text-xl mb-8 sm:mb-10 text-[#8a93e8] font-medium">
              Connect your Google Calendar and experience the future of time management.
            </p>
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="bg-[#424ec3] text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl hover:bg-[#5563ee] transition-all duration-300 disabled:opacity-50 text-base sm:text-lg font-bold shadow-lg hover:shadow-glow hover:scale-102"
            >
              {isLoading ? 'Connecting...' : 'Get Started Free'}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 sm:px-6 py-8 sm:py-12 bg-white/80 backdrop-blur-md border-t border-gray-100/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="w-6 sm:w-8 h-6 sm:h-8 bg-[#424ec3] rounded-xl flex items-center justify-center shadow-md hover:scale-105 transition-transform duration-300">
                <Calendar className="h-4 sm:h-5 w-4 sm:w-5 text-white" />
              </div>
              <div>
                <span className="text-base sm:text-lg font-bold text-[#0f0f17]">Sigma</span>
                <span className="text-[#8a93e8] ml-2 font-medium text-sm sm:text-base">Calendar</span>
              </div>
            </div>
            <div className="text-[#8a93e8] text-xs sm:text-sm font-medium">
              © 2024 Built with ChatAndBuild
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
