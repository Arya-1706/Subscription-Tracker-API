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

import { money } from '@/lib/format';

interface CategoryItem {
  category: string;
  monthly: number;
}

interface CategoryChartProps {
  data: CategoryItem[];
  currency: string;
}

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

export default function CategoryChart({
  data,
  currency,
}: CategoryChartProps) {
  return (
    <figure>
      <figcaption className="mb-4 text-sm font-medium text-fg">
        Monthly spend by category
      </figcaption>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 8, right: 12, top: 4, bottom: 4 }}
            aria-hidden="true"
          >
            <CartesianGrid
              stroke="var(--line)"
              horizontal={false}
            />

            <XAxis
              type="number"
              stroke="var(--muted)"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) =>
                new Intl.NumberFormat('en', {
                  notation: 'compact',
                }).format(value)
              }
            />

            <YAxis
              type="category"
              dataKey="category"
              stroke="var(--muted)"
              tickLine={false}
              axisLine={false}
              width={130}
            />

            <Tooltip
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
              dataKey="monthly"
              radius={[0, 6, 6, 0]}
              barSize={24}
            >
              {data.map((item, index) => (
                <Cell
                  key={item.category}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="flex h-60 items-center justify-center text-sm text-muted">
          No subscription spending to display yet.
        </p>
      )}

      <table className="sr-only">
        <caption>Monthly spending by category</caption>

        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Monthly spending</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.category}>
              <td>{item.category}</td>
              <td>{money(item.monthly, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}