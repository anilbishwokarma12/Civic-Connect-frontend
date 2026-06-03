import { useState, useEffect, useCallback } from 'react'

export const useGeolocation = () => {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported')
      return
    }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        })
        setLoading(false)
      },
      (err) => { setError(err.message); setLoading(false) },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    )
  }, [])

  const watchLocation = useCallback(() => {
    if (!navigator.geolocation) return null
    return navigator.geolocation.watchPosition(
      (position) => setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      }),
      (err) => setError(err.message)
    )
  }, [])

  return { location, error, loading, getLocation, watchLocation }
}