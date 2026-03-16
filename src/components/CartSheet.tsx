import { useCartStore, useOrderStore } from '@/store';
import { formatCurrency, generateOrderId } from '@/lib/format';
import { Minus, Plus, ShoppingBag, Trash2, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, updateQuantity, removeItem, clearCart, getTotal, tableId } = useCartStore();
  const { addOrder } = useOrderStore();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async () => {
    if (items.length === 0 || !tableId) return;
    setPlacing(true);
    
    const order = {
      id: generateOrderId(),
      tableId,
      items: items.map((ci) => ({
        itemId: ci.item.id,
        name: ci.item.name,
        quantity: ci.quantity,
        price: ci.item.price,
        subtotal: ci.item.price * ci.quantity,
      })),
      totalAmount: getTotal(),
      status: 'Pending' as const,
      createdAt: new Date(),
    };
    
    await addOrder(order);
    clearCart();
    setPlacing(false);
    onClose();
    navigate(`/menu/${tableId}/status`);
  };

  const total = getTotal();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-background rounded-t-3xl z-50 flex flex-col shadow-2xl"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/20" />
            </div>

            <div className="flex items-center justify-between px-5 pb-4 pt-2 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-foreground">Your Cart</h2>
                  <p className="text-[10px] text-muted-foreground">{items.length} item{items.length !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <div className="h-16 w-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="h-8 w-8 text-muted-foreground/30" />
                  </div>
                  <p className="text-muted-foreground text-sm font-medium">Your cart is empty</p>
                  <p className="text-muted-foreground/60 text-xs mt-1">Add items from the menu</p>
                </div>
              ) : (
                items.map((ci, index) => (
                  <motion.div
                    key={ci.item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3.5 bg-secondary/40 rounded-2xl border border-border/50"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-foreground truncate">{ci.item.name}</h4>
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        {formatCurrency(ci.item.price)} × {ci.quantity} = <span className="text-foreground font-semibold">{formatCurrency(ci.item.price * ci.quantity)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <button
                        onClick={() => updateQuantity(ci.item.id, ci.quantity - 1)}
                        className="h-7 w-7 flex items-center justify-center rounded-lg bg-background text-foreground border border-border hover:bg-muted transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-bold font-mono w-5 text-center text-foreground">{ci.quantity}</span>
                      <button
                        onClick={() => updateQuantity(ci.item.id, ci.quantity + 1)}
                        className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeItem(ci.item.id)}
                        className="h-7 w-7 flex items-center justify-center rounded-lg text-destructive hover:bg-destructive/10 ml-1 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border px-5 py-4 space-y-4 bg-secondary/20">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-muted-foreground">Total Amount</span>
                  <span className="text-2xl font-black font-mono text-foreground">{formatCurrency(total)}</span>
                </div>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-2xl text-sm hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {placing ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Place Order — {formatCurrency(total)}
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
