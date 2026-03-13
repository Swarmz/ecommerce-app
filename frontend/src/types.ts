export interface User {
  id: number;
  email: string;
  address: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string; // From Rails decimal
  stock_count: number;
  image_url?: string;
  categories: Category[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}
