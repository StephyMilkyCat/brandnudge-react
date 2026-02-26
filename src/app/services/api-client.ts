import axios, { AxiosInstance } from "axios"
import { API_CONFIG } from "../../../config/api-config"

const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    "Content-Type": "application/json",
  },
})

export default apiClient
