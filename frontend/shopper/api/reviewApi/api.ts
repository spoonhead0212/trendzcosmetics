import { Review } from "@/types/user";

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/`;
console.log(API_URL);


const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const fetchReviews = async (): Promise<Review[]> => {
  const response = await apiFetch<{ success: boolean; data: Review[] }>('review');
  return response.data;
};