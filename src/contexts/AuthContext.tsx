import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { GoogleUser } from '../types/google'
import { googleAuth } from '../services/googleAuth'
import { createUser } from '../actions/create-user'
import { getUserIdByEmail } from '../actions/get-user'

interface AuthContextType {
  user: GoogleUser | null
  isLoading: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<GoogleUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await googleAuth.initialize()
        const currentUser = googleAuth.getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        console.error('Failed to initialize Google Auth:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // useEffect(() => {
  //   const initializeAuth = async () => {
  //     try {
  //       await googleAuth.initialize()
  //       const savedUser = localStorage.getItem('googleUser')
  //       const currentUser = googleAuth.getCurrentUser()

  //       if (currentUser) {
  //         setUser(currentUser)
  //         localStorage.setItem('googleUser', JSON.stringify(currentUser))
  //       } else if (savedUser) {
  //         // Try to rehydrate from localStorage if available
  //         setUser(JSON.parse(savedUser))
  //       }
  //     } catch (error) {
  //       console.error('Failed to initialize Google Auth:', error)
  //     } finally {
  //       setIsLoading(false)
  //     }
  //   }

  //   initializeAuth()
  // }, [])

  const signIn = async () => {
    try {
      setIsLoading(true)
      const user = await googleAuth.signIn()
      const dbUser = await getUserIdByEmail(user.email)
      if (!dbUser) {
        await createUser({
          googleId: user.id,
          email: user.email,
          givenName: user.given_name,
          familyName: user.family_name,
          name: user.name,
          picture: user.picture
        })
      }
      setUser(user)
    } catch (error) {
      console.error('Sign in failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // const signIn = async () => {
  //   try {
  //     setIsLoading(true)
  //     const user = await googleAuth.signIn()
  //     const dbUser = await getUserIdByEmail(user.email)

  //     if (!dbUser) {
  //       await createUser({
  //         googleId: user.id,
  //         email: user.email,
  //         givenName: user.given_name,
  //         familyName: user.family_name,
  //         name: user.name,
  //         picture: user.picture
  //       })
  //     }

  //     setUser(user)
  //     localStorage.setItem('googleUser', JSON.stringify(user)) // persist user
  //   } catch (error) {
  //     console.error('Sign in failed:', error)
  //     throw error
  //   } finally {
  //     setIsLoading(false)
  //   }
  // }


  const signOut = async () => {
    try {
      setIsLoading(true)
      await googleAuth.signOut()
      setUser(null)
    } catch (error) {
      console.error('Sign out failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // const signOut = async () => {
  //   try {
  //     setIsLoading(true)
  //     await googleAuth.signOut()
  //     setUser(null)
  //     localStorage.removeItem('googleUser') // clear persisted session
  //   } catch (error) {
  //     console.error('Sign out failed:', error)
  //     throw error
  //   } finally {
  //     setIsLoading(false)
  //   }
  // }


  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signOut,
    isAuthenticated: user !== null
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
