import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: string
  username: string
  email: string
  display_name: string
  avatar: string
  role: string
  credits: number
  is_admin: boolean
}

interface AuthState {
  user: User | null
  token: string | null
  refreshToken: string | null
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem('av_user') || 'null'),
  token: localStorage.getItem('av_token'),
  refreshToken: localStorage.getItem('av_refresh'),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: User; access_token: string; refresh_token: string }>) {
      state.user = action.payload.user
      state.token = action.payload.access_token
      state.refreshToken = action.payload.refresh_token
      localStorage.setItem('av_user', JSON.stringify(action.payload.user))
      localStorage.setItem('av_token', action.payload.access_token)
      localStorage.setItem('av_refresh', action.payload.refresh_token)
    },
    logout(state) {
      state.user = null
      state.token = null
      state.refreshToken = null
      localStorage.removeItem('av_user')
      localStorage.removeItem('av_token')
      localStorage.removeItem('av_refresh')
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
