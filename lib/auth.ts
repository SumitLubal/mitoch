import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'dev-secret-key-change-in-production'

export interface AuthUser {
  id: string
  email: string
  name?: string
}

export const AuthService = {
  // Client-side auth methods
  signup: async (name: string, email: string, password: string) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    return res.json()
  },

  login: async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()

    if (res.ok) {
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    }

    return data
  },

  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    window.location.href = '/signin'
  },

  getToken: () => {
    return localStorage.getItem('auth_token')
  },

  getUser: (): AuthUser | null => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token')
  },

  // Server-side auth verification
  verifyToken: (token: string): AuthUser | null => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      return {
        id: decoded.userId,
        email: decoded.email,
      }
    } catch (error) {
      return null
    }
  },
}
