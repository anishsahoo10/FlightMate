import axiosClient from './axiosClient'

export const bookRide      = (data)       => axiosClient.post('/rides/book', data)
export const listRides     = ()           => axiosClient.get('/rides')
export const getRide       = (id)         => axiosClient.get(`/rides/${id}`)
export const getRideByTrip = (tripId)     => axiosClient.get(`/rides/by-trip/${tripId}`)
export const cancelRide    = (id)         => axiosClient.delete(`/rides/${id}`)
export const updateStatus  = (id, status) => axiosClient.patch(`/rides/${id}/status?status=${status}`)
