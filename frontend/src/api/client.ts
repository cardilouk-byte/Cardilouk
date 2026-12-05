import axios from "axios";

const TOKEN_KEY = "om_token";

export const api = axios.create({ baseURL: "http://localhost:8000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function login(username: string, password: string) {
  const { data } = await api.post("/auth/token/", { username, password });
  setToken(data.access);
  return data;
}

export async function register(username: string, email: string, password: string) {
  const { data } = await api.post("/auth/register/", { username, email, password });
  return data;
}

export async function me() {
  const { data } = await api.get("/auth/me/");
  return data;
}
