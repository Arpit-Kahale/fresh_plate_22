import { useParams, useNavigate } from 'react-router-dom';
import { useOrderStore } from '@/store';
import { StatusBadge } from '@/components/StatusBadge';
import { formatCurrency } from '@/lib/format';
import { ArrowLeft, Clock, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function OrderStatus() {
  const { tableId } = useParams<{ tableId: string }>();
  const navigate = useNavigate();
  const { getOrdersByTable, fetchOrders, subscribeToOrders } = useOrderStore();

  useEffect(() => {
    fetchOrders();
    const unsub = subscribeToOrders();
    return unsub;
  }, [fetchOrders, subscribeToOrders]);

  const orders = getOrdersByTable(tableId || '');

  const totalBill = orders
    .filter((o) => o.status !== 'Paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate(`/menu/${tableId}`)}
            className="p-2 rounded-xl hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold tracking-tight text-foreground">📋 Order Status</h1>
            <p className="text-xs text-muted-foreground">Table {tableId?.padStart(2, '0')} · Live updates</p>
          </div>
          <button
            onClick={() => fetchOrders()}
            className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="px-4 pt-4 pb-32 space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-foreground font-semibold text-base">No orders yet</p>
            <p className="text-muted-foreground text-xs mt-1">Place your first order from the menu!</p>
            <button
              onClick={() => navigate(`/menu/${tableId}`)}
              className="mt-6 px-6 py-3 bg-primary text-primary-foreground text-sm font-bold rounded-2xl shadow-md shadow-primary/20"
            >
              🍽️ Browse Menu
            </button>
          </div>
        ) : (
          orders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl card-elevated p-4 border border-border/30"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">{order.id}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    🕐 {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <ul className="space-y-2 border-t border-border/50 pt-3">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between text-sm">
                    <span className="text-foreground">
                      <span className="font-mono font-bold text-primary">{item.quantity}×</span> {item.name}
                    </span>
                    <span className="font-mono text-muted-foreground">{formatCurrency(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between mt-3 pt-3 border-t border-border/50">
                <span className="text-sm font-semibold text-foreground">Order Total</span>
                <span className="text-sm font-black font-mono text-foreground">{formatCurrency(order.totalAmount)}</span>
              </div>
            </motion.div>
          ))
        )}

        {orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-5"
          >
            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs text-muted-foreground font-medium">💰 Live Bill Total</span>
                <p className="text-xs text-muted-foreground/60 mt-0.5">Auto-updated</p>
              </div>
              <span className="text-3xl font-black font-mono text-primary">{formatCurrency(totalBill)}</span>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
