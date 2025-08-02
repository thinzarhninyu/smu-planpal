import React from 'react'
import { Heart, Quote, Target, Star, BookOpen, Code, ExternalLink, ArrowRight } from 'lucide-react'
import PinterestWidget from './PinterestWidget'

const MoodBoardPage: React.FC = () => {
  const inspirationalQuotes = [
    {
      id: '1',
      text: 'The future belongs to those who learn more skills and combine them in creative ways.',
      author: 'Robert Greene'
    },
    {
      id: '2', 
      text: 'Every expert was once a beginner. Every pro was once an amateur.',
      author: 'Robin Sharma'
    }
  ]

  const resolutions = [
    {
      id: '1',
      title: 'Learn GitHub',
      description: 'Master version control and collaborative development',
      icon: Code,
      color: '#424ec3',
      resources: [
        {
          name: 'GitHub Learning Lab',
          url: 'https://lab.github.com/',
          type: 'Interactive Course'
        },
        {
          name: 'Git & GitHub - Coursera',
          url: 'https://www.coursera.org/learn/introduction-git-github',
          type: 'Online Course'
        },
        {
          name: 'Pro Git Book',
          url: 'https://git-scm.com/book',
          type: 'Free eBook'
        }
      ]
    },
    {
      id: '2',
      title: 'Read 20 Books',
      description: 'Expand knowledge through diverse reading',
      icon: BookOpen,
      color: '#5563ee',
      resources: [
        {
          name: 'Kindle Unlimited',
          url: 'https://www.amazon.com/kindle-dbs/hz/subscribe/ku',
          type: 'eBook Platform'
        },
        {
          name: 'Project Gutenberg',
          url: 'https://www.gutenberg.org/',
          type: 'Free eBooks'
        },
        {
          name: 'Goodreads',
          url: 'https://www.goodreads.com/',
          type: 'Reading Tracker'
        }
      ]
    }
  ]

  return (
    <div className="pt-16 pb-20 md:pb-6 max-w-7xl mx-auto p-4 sm:p-6 hue-motion-bg min-h-screen">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <div className="w-12 h-12 bg-[#424ec3] rounded-2xl flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0f0f17]">Vision Board 2025</h1>
          </div>
          <p className="text-lg text-[#8a93e8] max-w-2xl mx-auto font-medium">
            Visualize your dreams, manifest your goals, and create your future
          </p>
        </div>

        {/* Pinterest Board Widget Section */}
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-[#E60023] rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.372 0 12s5.373 12 12 12c6.628 0 12-5.372 12-12S18.628 0 12 0zm0 19c-.721 0-1.367-.366-1.748-.971L6.44 9.56c-.381-.605-.381-1.394 0-2l3.812-8.469C10.633.366 11.279 0 12 0s1.367.366 1.748.971l3.812 8.469c.381.605.381 1.394 0 2L13.748 18.03C13.367 18.634 12.721 19 12 19z"/>
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f0f17]">Sigma Resolutions</h2>
            </div>
            <p className="text-lg text-[#8a93e8] font-medium">
              Curated inspiration from Pinterest to fuel your 2025 journey
            </p>
          </div>

          {/* Pinterest Widget */}
          <PinterestWidget
            boardUrl="https://www.pinterest.com/Amethyst_UwU/sigmaresolutions/"
            columns={3}
            boardWidth={900}
            boardHeight={600}
            className="w-full max-w-5xl mx-auto"
          />

          {/* First Quote */}
          <div className="flex justify-center">
            <div className="max-w-4xl mx-auto text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-[#5563ee] rounded-xl flex items-center justify-center shadow-md">
                  <Quote className="w-6 h-6 text-white" />
                </div>
              </div>
              <blockquote className="text-xl sm:text-2xl font-bold text-[#0f0f17] mb-4 leading-relaxed">
                "{inspirationalQuotes[0].text}"
              </blockquote>
              <cite className="text-[#8a93e8] font-medium text-lg">
                — {inspirationalQuotes[0].author}
              </cite>
            </div>
          </div>

          {/* Second Quote */}
          <div className="flex justify-center">
            <div className="max-w-4xl mx-auto text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-[#8a93e8] rounded-xl flex items-center justify-center shadow-md">
                  <Quote className="w-6 h-6 text-white" />
                </div>
              </div>
              <blockquote className="text-xl sm:text-2xl font-bold text-[#0f0f17] mb-4 leading-relaxed">
                "{inspirationalQuotes[1].text}"
              </blockquote>
              <cite className="text-[#8a93e8] font-medium text-lg">
                — {inspirationalQuotes[1].author}
              </cite>
            </div>
          </div>
        </div>

        {/* 2025 Resolutions Section */}
        <div className="mt-16 space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-14 h-14 bg-gradient-to-br from-[#424ec3] to-[#5563ee] rounded-2xl flex items-center justify-center shadow-lg">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0f0f17]">Your 2025 Resolutions</h2>
            </div>
            <p className="text-lg text-[#8a93e8] font-medium">
              Turn your dreams into actionable goals with curated learning resources
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {resolutions.map((resolution) => {
              const IconComponent = resolution.icon
              return (
                <div key={resolution.id} className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                  <div className="space-y-6">
                    {/* Resolution Header */}
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                        style={{ backgroundColor: resolution.color }}
                      >
                        <IconComponent className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-[#0f0f17]">{resolution.title}</h3>
                        <p className="text-[#8a93e8] font-medium">{resolution.description}</p>
                      </div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-[#8a93e8]">Progress</span>
                        <span className="text-sm font-bold text-[#0f0f17]">0% Complete</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ backgroundColor: resolution.color, width: '0%' }}
                        ></div>
                      </div>
                    </div>

                    {/* Learning Resources */}
                    <div className="space-y-4">
                      <h4 className="text-lg font-bold text-[#0f0f17] flex items-center space-x-2">
                        <BookOpen className="w-5 h-5 text-[#424ec3]" />
                        <span>Learning Resources</span>
                      </h4>
                      <div className="space-y-3">
                        {resolution.resources.map((resource, index) => (
                          <a
                            key={index}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between p-4 bg-gray-50/80 backdrop-blur-sm rounded-xl hover:bg-white/90 transition-all duration-300 border border-gray-200/50 hover:border-[#424ec3]/30 hover:shadow-md"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-[#424ec3]/10 rounded-lg flex items-center justify-center group-hover:bg-[#424ec3]/20 transition-colors">
                                <ExternalLink className="w-5 h-5 text-[#424ec3]" />
                              </div>
                              <div>
                                <div className="font-medium text-[#0f0f17] group-hover:text-[#424ec3] transition-colors">
                                  {resource.name}
                                </div>
                                <div className="text-sm text-[#8a93e8] font-medium">
                                  {resource.type}
                                </div>
                              </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-[#8a93e8] group-hover:text-[#424ec3] group-hover:translate-x-1 transition-all duration-300" />
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button 
                      className="w-full py-3 px-6 rounded-xl font-bold text-white transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                      style={{ backgroundColor: resolution.color }}
                    >
                      Start Learning Journey
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Motivation Footer */}
        <div className="mt-16 text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/50">
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 text-yellow-400 fill-current animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <h3 className="text-2xl font-bold text-[#0f0f17]">Make 2025 Your Year!</h3>
            <p className="text-[#8a93e8] font-medium max-w-2xl mx-auto">
              Every great achievement starts with a vision. Your dreams are valid, your goals are achievable, and your future is bright. 
              Start today, stay consistent, and watch your vision become reality.
            </p>
            <div className="flex items-center justify-center space-x-4 pt-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-[#424ec3] rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-[#8a93e8]">Dream</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-[#5563ee] rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <span className="text-sm font-medium text-[#8a93e8]">Plan</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-[#8a93e8] rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                <span className="text-sm font-medium text-[#8a93e8]">Achieve</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MoodBoardPage
