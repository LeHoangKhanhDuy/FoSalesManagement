import type { Feature, Resource } from '@/config/plan'
export type UserRole = 'super_admin' | 'admin' | 'manager' | 'cashier'

export interface AuthUser {
  limitedResources?: Resource[]
  qrEnabled?: boolean
  disabledFeatures?: Feature[]
  reachedLimits?: Resource[]
  id: string
  username: string
  phone: string
  name: string
  role: UserRole
  storeId: string | null
}

export interface AuthSession {
  draftId?: string
  user: AuthUser
  expiresAt?: string
}

export interface AuthResponse {
  user: AuthUser
  expiresAt: string
  csrfToken: string
}

export interface LoginPayload {
  username: string
  password: string
  remember: boolean
}

export interface ForgotPasswordPayload {
  account: string
}

export interface ForgotPasswordResponse {
  maskedTarget?: string | null
  expiresIn?: number
  resendIn?: number
}

export interface ResetPasswordPayload {
  account: string
  otp: string
  newPassword: string
}
