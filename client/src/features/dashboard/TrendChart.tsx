import { useMemo, useState } from 'react';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { CardHeader } from '@/components/ui/Card';

import { spendByMonth, type CalcSub } from '@/lib/calc';
import { utcDay } from '@/lib/date';
import { money } from '@/lib/format';

const RANGES = {
  'last-6': {
    label: 'Last 6 months',
    offset: -5,
    count: 6,
  },
  'last-12': {
    label: 'Last 12 months',
    offset: -11,
    count: 12,
  },
  'next-6': {
    label: 'Next 6 months',
    offset: 0,
    count: 6,
  },
} as const;

type RangeKey = keyof typeof RANGES;

const monthName = (month: string) =>
  utcDay(month + '-01').format('MMM');

interface TrendChartProps {
  all: CalcSub[];
  currency: string;
  now: Date;
}

export default function TrendChart({
  all,
  currency,
  now,
}: TrendChartProps) {
  const [range, setRange] = useState<RangeKey>('last-6');

  const selectedRange = RANGES[range];

  const current = utcDay(now).format('YYYY-MM');

  const data = useMemo(
    () =>
      spendByMonth(
        all,
        currency,
        utcDay(now)
          .startOf('month')
          .add(selectedRange.offset, 'month')
          .format('YYYY-MM'),
        selectedRange.count,
      ),
    [all, currency, now, selectedRange],
  );

  const axis = useMemo(
    () =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        notation: 'compact',
        maximumFractionDigits: 1,
      }),
    [currency],
  );

  return (
    <figure>
      <CardHeader
        title="Spending trend"
        action={
          <select
            aria-label="Chart range"
            value={range}
            onChange={(event) =>
              setRange(event.target.value as RangeKey)
            }
            className="h-9 rounded-lg border border-line bg-surface px-3 text-sm"
          >
            {Object.entries(RANGES).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
        }
      />

      <div aria-hidden>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: 0 }}
            barCategoryGap="22%"
          >
            <CartesianGrid
              stroke="var(--line)"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              tickFormatter={monthName}
              stroke="var(--muted)"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="var(--muted)"
              tickLine={false}
              axisLine={false}
              width={46}
              tickFormatter={(value) => axis.format(value)}
            />

            <Tooltip
              cursor={{
                fill: 'var(--surface-2)',
                opacity: 0.5,
              }}
              labelFormatter={(month) =>
                monthName(String(month))
              }
              formatter={(value) =>
                money(Number(value), currency)
              }
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 12,
                color: 'var(--fg)',
              }}
            />

            <Bar
              dataKey="total"
              radius={[8, 8, 0, 0]}
              maxBarSize={44}
            >
              {data.map((item) => (
                <Cell
                  key={item.month}
                  fill={
                    item.month === current
                      ? 'var(--bar-active)'
                      : 'var(--bar)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <figcaption className="mt-2 text-xs text-muted">
        Estimated from your current prices and renewal dates.
        The darker bar is this month.
      </figcaption>

      <table className="sr-only">
        <caption>Estimated spend per month</caption>

        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.month}>
              <td>{monthName(item.month)}</td>
              <td>{money(item.total, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}