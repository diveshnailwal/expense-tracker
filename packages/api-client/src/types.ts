export type Tokens = {
  accessToken: string
  refreshToken: string
}

export type PublicUser = {
  id: number
  name: string
  email: string
}

export type AuthResponse = Tokens & {
  message: string
  user: PublicUser
}

// Where tokens live is the app's choice: SecureStore on mobile, something else on web
export type TokenStorage = {
  get: () => Promise<Tokens | null>
  set: (tokens: Tokens) => Promise<void>
  clear: () => Promise<void>
}
