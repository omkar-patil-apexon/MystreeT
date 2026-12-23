export interface User {
  id: string;
  email: string;
  isAdmin: boolean;
}
export interface Product {
  id: string;
  name: string;
  brand: string;
  description: string;
  price: number;
  imageUrl: string;
  sizes: string[];
  stockQty: number;
}
export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}
export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  size: string;
  quantity: number;
  unitPrice: number;
}
export interface Order {
  id: string;
  status: string;
  shippingAddress: string;
  paymentMode: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}
export type ProductInput = Omit<Product, "id">;
