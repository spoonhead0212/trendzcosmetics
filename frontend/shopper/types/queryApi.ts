import { Product } from "./items";
import { User } from "./user";

export interface SearchApiResponse {
  status: string;
  results: number;
  data: Product[]
}

export interface SearchApiResponseForUser {
  status: string;
  results: number;
  data: User[];
}