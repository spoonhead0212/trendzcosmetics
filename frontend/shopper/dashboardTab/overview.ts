import { GetUser } from "@/components/dashboardComponents/users/getuser";
import { GetProducts } from "@/components/dashboardComponents/products/getProducts";
import { GetOrders } from "@/components/dashboardComponents/orderComponents/getOrders";
import { List, Users, ChevronDown, ListOrdered } from 'lucide-react';

export const tabs = [
  {
    id: 'users',
    label: 'Users',
    icon: Users,
    component: GetUser
  },
  {
    id: 'products',
    label: 'Products',
    icon: List,
    component: GetProducts,
    subIcon: ChevronDown
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: ListOrdered,
    component: GetOrders
  }
];
