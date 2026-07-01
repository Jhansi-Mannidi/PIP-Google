'use client'

import * as React from 'react'

export type RegionFilterValue = 'all' | 'southeast' | 'central' | 'west' | 'northeast'

const REGION_TO_PROGRAM: Record<Exclude<RegionFilterValue, 'all'>, string> = {
  southeast: 'Southeast',
  central: 'Central',
  west: 'West',
  northeast: 'Northeast',
}

interface RegionFilterContextType {
  regionFilter: RegionFilterValue
  setRegionFilter: (value: RegionFilterValue) => void
}

const RegionFilterContext = React.createContext<RegionFilterContextType>({
  regionFilter: 'all',
  setRegionFilter: () => {},
})

export function useRegionFilter() {
  return React.useContext(RegionFilterContext)
}

export function projectMatchesRegionFilter(program: string, regionFilter: RegionFilterValue): boolean {
  if (regionFilter === 'all') return true
  return program === REGION_TO_PROGRAM[regionFilter]
}

export function RegionFilterProvider({ children }: { children: React.ReactNode }) {
  const [regionFilter, setRegionFilter] = React.useState<RegionFilterValue>('all')

  return (
    <RegionFilterContext.Provider value={{ regionFilter, setRegionFilter }}>
      {children}
    </RegionFilterContext.Provider>
  )
}
