import axiosClient from './axiosClient'

/**
 * Auth API calls — maps to Spring Boot /api/auth endpoints
 */

export const registerUser = (data) =>
  axiosClient.post('/auth/register', data)

export const loginUser = (data) =>
  axiosClient.post('/auth/login', data)
