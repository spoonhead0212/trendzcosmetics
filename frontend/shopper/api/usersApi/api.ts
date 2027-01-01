
import { UserFilters } from "@/types/items";
import { SearchApiResponseForUser } from "@/types/queryApi";
import { LoginCredentials, SignUpCredentials, RecoveryEmailCredential, User, AllUser, UserUpdate } from "@/types/user";
import { UpdatePasswordPayload, UpdateProfilePayload } from "@/types/user";


// const API_URL = 'http://localhost:8000/api/user';
const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user`;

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

export const getSession = async () => {
  const res = await apiFetch<{ data: { user: User | null } }>('/session');
  return res.data.user;
};

export const loginUser = async (credentials: LoginCredentials) => {
  return apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

// GET CURRENT USER
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const data = await apiFetch<{ user: User }>("/me", {
      method: "GET",
    });
    return data.user;
  } catch {
    return null;
  }
};

// lib/api.ts
export const logoutUserApi = async () => {
  return apiFetch('/logout', {
    method: 'POST',
  });
};

// SIGN UP USER
export const signUpUser = async (credentials: SignUpCredentials) => {
  return apiFetch('/signup', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

// RECOVERY EMAIL
export const recoveryViaMail = async (
  credentials: RecoveryEmailCredential
) => {
  return apiFetch('/forgot-password', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

export interface ResetPasswordPayload {
  token: string;
  password: string;
  passwordConfirm: string;
}

// RESET PASSWORD
export const resetPassword = async (
  credentials: ResetPasswordPayload
) => {
  return apiFetch(
    `/reset-password/${credentials.token}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        password: credentials.password,
        passwordConfirm: credentials.passwordConfirm,
      }),
    }
  );
};

// EDIT PROFILE
export const mutateProfile = async (
  payload: UpdateProfilePayload
) => {
  const data = await apiFetch<{ data: { user: User } }>(
    '/update-profile',
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );

  return data.data.user;
};

// UPDATE PASSWORD
export const updatePassword = async (
  payload: UpdatePasswordPayload
) => {
  return apiFetch('/update-password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
};

// GET ALL USER
// export const getAllUser = async (page: number, filters): Promise<AllUser> => {
//   return apiFetch(
//     `?page=${page}&limit=10`
//   );
// };

// GET ALL PRODUCTS
export const getAllUser = async (
  page: number,
  filters: UserFilters = {}
): Promise<AllUser> => {
  const params = new URLSearchParams({
    page: String(page),
    limit: "10",
  });

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  return apiFetch(`/?${params.toString()}`);
};

interface DBUser {
  status: string,
  data: {doc: User}
}

// GET A SINGLE USER
export const getAUser = async (id: string): Promise<User> => {
  // TS HINT: WHENEVER YOU HAVE A FUNCTION YOU NEED TO TELL TS WHAT IT RETURNS
  const data = await apiFetch<DBUser>(`/${id}`, {
    method: 'GET',
  });

  return data?.data.doc
};

// GET A SINGLE USER
export const updateUser = async (id: string, userDoc: UserUpdate): Promise<User> => {
  
  // TS HINT: WHENEVER YOU HAVE A FUNCTION YOU NEED TO TELL TS WHAT IT RETURNS
  const data = await apiFetch<DBUser>(`/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(userDoc),
  });

  return data?.data.doc
};

// DELETE USER
export const deleteUser = async (id: string) => {
  return apiFetch(`/${id}`, {
    method: "DELETE",
  });
};

// SEARCH FOR PRODUCT
export const searchUsers = async (name: string): Promise<SearchApiResponseForUser> => {
  return apiFetch(
    `/search?name=${encodeURIComponent(name)}`
  );
};