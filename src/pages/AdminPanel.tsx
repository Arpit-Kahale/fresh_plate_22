import { useState, useEffect } from 'react';
import { useAdminStore, useOrderStore } from '@/store';
import { menuItems as initialMenu } from '@/data/menu';
import { MenuItem, Order } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { VegBadge } from '@/components/VegBadge';
import { formatCurrency } from '@/lib/format';
import { QRCodeSVG } from 'qrcode.react';
import {
  LayoutDashboard, UtensilsCrossed, ClipboardList, QrCode, LogOut,
  Plus, Pencil, Trash2, X
} from 'lucide-react';

type Tab = 'dashboard' | 'menu' | 'orders' | 'qr';

const PUBLISHED_URL = 'https://fresh-plate-system.lovable.app';

export default function AdminPanel() {
  const { logout } = useAdminStore();
  const { orders, updateOrderStatus, fetchOrders, subscribeToOrders } = useOrderStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [menuData, setMenuData] = useState<MenuItem[]>(initialMenu);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchOrders();
    const unsub = subscribeToOrders();
    return unsub;
  }, [fetchOrders, subscribeToOrders]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'menu', label: 'Menu', icon: <UtensilsCrossed className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'qr', label: 'QR Codes', icon: <QrCode className="h-4 w-4" /> },
  ];

  const stats = {
    totalOrders: orders.length,
    activeOrders: orders.filter((o) => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length,
    revenue: orders.filter((o) => o.status === 'Served' || o.status === 'Paid').reduce((s, o) => s + o.totalAmount, 0),
    menuItems: menuData.length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar-style Top Nav */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-tight text-foreground">⚙️ Vyanjan Admin</h1>
          <button onClick={logout} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
        <div className="px-4 pb-2 flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-secondary'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="p-4">
        {activeTab === 'dashboard' && <DashboardView stats={stats} />}
        {activeTab === 'menu' && (
          <MenuManagement
            items={menuData}
            onDelete={(id) => setMenuData((prev) => prev.filter((i) => i.id !== id))}
            onEdit={(item) => { setEditingItem(item); setShowForm(true); }}
            onAdd={() => { setEditingItem(null); setShowForm(true); }}
            showForm={showForm}
            editingItem={editingItem}
            onSave={(item) => {
              if (editingItem) {
                setMenuData((prev) => prev.map((i) => (i.id === item.id ? item : i)));
              } else {
                setMenuData((prev) => [...prev, { ...item, id: `custom-${Date.now()}` }]);
              }
              setShowForm(false);
              setEditingItem(null);
            }}
            onCancel={() => { setShowForm(false); setEditingItem(null); }}
          />
        )}
        {activeTab === 'orders' && <OrdersView orders={orders} onUpdateStatus={updateOrderStatus} />}
        {activeTab === 'qr' && <QRGenerator />}
      </main>
    </div>
  );
}

function DashboardView({ stats }: { stats: Record<string, number> }) {
  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, color: 'text-foreground', emoji: '📦' },
    { label: 'Active Orders', value: stats.activeOrders, color: 'text-primary', emoji: '🔥' },
    { label: 'Revenue', value: formatCurrency(stats.revenue), color: 'text-success', emoji: '💰' },
    { label: 'Menu Items', value: stats.menuItems, color: 'text-foreground', emoji: '🍽️' },
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="bg-card rounded-2xl card-elevated p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{card.emoji}</span>
            <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
          </div>
          <p className={`text-2xl font-black font-mono ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}

function MenuManagement({
  items, onDelete, onEdit, onAdd, showForm, editingItem, onSave, onCancel,
}: {
  items: MenuItem[];
  onDelete: (id: string) => void;
  onEdit: (item: MenuItem) => void;
  onAdd: () => void;
  showForm: boolean;
  editingItem: MenuItem | null;
  onSave: (item: MenuItem) => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-base font-bold text-foreground">Menu Items</h2>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-lg"
        >
          <Plus className="h-3.5 w-3.5" /> Add Item
        </button>
      </div>

      {showForm && <MenuItemForm item={editingItem} onSave={onSave} onCancel={onCancel} />}

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-3 bg-card rounded-xl card-elevated">
            <img src={item.image} alt={item.name} className="h-12 w-12 rounded-lg object-cover" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <VegBadge isVeg={item.isVeg} />
                <h4 className="text-sm font-semibold text-foreground truncate">{item.name}</h4>
              </div>
              <p className="text-xs text-muted-foreground">{item.category} · <span className="font-mono">{formatCurrency(item.price)}</span></p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => onEdit(item)} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDelete(item.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MenuItemForm({
  item,
  onSave,
  onCancel,
}: {
  item: MenuItem | null;
  onSave: (item: MenuItem) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Partial<MenuItem>>(
    item || { name: '', price: 0, category: 'Starters', isVeg: true, description: '', image: '' }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form as MenuItem);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-xl card-elevated p-4 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-foreground">{item ? 'Edit Item' : 'New Item'}</h3>
        <button type="button" onClick={onCancel} className="p-1 rounded hover:bg-secondary">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
      <input
        placeholder="Dish name"
        value={form.name || ''}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="w-full px-3 py-2 bg-secondary text-foreground placeholder:text-muted-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <input
          type="number"
          placeholder="Price (₹)"
          value={form.price || ''}
          onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
          className="w-full px-3 py-2 bg-secondary text-foreground placeholder:text-muted-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          required
        />
        <select
          value={form.category || 'Starters'}
          onChange={(e) => setForm({ ...form, category: e.target.value as MenuItem['category'] })}
          className="w-full px-3 py-2 bg-secondary text-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option>Starters</option>
          <option>Main Course</option>
          <option>Sides</option>
          <option>Drinks</option>
          <option>Desserts</option>
        </select>
      </div>
      <input
        placeholder="Description"
        value={form.description || ''}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        className="w-full px-3 py-2 bg-secondary text-foreground placeholder:text-muted-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <input
        placeholder="Image URL"
        value={form.image || ''}
        onChange={(e) => setForm({ ...form, image: e.target.value })}
        className="w-full px-3 py-2 bg-secondary text-foreground placeholder:text-muted-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.isVeg || false}
          onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
          className="accent-primary"
        />
        Vegetarian
      </label>
      <button
        type="submit"
        className="w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-lg text-sm"
      >
        {item ? 'Update Item' : 'Add Item'}
      </button>
    </form>
  );
}

function OrdersView({
  orders,
  onUpdateStatus,
}: {
  orders: Order[];
  onUpdateStatus: (id: string, status: Order['status']) => Promise<void>;
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-bold text-foreground">All Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-sm text-muted-foreground">No orders yet</p>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="bg-card rounded-xl card-elevated p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs font-mono text-muted-foreground">{order.id}</p>
                <p className="text-sm font-bold text-foreground">Table {order.tableId.padStart(2, '0')}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <ul className="space-y-1 text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between text-muted-foreground">
                  <span>{item.quantity}× {item.name}</span>
                  <span className="font-mono">{formatCurrency(item.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
              <span className="text-sm font-bold font-mono text-foreground">{formatCurrency(order.totalAmount)}</span>
              {order.status !== 'Paid' && order.status !== 'Served' && (
                <select
                  value={order.status}
                  onChange={(e) => onUpdateStatus(order.id, e.target.value as Order['status'])}
                  className="px-2 py-1 bg-secondary text-foreground rounded-lg text-xs font-semibold focus:outline-none"
                >
                  <option>Pending</option>
                  <option>Preparing</option>
                  <option>Ready</option>
                  <option>Served</option>
                  <option>Paid</option>
                </select>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function QRGenerator() {
  const tables = Array.from({ length: 12 }, (_, i) => i + 1);
  const [customUrl, setCustomUrl] = useState(PUBLISHED_URL);

  const downloadQR = (tableNum: number) => {
    const svg = document.getElementById(`qr-table-${tableNum}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 380;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 300, 380);
        ctx.drawImage(img, 50, 30, 200, 200);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Table ${tableNum.toString().padStart(2, '0')}`, 150, 280);
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#666666';
        ctx.fillText('Scan to view menu', 150, 310);
        ctx.fillText('& place your order', 150, 330);
        const link = document.createElement('a');
        link.download = `table-${tableNum}-qr.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="space-y-4">
      <h2 className="text-base font-bold text-foreground">📱 Table QR Codes</h2>
      <p className="text-xs text-muted-foreground">Customer Google Lens se scan kare → direct menu open hoga, koi login nahi!</p>

      <div className="bg-card rounded-2xl card-elevated p-4 space-y-2 border border-border/30">
        <label className="text-xs font-semibold text-foreground">Base URL (Published Domain)</label>
        <input
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder="https://your-domain.com"
          className="w-full px-3 py-2 bg-secondary text-foreground placeholder:text-muted-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono"
        />
        <p className="text-[10px] text-muted-foreground">QR will link to: {customUrl}/menu/1</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {tables.map((num) => (
          <div key={num} className="bg-card rounded-2xl card-elevated p-4 flex flex-col items-center border border-border/30">
            <div className="bg-white p-3 rounded-xl">
              <QRCodeSVG
                id={`qr-table-${num}`}
                value={`${customUrl}/menu/${num}`}
                size={120}
                bgColor="#ffffff"
                fgColor="#000000"
                level="H"
              />
            </div>
            <p className="text-sm font-bold text-foreground mt-3">Table {num.toString().padStart(2, '0')}</p>
            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Scan → Menu → Order</p>
            <button
              onClick={() => downloadQR(num)}
              className="mt-2 px-3 py-1.5 bg-primary text-primary-foreground text-[10px] font-bold rounded-lg hover:opacity-90"
            >
              Download PNG
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
