import { create } from 'zustand';
import { CartItem, MenuItem, Order } from '@/types';
import { supabase } from '@/integrations/supabase/client';

interface CartStore {
  items: CartItem[];
  tableId: string | null;
  setTableId: (id: string) => void;
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  tableId: null,
  setTableId: (id) => set({ tableId: id }),
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.item.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { item, quantity: 1 }] };
    }),
  removeItem: (itemId) =>
    set((state) => ({
      items: state.items.filter((i) => i.item.id !== itemId),
    })),
  updateQuantity: (itemId, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.item.id !== itemId) };
      }
      return {
        items: state.items.map((i) =>
          i.item.id === itemId ? { ...i, quantity } : i
        ),
      };
    }),
  clearCart: () => set({ items: [] }),
  getTotal: () => get().items.reduce((sum, i) => sum + i.item.price * i.quantity, 0),
  getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));

interface OrderStore {
  orders: Order[];
  loading: boolean;
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  getOrdersByTable: (tableId: string) => Order[];
  getActiveOrders: () => Order[];
  fetchOrders: () => Promise<void>;
  subscribeToOrders: () => () => void;
}

export const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [],
  loading: false,

  addOrder: async (order) => {
    // Optimistic update
    set((state) => ({ orders: [order, ...state.orders] }));
    
    await supabase.from('orders').insert({
      id: order.id,
      table_id: order.tableId,
      items: order.items as any,
      total_amount: order.totalAmount,
      status: order.status,
    });
  },

  updateOrderStatus: async (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    }));
    
    await supabase.from('orders').update({ status }).eq('id', orderId);
  },

  getOrdersByTable: (tableId) => get().orders.filter((o) => o.tableId === tableId),
  
  getActiveOrders: () =>
    get().orders.filter((o) => ['Pending', 'Preparing', 'Ready'].includes(o.status)),

  fetchOrders: async () => {
    set({ loading: true });
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) {
      const orders: Order[] = data.map((row) => ({
        id: row.id,
        tableId: row.table_id,
        items: (row.items as any) || [],
        totalAmount: row.total_amount,
        status: row.status as Order['status'],
        createdAt: new Date(row.created_at),
      }));
      set({ orders, loading: false });
    } else {
      set({ loading: false });
    }
  },

  subscribeToOrders: () => {
    const channel = supabase
      .channel('orders-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        get().fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
}));

interface AdminStore {
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
}

export const useAdminStore = create<AdminStore>((set) => ({
  isAuthenticated: false,
  login: (password) => {
    if (password === 'vyanjan2024') {
      set({ isAuthenticated: true });
      return true;
    }
    return false;
  },
  logout: () => set({ isAuthenticated: false }),
}));
