import { Card } from '@/components/ui/Card';
import { money } from '@/lib/format';

interface CategorySpending {
  category: string;
  monthly: number;
}

interface CategoryBudgetListProps {
  categories: CategorySpending[];
  budget: number;
  currency: string;
}

const formatCategory = (category: string) =>
  category.charAt(0).toUpperCase() + category.slice(1);

export function CategoryBudgetList({
  categories,
  budget,
  currency,
}: CategoryBudgetListProps) {
  if (categories.length === 0) {
    return (
      <Card className="h-full">
        <h2 className="font-display text-lg font-semibold text-fg">
          Spending by category
        </h2>

        <p className="mt-3 text-sm text-muted">
          No paid active subscriptions to break down yet.
        </p>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <div>
        <h2 className="font-display text-lg font-semibold text-fg">
          Spending by category
        </h2>

        <p className="mt-1 text-sm text-muted">
          Monthly subscription costs across your categories.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {categories.map(({ category, monthly }) => {
          const percent =
            budget > 0
              ? (monthly / budget) * 100
              : 0;

          const progress = Math.min(percent, 100);

          return (
            <div key={category}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-fg">
                  {formatCategory(category)}
                </span>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-sm font-medium tabular-nums text-fg">
                    {money(monthly, currency)}
                  </span>

                  {budget > 0 && (
                    <span className="text-xs tabular-nums text-muted">
                      {Math.round(percent)}%
                    </span>
                  )}
                </div>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-bar"
                role="progressbar"
                aria-label={`${formatCategory(category)} spending as a share of monthly budget`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {budget <= 0 && (
        <p className="mt-6 border-t border-line pt-4 text-xs text-muted">
          Set a monthly budget to see category-wise progress.
        </p>
      )}
    </Card>
  );
}