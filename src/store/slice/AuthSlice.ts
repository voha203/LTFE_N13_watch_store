import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { User } from '../../types/User'
import type { RootState } from '../Store'
import {
    loadFromStorage,
    saveToStorage,
    removeFromStorage,
} from '../../utils/storage'
import { API_URL, NETWORK_ERROR } from '../../utils/api'

interface StoredUser extends User {
    password: string
}

interface AuthState {
    user: User | null
}

const CURRENT_USER_KEY = 'currentUser'

const initialState: AuthState = {
    user: loadFromStorage<User | null>(CURRENT_USER_KEY, null),
}

export const registerUser = createAsyncThunk<
    void,
    { fullName: string; email: string; password: string },
    { rejectValue: string }
>('auth/register', async (data, { rejectWithValue }) => {
    const email = data.email.trim().toLowerCase()
    try {
        // 1. Kiểm tra email đã tồn tại chưa
        const check = await fetch(
            `${API_URL}/users?email=${encodeURIComponent(email)}`
        )
        if (!check.ok) return rejectWithValue(NETWORK_ERROR)
        const existing: StoredUser[] = await check.json()
        if (existing.length > 0) return rejectWithValue('Email này đã được đăng ký')

        // 2. Tạo tài khoản mới
        const res = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...data, email }),
        })
        if (!res.ok) return rejectWithValue('Đăng ký thất bại')
    } catch {
        return rejectWithValue(NETWORK_ERROR)
    }
})

export const loginUser = createAsyncThunk<
    User,
    { email: string; password: string },
    { rejectValue: string }
>('auth/login', async ({ email, password }, { rejectWithValue }) => {
    try {
        const res = await fetch(
            `${API_URL}/users?email=${encodeURIComponent(
                email.trim().toLowerCase()
            )}&password=${encodeURIComponent(password)}`
        )
        if (!res.ok) return rejectWithValue(NETWORK_ERROR)

        const users: StoredUser[] = await res.json()
        const found = users[0]
        if (!found) return rejectWithValue('Email hoặc mật khẩu không đúng')

        const user: User = {
            id: found.id,
            fullName: found.fullName,
            email: found.email,
        }
        saveToStorage(CURRENT_USER_KEY, user)
        return user
    } catch {
        return rejectWithValue(NETWORK_ERROR)
    }
})

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout(state) {
            state.user = null
            removeFromStorage(CURRENT_USER_KEY)
        },
    },
    extraReducers: (builder) => {
        builder.addCase(loginUser.fulfilled, (state, action) => {
            state.user = action.payload
        })
    },
})

export const { logout } = authSlice.actions
export default authSlice.reducer

export const selectUser = (state: RootState) => state.auth.user
export const selectIsAuthenticated = (state: RootState) =>
    state.auth.user !== null