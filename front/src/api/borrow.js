import request from '@/utils/request'

export const borrowBook = (data) => {
  return request({
    url: '/borrows/borrow',
    method: 'post',
    data
  })
}

export const returnBook = (id) => {
  return request({
    url: `/borrows/return/${id}`,
    method: 'post'
  })
}

export const renewBook = (id) => {
  return request({
    url: `/borrows/renew/${id}`,
    method: 'post'
  })
}

export const getMyBorrows = () => {
  return request({
    url: '/borrows/my-borrows',
    method: 'get'
  })
}

export const getMyHistory = (params) => {
  return request({
    url: '/borrows/my-history',
    method: 'get',
    params
  })
}

export const getAllBorrows = (params) => {
  return request({
    url: '/borrows',
    method: 'get',
    params
  })
}
