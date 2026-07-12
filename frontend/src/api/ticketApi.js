import axiosClient from './axiosClient'

/**
 * Upload a flight ticket file (PDF / image).
 * Returns the ticket DTO with OCR-extracted fields.
 */
export const uploadTicket = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)

  return axiosClient.post('/tickets/upload', form, {
    // Do NOT set Content-Type manually — browser must set it with the correct
    // multipart boundary. We explicitly delete the default json header here.
    headers: { 'Content-Type': undefined },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
}

/** Confirm (and optionally correct) extracted flight details. */
export const confirmTicket = (ticketId, data) =>
  axiosClient.put(`/tickets/${ticketId}/confirm`, data)

/** List all tickets for the current user. */
export const listTickets = () =>
  axiosClient.get('/tickets')

/** Get a single ticket by id. */
export const getTicket = (ticketId) =>
  axiosClient.get(`/tickets/${ticketId}`)
