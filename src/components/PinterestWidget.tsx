import React, { useEffect, useRef, useState } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'

interface PinterestWidgetProps {
  boardUrl: string
  columns?: number
  boardWidth?: number
  boardHeight?: number
  className?: string
}

const PinterestWidget: React.FC<PinterestWidgetProps> = ({
  boardUrl,
  columns = 3,
  boardWidth = 900,
  boardHeight = 600,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const widgetRef = useRef<HTMLDivElement>(null)
  const scriptLoadedRef = useRef(false)

  useEffect(() => {
    const loadPinterestScript = () => {
      return new Promise<void>((resolve, reject) => {
        // Check if Pinterest script is already loaded
        if (window.PinUtils) {
          resolve()
          return
        }

        // Check if script is already in DOM
        const existingScript = document.querySelector('script[src*="pinit.js"]')
        if (existingScript) {
          existingScript.addEventListener('load', () => resolve())
          existingScript.addEventListener('error', () => reject(new Error('Pinterest script failed to load')))
          return
        }

        // Create and load Pinterest script
        const script = document.createElement('script')
        script.async = true
        script.defer = true
        script.src = 'https://assets.pinterest.com/js/pinit.js'
        script.setAttribute('data-pin-build', 'doBuild')
        
        script.onload = () => {
          scriptLoadedRef.current = true
          resolve()
        }
        
        script.onerror = () => {
          reject(new Error('Failed to load Pinterest script'))
        }

        document.head.appendChild(script)
      })
    }

    const initializePinterestWidget = async () => {
      try {
        setIsLoading(true)
        setHasError(false)

        // Load Pinterest script
        await loadPinterestScript()

        // Wait a bit for Pinterest to initialize
        await new Promise(resolve => setTimeout(resolve, 500))

        // Build Pinterest widgets if PinUtils is available
        if (window.PinUtils && window.PinUtils.build) {
          window.PinUtils.build()
        }

        setIsLoading(false)
      } catch (error) {
        console.error('Pinterest widget initialization failed:', error)
        setHasError(true)
        setIsLoading(false)
      }
    }

    initializePinterestWidget()

    // Cleanup function
    return () => {
      // Pinterest widgets are automatically cleaned up by React when component unmounts
    }
  }, [boardUrl])

  const handleRetry = () => {
    setHasError(false)
    setIsLoading(true)
    
    // Force reload by removing and re-adding the widget
    if (widgetRef.current) {
      const parent = widgetRef.current.parentNode
      const newWidget = widgetRef.current.cloneNode(true)
      parent?.replaceChild(newWidget, widgetRef.current)
    }
    
    // Reinitialize after a short delay
    setTimeout(() => {
      if (window.PinUtils && window.PinUtils.build) {
        window.PinUtils.build()
        setIsLoading(false)
      }
    }, 1000)
  }

  // Extract board path from URL for Pinterest embed
  const getBoardPath = (url: string) => {
    try {
      const urlObj = new URL(url)
      return urlObj.pathname
    } catch {
      return '/Amethyst_UwU/sigmaresolutions/'
    }
  }

  const boardPath = getBoardPath(boardUrl)

  if (hasError) {
    return (
      <div className={`pinterest-widget-container ${className}`}>
        <div className="flex flex-col items-center justify-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-red-200 shadow-lg">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-lg font-bold text-[#0f0f17] mb-2">Pinterest Board Unavailable</h3>
          <p className="text-[#8a93e8] text-center mb-4 max-w-md">
            Unable to load the Pinterest board. This might be due to network issues or Pinterest's service being temporarily unavailable.
          </p>
          <button
            onClick={handleRetry}
            className="px-6 py-2 bg-[#424ec3] text-white rounded-lg font-medium hover:bg-[#5563ee] transition-colors duration-300"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`pinterest-widget-container ${className}`}>
      {isLoading && (
        <div className="flex flex-col items-center justify-center p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/50 shadow-lg">
          <Loader2 className="w-8 h-8 text-[#424ec3] animate-spin mb-4" />
          <p className="text-[#8a93e8] font-medium">Loading Pinterest board...</p>
        </div>
      )}
      
      <div 
        ref={widgetRef}
        className={`pinterest-embed ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}
        style={{ 
          minHeight: isLoading ? '0' : `${boardHeight}px`,
          maxWidth: '100%'
        }}
      >
        <a
          data-pin-do="embedBoard"
          data-pin-board-width={boardWidth}
          data-pin-scale-height={boardHeight}
          data-pin-scale-width={boardWidth}
          href={`https://www.pinterest.com${boardPath}`}
          data-pin-columns={columns}
          className="block w-full"
          style={{ 
            maxWidth: '100%',
            minHeight: `${boardHeight}px`
          }}
        >
          {/* Fallback content for when Pinterest widget fails to load */}
          <div className="fallback-content bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/50 shadow-lg">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[#E60023] rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.372 0 12s5.373 12 12 12c6.628 0 12-5.372 12-12S18.628 0 12 0zm0 19c-.721 0-1.367-.366-1.748-.971L6.44 9.56c-.381-.605-.381-1.394 0-2l3.812-8.469C10.633.366 11.279 0 12 0s1.367.366 1.748.971l3.812 8.469c.381.605.381 1.394 0 2L13.748 18.03C13.367 18.634 12.721 19 12 19z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#0f0f17]">Sigma Resolutions Board</h3>
              <p className="text-[#8a93e8] font-medium">
                Discover inspiring ideas and goals for 2025
              </p>
              <a
                href={boardUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-3 bg-[#E60023] text-white rounded-xl font-bold hover:bg-[#c8001a] transition-colors duration-300 shadow-lg hover:shadow-xl"
              >
                View on Pinterest
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>
        </a>
      </div>
    </div>
  )
}

// Extend Window interface for Pinterest
declare global {
  interface Window {
    PinUtils?: {
      build: () => void
    }
  }
}

export default PinterestWidget
