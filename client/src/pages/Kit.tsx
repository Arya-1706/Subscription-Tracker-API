import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Modal } from '@/components/ui/Modal';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function Kit() {
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState('');

  return (
    <main className="min-h-dvh bg-bg px-6 py-10 text-fg">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="success">Development preview</Badge>
            <h1 className="mt-3 text-3xl font-bold">
              Subscription Tracker UI Kit
            </h1>
            <p className="mt-2 text-sm text-muted">
              Reusable components and design system preview.
            </p>
          </div>

          <ThemeToggle />
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Loading</Button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Badges</h2>
          <div className="flex flex-wrap gap-3">
            <Badge>Default</Badge>
            <Badge variant="success">Active</Badge>
            <Badge variant="warning">Trial ending</Badge>
            <Badge variant="danger">Canceled</Badge>
          </div>
        </section>

        <section className="max-w-md space-y-4">
          <h2 className="text-xl font-semibold">Form fields</h2>
          <Field
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            hint="Enter your account email."
          />
          <Field
            label="Password"
            type="password"
            placeholder="Enter password"
            error="Example validation message."
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Cards</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <p className="text-sm text-muted">Monthly spending</p>
              <p className="mt-2 text-3xl font-bold tabular-nums">
                ₹2,499
              </p>
              <Badge variant="success">Within budget</Badge>
            </Card>

            <Card>
              <p className="text-sm text-muted">Active subscriptions</p>
              <p className="mt-2 text-3xl font-bold tabular-nums">
                08
              </p>
              <p className="mt-2 text-sm text-muted">
                Across all categories
              </p>
            </Card>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Skeleton loading</h2>
          <Card className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </Card>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Modal</h2>
          <Button onClick={() => setModalOpen(true)}>
            Open modal preview
          </Button>

          <Modal
            open={modalOpen}
            onOpenChange={setModalOpen}
            title="UI Kit Modal"
            description="This is a preview of your reusable modal component."
          >
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Radix Dialog handles keyboard focus and Escape-to-close.
              </p>
              <Button onClick={() => setModalOpen(false)}>
                Close modal
              </Button>
            </div>
          </Modal>
        </section>
      </div>
    </main>
  );
}