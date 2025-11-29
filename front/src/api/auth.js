import request from '@/utils/request'

export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

export const getProfile = () => {
  return request({
    url: '/auth/me',
    method: 'get'
  })
}

export const updateProfile = (data) => {
  return request({
    url: '/auth/me',
    method: 'put',
    data
  })
}

export const changePassword = (data) => {
  return request({
    url: '/auth/change-password',
    method: 'put',
    data
  })
}

export const uploadAvatar = (formData) => {
  return request({
    url: '/auth/upload-avatar',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
