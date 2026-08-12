// Central API configuration
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchApi = async <T = any>(endpoint: string, options?: RequestInit, retries = 2): Promise<T> => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> || {}),
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'API request failed');
    return data;
  } catch (error) {
    if (retries > 0) {
      await sleep(250);
      return fetchApi(endpoint, options, retries - 1);
    }
    throw error;
  }
};
