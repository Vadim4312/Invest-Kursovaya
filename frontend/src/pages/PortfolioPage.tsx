import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPortfolioSummary } from '../api/portfolios';
import { getAssets } from '../api/assets';
import { createTransaction } from '../api/transactions';
import type { PortfolioSummary, Asset, CreateTransactionRequest } from '../types';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PortfolioChart } from '../components/features/PortfolioChart';
import { AssetBarChart } from '../components/features/AssetBarChart';
import { formatCurrency, formatPercent, formatQuantity } from '../utils/formatters';

export function PortfolioPage() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState('');
  const [transactionType, setTransactionType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [summaryData, assetsData] = await Promise.all([
        getPortfolioSummary(Number(id)),
        getAssets(),
      ]);
      setSummary(summaryData);
      setAssets(assetsData);
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTransaction = async () => {
    if (!selectedAsset || !quantity || !price) return;

    const data: CreateTransactionRequest = {
      asset_id: Number(selectedAsset),
      transaction_type: transactionType,
      quantity,
      price,
      transaction_date: new Date().toISOString(),
    };

    try {
      await createTransaction(Number(id), data);
      await loadData();
      setShowAddTransaction(false);
      setSelectedAsset('');
      setQuantity('');
      setPrice('');
    } catch (error) {
      console.error('Failed to add transaction:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <span className="text-gray-500">Загрузка портфеля...</span>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Портфель не найден</p>
        <Link to="/" className="text-blue-600 hover:underline">
          Вернуться на главную
        </Link>
      </div>
    );
  }

  const profitLossValue = parseFloat(summary.profit_loss);
  const profitLossColor = profitLossValue >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div>
      <div className="mb-6">
        <Link to="/" className="text-blue-600 hover:underline text-sm">
          ← На главную
        </Link>
      </div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{summary.portfolio.name}</h1>
          {summary.portfolio.description && (
            <p className="text-gray-600 mt-1">{summary.portfolio.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowAddTransaction(true)}>
            + Добавить транзакцию
          </Button>
          <Link to={`/portfolio/${id}/transactions`}>
            <Button variant="secondary">История</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-gray-500">Общая стоимость</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(summary.total_value)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-gray-500">Инвестировано</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(summary.total_invested)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-gray-500">Прибыль / Убыток</p>
            <p className={`text-2xl font-bold ${profitLossColor}`}>
              {formatCurrency(summary.profit_loss)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-gray-500">Доходность</p>
            <p className={`text-2xl font-bold ${profitLossColor}`}>
              {formatPercent(summary.profit_loss_percent)}
            </p>
          </CardContent>
        </Card>
      </div>

      {summary.assets.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900">Распределение активов</h3>
            </CardHeader>
            <CardContent>
              <PortfolioChart assets={summary.assets} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900">Доходность по активам</h3>
            </CardHeader>
            <CardContent>
              <AssetBarChart assets={summary.assets} />
            </CardContent>
          </Card>
        </div>
      )}

      {showAddTransaction && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold">Добавить транзакцию</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Актив</label>
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Выберите актив</option>
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.ticker} - {asset.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Тип</label>
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value as 'buy' | 'sell')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="buy">Покупка</option>
                  <option value="sell">Продажа</option>
                </select>
              </div>
              <Input
                label="Количество"
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="10"
              />
              <Input
                label="Цена за единицу"
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="150.00"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddTransaction}>Добавить</Button>
              <Button variant="secondary" onClick={() => setShowAddTransaction(false)}>
                Отмена
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Активы</h2>
        </CardHeader>
        <CardContent className="p-0">
          {summary.assets.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Пока нет активов. Добавьте первую транзакцию.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Актив</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Кол-во</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ср. цена</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Стоимость</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {summary.assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{asset.ticker}</div>
                      <div className="text-sm text-gray-500">{asset.asset_name}</div>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900">
                      {formatQuantity(asset.quantity)}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900">
                      {formatCurrency(asset.average_price)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {asset.current_value ? formatCurrency(asset.current_value) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
