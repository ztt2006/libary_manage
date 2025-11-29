import request from '@/utils/request'

// Reservations
export const createReservation = (data) => {
  return request({
    url: '/reservations',
    method: 'post',
    data
  })
}

export const getMyReservations = () => {
  return request({
    url: '/reservations/my-reservations',
    method: 'get'
  })
}

export const cancelReservation = (id) => {
  return request({
    url: `/reservations/${id}`,
    method: 'delete'
  })
}

// Reviews
export const createReview = (data) => {
  return request({
    url: '/reviews',
    method: 'post',
    data
  })
}

export const getBookReviews = (bookId, params) => {
  return request({
    url: `/reviews/book/${bookId}`,
    method: 'get',
    params
  })
}

export const updateReview = (id, data) => {
  return request({
    url: `/reviews/${id}`,
    method: 'put',
    data
  })
}

export const deleteReview = (id) => {
  return request({
    url: `/reviews/${id}`,
    method: 'delete'
  })
}

// Announcements
export const getAnnouncements = (params) => {
  return request({
    url: '/announcements',
    method: 'get',
    params
  })
}

export const getAnnouncementById = (id) => {
  return request({
    url: `/announcements/${id}`,
    method: 'get'
  })
}

export const createAnnouncement = (data) => {
  return request({
    url: '/announcements',
    method: 'post',
    data
  })
}

export const updateAnnouncement = (id, data) => {
  return request({
    url: `/announcements/${id}`,
    method: 'put',
    data
  })
}

export const deleteAnnouncement = (id) => {
  return request({
    url: `/announcements/${id}`,
    method: 'delete'
  })
}

// Statistics
export const getOverview = () => {
  return request({
    url: '/statistics/overview',
    method: 'get'
  })
}

export const getPopularBooks = (params) => {
  return request({
    url: '/statistics/popular-books',
    method: 'get',
    params
  })
}

export const getBorrowTrends = (params) => {
  return request({
    url: '/statistics/borrow-trends',
    method: 'get',
    params
  })
}

// Settings
export const getSettings = () => {
  return request({
    url: '/settings',
    method: 'get'
  })
}

export const updateSettings = (data) => {
  return request({
    url: '/settings',
    method: 'put',
    data
  })
}

// Logs
export const getOperationLogs = (params) => {
  return request({
    url: '/logs/operations',
    method: 'get',
    params
  })
}

export const getLoginLogs = (params) => {
  return request({
    url: '/logs/logins',
    method: 'get',
    params
  })
}
