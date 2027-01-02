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

interface AddSubscriptionOptions {
  preset?: Preset;
  trial?: boolean;
}

type OpenAddArgument = Preset | AddSubscriptionOptions;

interface AddSubscriptionContextValue {
  isOpen: boolean;
  preset: Preset | undefined;
  initialTrial: boolean;
  openAdd: (options?: OpenAddArgument) => void;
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
  const [initialTrial, setInitialTrial] = useState(false);

  const openAdd = useCallback((options?: OpenAddArgument) => {
    if (options && 'key' in options) {
      setPreset(options);
      setInitialTrial(false);
    } else {
      setPreset(options?.preset);
      setInitialTrial(options?.trial ?? false);
    }

    setIsOpen(true);
  }, []);

  const closeAdd = useCallback(() => {
    setIsOpen(false);
    setPreset(undefined);
    setInitialTrial(false);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      preset,
      initialTrial,
      openAdd,
      closeAdd,
    }),
    [isOpen, preset, initialTrial, openAdd, closeAdd],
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
          initialTrial={initialTrial}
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