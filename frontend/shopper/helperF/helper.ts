// const API_URL = 'http://localhost:8000/api';

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
export const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T | null> => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  
  // 1. Handle 204 No Content FIRST (before trying to read any body)
  if (response.status === 204) {
    return null; 
  }
  // 2. Parse the body safely (it could be JSON data or an error payload)
  let data;
  
  try {
    data = await response.json();
  } catch (error) {
    data = null; // Fallback if the body is completely empty or malformed
  }

  // 3. Handle HTTP errors (4xx, 5xx) using the parsed error message from the backend
  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong');
  }
  
  // 4. Return successful data
  return data;
};