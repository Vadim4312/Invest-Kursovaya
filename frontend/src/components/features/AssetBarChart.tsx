import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { PortfolioAsset } from '../../types';

interface AssetBarChartProps {
  assets: PortfolioAsset[];
}

export function AssetBarChart({ assets }: AssetBarChartProps) {
  const data = assets.map((asset) => {
    const currentValue = parseFloat(asset.current_value || '0');
    const invested = parseFloat(asset.quantity) * parseFloat(asset.average_price);
    const profitLoss = currentValue - invested;

    return {
      name: asset.ticker,
      invested: invested,
      current: currentValue,
      profitLoss: profitLoss,
    };
  });

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="name" tick={{ fill: '#6B7280', fontSize: 12 }} />
          <YAxis
            tick={{ fill: '#6B7280', fontSize: 12 }}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              `$${value.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}`,
              name === 'invested' ? 'Инвестировано' : 'Текущая стоимость',
            ]}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Bar dataKey="invested" name="Инвестировано" fill="#94A3B8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="current" name="Текущая" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.profitLoss >= 0 ? '#059669' : '#DC2626'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
