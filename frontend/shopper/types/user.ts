// -------------------------------USER TYPE STARTS----------------------------

export interface IReviewUser {
  _id: string;
  name: string;
  id: string;
}

// 2. Product reference embedded inside a Review (Can be null or a populated object)
export interface IReviewProductRef {
  _id: string;
  productName: string;
  id: string;
}

// 3. Individual Review Object
export interface IReview {
  _id: string;
  review: string;
  rating: number;
  product: IReviewProductRef | null; // Handle cases where product is null or deleted
  user: IReviewUser;
  createdAt: string; // ISO Date string
  __v: number;
  id: string;
}

// 4. Main User Document (doc)
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'shop-admin';
  photo: string;
  createdAt: string; // ISO Date string
  updatedAt: string; // ISO Date string
  __v: number;
  reviews: IReview[];
  id: string;
}
// -------------------------------USER TYPE ENDS----------------------------

// export interface AllUser {
//   status: string
//   size: number   
//   total: number
//   data: User[]
// }
export interface AllUser {
  status: string  
  total: number
  results: number
  currentPage: number
  totalPages: number
  data: User[]
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  password: string;
  passwordConfirm: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials {
  name: string,
  email: string;
  password: string;
  passwordConfirm: string
}

export interface RecoveryEmailCredential {
  email: string;
}

export interface UserUpdate {
  name: string;
  email: string;
  role: 'user' | 'admin' | 'shop-admin'
}

interface ReviewUser {
  _id: string;
  name: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string | null;
  user: ReviewUser;
  createdAt: string;
}