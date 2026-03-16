import { MenuItem } from '@/types';

export function VegBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <div className={`flex h-4 w-4 items-center justify-center border-2 ${isVeg ? 'border-success' : 'border-destructive'}`}>
      <div className={`h-2 w-2 rounded-full ${isVeg ? 'bg-success' : 'bg-destructive'}`} />
    </div>
  );
}
