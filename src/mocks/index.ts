// TEMPORARY mock backend entry point. Loaded lazily via `loadMocks()` so it is never
// downloaded when VITE_USE_MOCKS=false. Do not import from '@/mocks/*' anywhere else.
export * from './catalog-shops'
export * from './categories'
export * from './db'
export * from './order-simulation'
export * from './products'
export * from './reservation-simulation'
export * from './services'
export * from './shops'
export * from './utils'
