import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuItems } from '@/data/menu';
import { useCartStore } from '@/store';
import { MenuItemCard } from '@/components/MenuItemCard';
import { CartSheet } from '@/components/CartSheet';
import { formatCurrency } from '@/lib/format';
import { ShoppingBag, Search, Leaf, ClipboardList, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const categories = ['All', 'Starters', 'Main Course', 'Sides', 'Drinks', 'Desserts'] as const;

const categoryEmojis: Record<string, string> = {
  'All': '🍽️',
  'Starters': '🥗',
  'Main Course': '🍛',
  'Sides': '🫓',
  'Drinks': '🥤',
  'Desserts': '🍮',
};

export default function CustomerMenu() {
  const { tableId } = useParams<{ tableId: string }>();
  const navigate = useNavigate();
  const { setTableId, getItemCount, getTotal } = useCartStore();
  const [category, setCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (tableId) setTableId(tableId);
  }, [tableId, setTableId]);

  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (vegOnly && !item.isVeg) return false;
      if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [category, vegOnly, search]);

  const itemCount = getItemCount();
  const total = getTotal();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
                🍽️ Vyanjan
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">Table {tableId?.padStart(2, '0')} · Scan → Order → Enjoy</p>
            </div>
            <button
              onClick={() => navigate(`/menu/${tableId}/status`)}
              className="p-2.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors relative"
            >
              <ClipboardList className="h-5 w-5" />
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-secondary/60 text-foreground placeholder:text-muted-foreground rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 border border-border/50"
            />
          </div>

          {/* Category Pills + Veg Filter */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                vegOnly
                  ? 'bg-success/10 text-success border-success/30 shadow-sm shadow-success/10'
                  : 'bg-secondary/60 text-secondary-foreground border-border/50'
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              Veg
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  category === cat
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                    : 'bg-secondary/60 text-secondary-foreground border border-border/50'
                }`}
              >
                <span>{categoryEmojis[cat]}</span>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Menu Items */}
      <main className="px-4 pt-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, index) => (
            <MenuItemCard key={item.id} item={item} index={index} />
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-muted-foreground text-sm font-medium">No dishes found</p>
            <p className="text-muted-foreground/60 text-xs mt-1">Try a different search or category</p>
          </div>
        )}
      </main>

      {/* Floating Cart Bar */}
      {itemCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-0 left-0 right-0 p-4 z-30"
        >
          <button
            onClick={() => setCartOpen(true)}
            className="w-full flex items-center justify-between bg-primary text-primary-foreground py-4 px-5 rounded-2xl shadow-xl shadow-primary/30 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 flex items-center justify-center bg-background text-foreground text-[10px] font-black rounded-full"
                >
                  {itemCount}
                </motion.span>
              </div>
              <span className="text-sm font-bold">
                {itemCount} item{itemCount > 1 ? 's' : ''} added
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black font-mono">{formatCurrency(total)}</span>
              <Sparkles className="h-4 w-4 opacity-70" />
            </div>
          </button>
        </motion.div>
      )}

      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
