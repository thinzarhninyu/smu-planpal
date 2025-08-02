import { GoogleUser } from '../types/google'

declare global {
  interface Window {
    gapi: any
    google: any
  }
}

class GoogleAuthService {
  private isInitialized = false
  private currentUser: GoogleUser | null = null

  async initialize(): Promise<void> {
    if (this.isInitialized) return

    return new Promise((resolve, reject) => {
      // Load Google Identity Services
      if (!window.google) {
        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.onload = () => {
          this.initializeGIS().then(resolve).catch(reject)
        }
        script.onerror = () => reject(new Error('Failed to load Google Identity Services'))
        document.head.appendChild(script)
      } else {
        this.initializeGIS().then(resolve).catch(reject)
      }
    })
  }

  private async initializeGIS(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Load GAPI for Calendar and Tasks APIs
      if (!window.gapi) {
        const gapiScript = document.createElement('script')
        gapiScript.src = 'https://apis.google.com/js/api.js'
        gapiScript.onload = () => {
          window.gapi.load('client', async () => {
            try {
              await window.gapi.client.init({
                apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
                discoveryDocs: [
                  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
                  'https://www.googleapis.com/discovery/v1/apis/tasks/v1/rest'
                ]
              })
              this.isInitialized = true
              resolve()
            } catch (error) {
              reject(error)
            }
          })
        }
        gapiScript.onerror = () => reject(new Error('Failed to load Google API'))
        document.head.appendChild(gapiScript)
      } else {
        window.gapi.load('client', async () => {
          try {
            await window.gapi.client.init({
              apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
              discoveryDocs: [
                'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
                'https://www.googleapis.com/discovery/v1/apis/tasks/v1/rest'
              ]
            })
            this.isInitialized = true
            resolve()
          } catch (error) {
            reject(error)
          }
        })
      }
    })
  }

  async signIn(): Promise<GoogleUser> {
    if (!this.isInitialized) {
      await this.initialize()
    }

    return new Promise((resolve, reject) => {
      window.google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/tasks https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (response: any) => {
          if (response.error) {
            reject(new Error(response.error))
            return
          }

          try {
            // Set the access token for GAPI client
            window.gapi.client.setToken({ access_token: response.access_token })

            // Get user info
            const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
              headers: {
                Authorization: `Bearer ${response.access_token}`
              }
            })

            if (!userResponse.ok) {
              throw new Error('Failed to get user info')
            }

            const userData = await userResponse.json()
            
            this.currentUser = {
              id: userData.id,
              email: userData.email,
              name: userData.name,
              given_name: userData.given_name,
              family_name: userData.family_name,
              picture: userData.picture,
              locale: userData.locale
            }

            resolve(this.currentUser)
          } catch (error) {
            reject(error)
          }
        }
      }).requestAccessToken()
    })
  }

  async signOut(): Promise<void> {
    if (window.gapi && window.gapi.client) {
      window.gapi.client.setToken(null)
    }
    this.currentUser = null
  }

  getCurrentUser(): GoogleUser | null {
    return this.currentUser
  }

  isSignedIn(): boolean {
    return this.currentUser !== null && window.gapi && window.gapi.client.getToken() !== null
  }
}

export const googleAuth = new GoogleAuthService()
