import { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { LoginInput, ProfileInput, RegisterInput, User, UserRole } from '@/types/account'

type Mocks = Awaited<ReturnType<typeof loadMocks>>

/** Strips mock-only fields; the API never returns password data. */
const toUser = ({ id, name, email, role, phone, city, createdAt }: User): User => ({
  id,
  name,
  email,
  role,
  phone,
  city,
  createdAt,
})

function findSessionUser(mocks: Mocks) {
  return mocks.db.users.all().find((item) => item.id === mocks.currentUserId())
}

/** Contract: the session is an httpOnly cookie set by the API; the client only reads `/auth/me`. */
export async function getCurrentUser(): Promise<User | null> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    const user = findSessionUser(mocks)
    return mocks.mockResponse(user ? toUser(user) : null, 150)
  }

  try {
    const { data } = await apiClient.get<User>('/auth/me')
    return data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null
    throw error
  }
}

export async function login(input: LoginInput): Promise<User> {
  if (env.useMocks) {
    const { db, hashPassword, mockResponse } = await loadMocks()
    await mockResponse(null, 500)
    const email = input.email.trim().toLowerCase()
    const user = db.users.all().find((item) => item.email.toLowerCase() === email)
    // Same message for unknown email and wrong password, so accounts can't be enumerated.
    if (!user || user.passwordHash !== hashPassword(email, input.password)) {
      throw new ApiError(401, 'Incorrect email or password.')
    }
    db.session.set(user.id)
    return toUser(user)
  }

  const { data } = await apiClient.post<User>('/auth/login', input)
  return data
}

export async function register(input: RegisterInput): Promise<User> {
  if (env.useMocks) {
    const { db, hashPassword, mockResponse, newId } = await loadMocks()
    await mockResponse(null, 600)
    const users = db.users.all()
    const email = input.email.trim().toLowerCase()
    if (users.some((item) => item.email.toLowerCase() === email)) {
      throw new ApiError(409, 'An account with this email already exists. Try logging in instead.')
    }
    const user = {
      id: newId('user'),
      name: input.name.trim(),
      email,
      passwordHash: hashPassword(email, input.password),
      role: input.role,
      createdAt: new Date().toISOString(),
    }
    db.users.save([...users, user])
    db.session.set(user.id)
    return toUser(user)
  }

  const { data } = await apiClient.post<User>('/auth/register', input)
  return data
}

export async function logout(): Promise<void> {
  if (env.useMocks) {
    const { db, mockResponse } = await loadMocks()
    db.session.set(null)
    await mockResponse(null, 150)
    return
  }

  await apiClient.post('/auth/logout')
}

export async function updateProfile(input: ProfileInput): Promise<User> {
  if (env.useMocks) {
    const mocks = await loadMocks()
    await mocks.mockResponse(null, 400)
    const users = mocks.db.users.all()
    const index = users.findIndex((item) => item.id === mocks.currentUserId())
    if (index < 0) throw new ApiError(401, 'Your session has expired. Please log in again.')
    users[index] = { ...users[index], ...input, name: input.name.trim() }
    mocks.db.users.save(users)
    return toUser(users[index])
  }

  const { data } = await apiClient.patch<User>('/auth/me', input)
  return data
}

export interface DemoAccount {
  role: UserRole
  email: string
  password: string
}

/** Demo credentials shown on the login page; always empty when talking to the real API. */
export async function getDemoAccounts(): Promise<DemoAccount[]> {
  if (!env.useMocks) return []
  const { DEMO_ACCOUNTS, DEMO_PASSWORD } = await loadMocks()
  return [
    { role: 'customer', email: DEMO_ACCOUNTS.customer, password: DEMO_PASSWORD },
    { role: 'seller', email: DEMO_ACCOUNTS.seller, password: DEMO_PASSWORD },
  ]
}
