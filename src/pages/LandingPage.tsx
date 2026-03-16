import { useNavigate } from 'react-router-dom';
import { ChefHat, QrCode, Shield, UtensilsCrossed, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const navigate = useNavigate();

  const cards = [
    {
      onClick: () => navigate('/menu/1'),
      icon: <QrCode className="h-5 w-5 text-primary" />,
      bg: 'bg-primary/10',
      title: 'Customer Menu',
      desc: 'Demo as Table 01',
      emoji: '🍽️',
    },
    {
      onClick: () => navigate('/kitchen'),
      icon: <ChefHat className="h-5 w-5 text-warning" />,
      bg: 'bg-warning/10',
      title: 'Kitchen Dashboard',
      desc: 'View & manage live orders',
      emoji: '👨‍🍳',
    },
    {
      onClick: () => navigate('/admin'),
      icon: <Shield className="h-5 w-5 text-muted-foreground" />,
      bg: 'bg-secondary',
      title: 'Admin Panel',
      desc: 'Manage menu, orders & tables',
      emoji: '⚙️',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 15 }}
          className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 shadow-lg shadow-primary/10"
        >
          <span className="text-4xl">🍛</span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl font-black tracking-tight text-foreground text-center"
        >
          Vyanjan
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-base text-muted-foreground mt-2 text-center max-w-xs"
        >
          Smart restaurant ordering. Scan QR → Order → Track — no waiting! 🚀
        </motion.p>

        {/* Quick Access Cards */}
        <div className="w-full max-w-sm mt-10 space-y-3">
          {cards.map((card, index) => (
            <motion.button
              key={card.title}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              onClick={card.onClick}
              className="w-full flex items-center gap-4 p-4 bg-card rounded-2xl card-elevated text-left border border-border/30 hover:border-primary/20 transition-colors"
            >
              <div className={`h-12 w-12 ${card.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                {card.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-foreground">{card.emoji} {card.title}</h3>
                <p className="text-xs text-muted-foreground">{card.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <footer className="py-6 text-center">
        <p className="text-xs text-muted-foreground">© 2026 Vyanjan · Smart Restaurant System ✨</p>
      </footer>
    </div>
  );
}
