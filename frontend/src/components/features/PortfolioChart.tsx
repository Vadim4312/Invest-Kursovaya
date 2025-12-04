import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { PortfolioAsset } from '../../types';

interface PortfolioChartProps {
  assets: PortfolioAsset[];
}

const COLORS = ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#BE185D', '#65A30D'];

export function PortfolioChart({ assets }: PortfolioChartProps) {
  const data = assets.map((asset, index) => ({
    name: asset.ticker,
    value: parseFloat(asset.current_value || '0'),
    color: COLORS[index % COLORS.length],
  }));

  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return null;
  }

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [`$${value.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}`, 'Стоимость']}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
