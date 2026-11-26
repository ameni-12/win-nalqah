/**
 * Lazily loads the mock backend (data, localStorage tables, simulations).
 * Services call this only inside `if (env.useMocks)` branches, so production builds that talk
 * to the real API never fetch the mock chunk.
 */
export const loadMocks = () => import('@/mocks')
