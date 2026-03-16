import { Order } from '@/types';

const statusConfig: Record<Order['status'], { label: string; className: string }> = {
  Pending: { label: 'Pending', className: 'bg-warning/15 text-warning border-warning/20' },
  Preparing: { label: 'Preparing', className: 'bg-primary/15 text-primary border-primary/20' },
  Ready: { label: 'Ready', className: 'bg-success/15 text-success border-success/20' },
  Served: { label: 'Served', className: 'bg-muted text-muted-foreground border-muted' },
  Paid: { label: 'Paid', className: 'bg-muted text-muted-foreground border-muted' },
};

export function StatusBadge({ status }: { status: Order['status'] }) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold tracking-wide uppercase border ${config.className}`}>
      {status === 'Preparing' && <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current animate-pulse" />}
      {config.label}
    </span>
  );
}
