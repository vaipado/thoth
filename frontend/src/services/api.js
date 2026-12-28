import axios from 'axios';
import { API_BASE } from '../config';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

export function getErrorMessage(err, fallback = 'Algo deu errado. Tente novamente.') {
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === 'ECONNABORTED') return 'A requisição demorou demais. Tente novamente.';
  if (err?.request && !err?.response) {
    return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
  }
  return fallback;
}

export default api;
