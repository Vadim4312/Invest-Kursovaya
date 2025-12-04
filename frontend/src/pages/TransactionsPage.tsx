import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTransactions } from '../api/transactions';
import { getPortfolio } from '../api/portfolios';
import type { Transaction, Portfolio } from '../types';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { formatCurrency, formatQuantity, formatDateTime } from '../utils/formatters';

export function TransactionsPage() {
  const { id } = useParams<{ id: string }>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [transactionsData, portfolioData] = await Promise.all([
        getTransactions(Number(id)),
        getPortfolio(Number(id)),
      ]);
      setTransactions(transactionsData);
      setPortfolio(portfolioData);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <span className="text-gray-500">Загрузка транзакций...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link to={`/portfolio/${id}`} className="text-blue-600 hover:underline text-sm">
          ← Назад к портфелю
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        История транзакций
        {portfolio && <span className="font-normal text-gray-500"> — {portfolio.name}</span>}
      </h1>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Все транзакции</h2>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              Пока нет транзакций.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Дата</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Тип</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Актив</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Кол-во</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Цена</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDateTime(transaction.transaction_date)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          transaction.transaction_type === 'buy'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {transaction.transaction_type === 'buy' ? 'ПОКУПКА' : 'ПРОДАЖА'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{transaction.ticker}</div>
                      <div className="text-sm text-gray-500">{transaction.asset_name}</div>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900">
                      {formatQuantity(transaction.quantity)}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900">
                      {formatCurrency(transaction.price)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                      {formatCurrency(transaction.total_amount)}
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
