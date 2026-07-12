import axiosClient from './axiosClient'

/** Plan a journey — returns TripPlanDto with recommended departure time */
export const planJourney = (data) =>
  axiosClient.post('/trips/plan', data)

/** Get all trips for current user */
export const listTrips = () =>
  axiosClient.get('/trips')

/** Get a single trip by id */
export const getTrip = (tripId) =>
  axiosClient.get(`/trips/${tripId}`)

/** Get the trip plan for a specific ticket */
export const getTripByTicket = (ticketId) =>
  axiosClient.get(`/trips/by-ticket/${ticketId}`)
