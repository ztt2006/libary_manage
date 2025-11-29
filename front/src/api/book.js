import request from '@/utils/request'

export const getBooks = (params) => {
  return request({
    url: '/books',
    method: 'get',
    params
  })
}

export const getBookById = (id) => {
  return request({
    url: `/books/${id}`,
    method: 'get'
  })
}

export const createBook = (data) => {
  return request({
    url: '/books',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const updateBook = (id, data) => {
  return request({
    url: `/books/${id}`,
    method: 'put',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const deleteBook = (id) => {
  return request({
    url: `/books/${id}`,
    method: 'delete'
  })
}
