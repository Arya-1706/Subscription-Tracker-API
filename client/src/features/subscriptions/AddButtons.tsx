import { Plus } from 'lucide-react';

import { Button } from '../../components/ui/Button';
import { useAddSubscription } from './AddSubscriptionProvider';

export function AddButton({ className }: { className?: string }) {
  const { openAdd } = useAddSubscription();

  return (
    <Button className={className} onClick={() => openAdd()}>
      <Plus className="size-4" aria-hidden="true" />
      Add subscription
    </Button>
  );
}

export function FloatingAddButton() {
  const { openAdd } = useAddSubscription();

  return (
    <button
      type="button"
      onClick={() => openAdd()}
      aria-label="Add subscription"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 grid size-14 place-items-center rounded-full bg-primary text-on-primary shadow-lg transition-colors hover:bg-primary-hover lg:hidden"
    >
      <Plus className="size-6" aria-hidden="true" />
    </button>
  );
}