import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Preset } from '../../lib/presets';
import { Modal } from '../../components/ui/Modal';
import { SubscriptionForm } from './SubscriptionForm';

interface AddSubscriptionContextValue {
  isOpen: boolean;
  preset: Preset | undefined;
  openAdd: (preset?: Preset) => void;
  closeAdd: () => void;
}

const AddSubscriptionContext =
  createContext<AddSubscriptionContextValue | null>(null);

export function AddSubscriptionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState<Preset | undefined>();

  const openAdd = useCallback((selectedPreset?: Preset) => {
    setPreset(selectedPreset);
    setIsOpen(true);
  }, []);

  const closeAdd = useCallback(() => {
    setIsOpen(false);
    setPreset(undefined);
  }, []);

  const value = useMemo(
    () => ({ isOpen, preset, openAdd, closeAdd }),
    [isOpen, preset, openAdd, closeAdd],
  );

  return (
    <AddSubscriptionContext.Provider value={value}>
      {children}

      <Modal
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) closeAdd();
        }}
        title="Add subscription"
        description="Add a subscription to keep track of its cost and renewal."
      >
        <SubscriptionForm
          preset={preset}
          onSuccess={closeAdd}
          onCancel={closeAdd}
        />
      </Modal>
    </AddSubscriptionContext.Provider>
  );
}

export function useAddSubscription() {
  const context = useContext(AddSubscriptionContext);

  if (!context) {
    throw new Error(
      'useAddSubscription must be used within AddSubscriptionProvider',
    );
  }

  return context;
}