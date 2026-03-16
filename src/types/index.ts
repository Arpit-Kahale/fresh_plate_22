export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'Starters' | 'Main Course' | 'Sides' | 'Drinks' | 'Desserts';
  isVeg: boolean;
  description: string;
  image: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface OrderItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Order {
  id: string;
  tableId: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Preparing' | 'Ready' | 'Served' | 'Paid';
  createdAt: Date;
}

export interface Table {
  id: string;
  number: number;
  isOccupied: boolean;
  currentOrderId?: string;
}
