import axios from "axios"

const API_BASE = "http://localhost:5000/api"

export const authApi = axios.create({
  baseURL: `${API_BASE}/auth`,
  withCredentials: true,
})

export const shopsApi = axios.create({
  baseURL: `${API_BASE}/shops`,
  withCredentials: true,
})

export const itemsApi = axios.create({
  baseURL: `${API_BASE}/items`,
  withCredentials: true,
})

export const ordersApi = axios.create({
  baseURL: `${API_BASE}/orders`,
  withCredentials: true,
})

export default API_BASE
