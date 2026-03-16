import { useOrderStore } from '@/store';
import { StatusBadge } from '@/components/StatusBadge';
import { formatCurrency } from '@/lib/format';
import { Order } from '@/types';
import { ChefHat, Bell, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const nextStatus: Partial<Record<Order['status'], Order['status']>> = {
  Pending: 'Preparing',
  Preparing: 'Ready',
};

export default function KitchenDashboard() {
  const { updateOrderStatus, getActiveOrders, fetchOrders, subscribeToOrders, loading } = useOrderStore();

  useEffect(() => {
    fetchOrders();
    const unsub = subscribeToOrders();
    return unsub;
  }, [fetchOrders, subscribeToOrders]);

  const activeOrders = getActiveOrders();

  return (
    <div className="min-h-screen bg-background dark">
      <div className="dark bg-[#09090b] min-h-screen text-zinc-100">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#09090b]/90 backdrop-blur-xl border-b border-zinc-800">
          <div className="px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <ChefHat className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">🔥 Kitchen</h1>
                <p className="text-xs text-zinc-500">{activeOrders.length} active order{activeOrders.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeOrders.some((o) => o.status === 'Pending') && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-xl"
                >
                  <Bell className="h-4 w-4 text-orange-500 animate-pulse" />
                  <span className="text-xs font-bold text-orange-500">NEW</span>
                </motion.div>
              )}
              <button
                onClick={() => fetchOrders()}
                className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-500 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 space-y-4">
          <AnimatePresence mode="popLayout">
            {activeOrders.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-4">👨‍🍳</div>
                <p className="text-zinc-400 text-base font-medium">No active orders</p>
                <p className="text-zinc-600 text-xs mt-1">New orders will appear here in real-time</p>
              </motion.div>
            ) : (
              activeOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-zinc-900 border-l-4 p-4 rounded-r-2xl shadow-lg ${
                    order.status === 'Pending'
                      ? 'border-orange-500'
                      : order.status === 'Preparing'
                      ? 'border-yellow-500'
                      : 'border-green-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Table</span>
                      <h2 className="text-4xl font-black">{order.tableId.padStart(2, '0')}</h2>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="text-[10px] text-zinc-700 mt-1 font-mono">{order.id}</p>
                    </div>
                  </div>

                  <ul className="space-y-2 border-y border-zinc-800 py-3 mb-4">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-zinc-200">
                        <span className="font-medium">
                          <span className="text-orange-500 font-mono font-black mr-2">{item.quantity}×</span>
                          {item.name}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      🕐 {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {nextStatus[order.status] && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateOrderStatus(order.id, nextStatus[order.status]!)}
                        className="px-5 py-2.5 bg-zinc-100 text-zinc-900 font-bold rounded-xl text-sm hover:bg-zinc-50 transition-colors"
                      >
                        {order.status === 'Pending' ? '🔥 START PREPARING' : '✅ MARK AS READY'}
                      </motion.button>
                    )}
                    {order.status === 'Ready' && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateOrderStatus(order.id, 'Served')}
                        className="px-5 py-2.5 bg-green-600 text-white font-bold rounded-xl text-sm hover:bg-green-500 transition-colors"
                      >
                        🍽️ MARK SERVED
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
