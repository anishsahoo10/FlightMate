import { useEffect } from 'react'

/**
 * Sets the document title for the current page.
 * Usage: usePageTitle('Dashboard')  →  "Dashboard · FlightMate"
 */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · FlightMate` : 'FlightMate'
    return () => { document.title = 'FlightMate' }
  }, [title])
}
