import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { money } from '@/lib/format';

dayjs.extend(utc);

type ProjectionItem = {
  month: string;
  total: number;
};

interface ProjectionChartProps {
  data: ProjectionItem[];
  currency: string;
}

const monthName = (month: string) =>
  dayjs.utc(`${month}-01`).format('MMM');

const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
});

export default function ProjectionChart({
  data,
  currency,
}: ProjectionChartProps) {
  return (
    <figure>
      <figcaption className="mb-2 text-sm font-medium text-fg">
        Projected spend, next 6 months
      </figcaption>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart
          data={data}
          margin={{ left: 0, right: 8, top: 8 }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="projection-fade"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="var(--chart-2)"
                stopOpacity={0.5}
              />
              <stop
                offset="100%"
                stopColor="var(--chart-2)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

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
            width={48}
            tickFormatter={(value) => compact.format(value)}
          />

          <Tooltip
            formatter={(value) => money(Number(value), currency)}
            labelFormatter={(month) => monthName(String(month))}
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              color: 'var(--fg)',
            }}
          />

          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--chart-2)"
            strokeWidth={2}
            fill="url(#projection-fade)"
          />
        </AreaChart>
      </ResponsiveContainer>

      <table className="sr-only">
        <caption>Projected spend per month</caption>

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