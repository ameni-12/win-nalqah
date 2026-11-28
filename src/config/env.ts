export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? '/api/v1',
  /** Serve temporary mock data until the backend is available. */
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
} as const
