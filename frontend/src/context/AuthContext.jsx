/**
 * Global auth state via React Context + useReducer.
 * Token and user object are persisted in localStorage.
 */
import { createContext, useContext, useEffect, useReducer } from 'react'

const AuthContext = createContext(null)

const initialState = {
  user:            null,
  token:           null,
  isAuthenticated: false,
  isLoading:       true,   // true while reading localStorage on startup
}

function authReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return {
        ...state,
        user:            action.user,
        token:           action.token,
        isAuthenticated: !!action.token,
        isLoading:       false,
      }
    case 'LOGIN':
      return { ...state, user: action.user, token: action.token, isAuthenticated: true }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.updates } }
    case 'LOGOUT':
      return { ...state, user: null, token: null, isAuthenticated: false }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  /* Hydrate from localStorage on mount */
  useEffect(() => {
    const token   = localStorage.getItem('token')
    let   user    = null
    try { user = JSON.parse(localStorage.getItem('user')) } catch { /* ignore */ }
    dispatch({ type: 'INIT', token, user })
  }, [])

  function login(user, token) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    dispatch({ type: 'LOGIN', user, token })
  }

  function updateUser(updates) {
    const updated = { ...state.user, ...updates }
    localStorage.setItem('user', JSON.stringify(updated))
    dispatch({ type: 'UPDATE_USER', updates })
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    dispatch({ type: 'LOGOUT' })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
