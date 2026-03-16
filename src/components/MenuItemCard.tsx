import { MenuItem } from '@/types';
import { useCartStore } from '@/store';
import { VegBadge } from './VegBadge';
import { formatCurrency } from '@/lib/format';
import { Minus, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export function MenuItemCard({ item, index = 0 }: { item: MenuItem; index?: number }) {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find((i) => i.item.id === item.id);
  const quantity = cartItem?.quantity || 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="group flex items-center gap-4 p-3 bg-card rounded-2xl card-elevated border border-border/30 hover:border-primary/20 transition-colors"
    >
      <div className="relative h-20 w-20 flex-shrink-0">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover rounded-xl"
          loading="lazy"
        />
        <div className="absolute top-1 left-1">
          <VegBadge isVeg={item.isVeg} />
        </div>
        {quantity > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-primary text-primary-foreground text-[10px] font-black rounded-full flex items-center justify-center shadow-md"
          >
            {quantity}
          </motion.div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-bold text-foreground leading-tight truncate">{item.name}</h3>
        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.description}</p>
        <div className="flex items-center justify-between mt-2.5">
          <span className="text-sm font-mono font-black text-foreground">{formatCurrency(item.price)}</span>
          {quantity === 0 ? (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => addItem(item)}
              className="h-8 px-5 bg-primary text-primary-foreground text-xs font-bold rounded-xl transition-colors hover:opacity-90 shadow-sm shadow-primary/20"
            >
              ADD +
            </motion.button>
          ) : (
            <div className="flex items-center gap-1.5 bg-secondary/60 rounded-xl p-0.5 border border-border/50">
              <button
                onClick={() => updateQuantity(item.id, quantity - 1)}
                className="h-7 w-7 flex items-center justify-center rounded-lg bg-background text-foreground hover:bg-muted transition-colors"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-black text-foreground w-5 text-center font-mono">{quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, quantity + 1)}
                className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
