import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getPortfolios, createPortfolio, getPortfolioSummary } from '../api/portfolios';
import type { Portfolio, PortfolioSummary } from '../types';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { formatDate, formatCurrency, formatPercent } from '../utils/formatters';

const COLORS = ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED'];

interface PortfolioWithSummary extends Portfolio {
  summary?: PortfolioSummary;
}

export function DashboardPage() {
  const [portfolios, setPortfolios] = useState<PortfolioWithSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    loadPortfolios();
  }, []);

  const loadPortfolios = async () => {
    try {
      const data = await getPortfolios();
      const portfoliosWithSummary = await Promise.all(
        data.map(async (portfolio) => {
          try {
            const summary = await getPortfolioSummary(portfolio.id);
            return { ...portfolio, summary };
          } catch {
            return portfolio;
          }
        })
      );
      setPortfolios(portfoliosWithSummary);
    } catch (error) {
      console.error('Failed to load portfolios:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;

    try {
      const portfolio = await createPortfolio({
        name: newName,
        description: newDescription || undefined,
      });
      setPortfolios([...portfolios, portfolio]);
      setShowCreate(false);
      setNewName('');
      setNewDescription('');
    } catch (error) {
      console.error('Failed to create portfolio:', error);
    }
  };

  const totalValue = portfolios.reduce(
    (sum, p) => sum + parseFloat(p.summary?.total_value || '0'),
    0
  );
  const totalInvested = portfolios.reduce(
    (sum, p) => sum + parseFloat(p.summary?.total_invested || '0'),
    0
  );
  const totalProfitLoss = totalValue - totalInvested;
  const totalReturn = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

  const pieData = portfolios
    .filter((p) => p.summary && parseFloat(p.summary.total_value) > 0)
    .map((p, index) => ({
      name: p.name,
      value: parseFloat(p.summary!.total_value),
      color: COLORS[index % COLORS.length],
    }));

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <span className="text-gray-500">Загрузка портфелей...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Главная</h1>
        <Button onClick={() => setShowCreate(true)}>+ Новый портфель</Button>
      </div>

      {portfolios.length > 0 && totalValue > 0 && (
        <div className="grid gap-6 md:grid-cols-5 mb-8">
          <Card className="md:col-span-3">
            <CardContent className="py-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Общая стоимость</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalValue)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Инвестировано</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalInvested)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Прибыль / Убыток</p>
                  <p className={`text-2xl font-bold ${totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(totalProfitLoss)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Доходность</p>
                  <p className={`text-2xl font-bold ${totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatPercent(totalReturn)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardContent className="py-4">
              <p className="text-sm text-gray-500 mb-2 text-center">Распределение портфелей</p>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {pieData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-1 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-gray-600">{entry.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {showCreate && (
        <Card className="mb-6">
          <CardContent className="space-y-4">
            <Input
              label="Название портфеля"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Мой инвестиционный портфель"
            />
            <Input
              label="Описание (необязательно)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Акции и криптовалюта"
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate}>Создать</Button>
              <Button variant="secondary" onClick={() => setShowCreate(false)}>
                Отмена
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <h2 className="text-lg font-semibold text-gray-900 mb-4">Мои портфели</h2>

      {portfolios.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-gray-500 mb-4">Пока нет портфелей</p>
            <Button onClick={() => setShowCreate(true)}>Создать первый портфель</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {portfolios.map((portfolio, index) => {
            const value = parseFloat(portfolio.summary?.total_value || '0');
            const profitLoss = parseFloat(portfolio.summary?.profit_loss || '0');
            const profitPercent = parseFloat(portfolio.summary?.profit_loss_percent || '0');

            return (
              <Link key={portfolio.id} to={`/portfolio/${portfolio.id}`}>
                <Card className="hover:border-blue-300 hover:shadow-md transition-all cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-900">{portfolio.name}</h2>
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {portfolio.description && (
                      <p className="text-gray-600 text-sm mb-3">{portfolio.description}</p>
                    )}
                    {portfolio.summary && value > 0 ? (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-500">Стоимость</span>
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCurrency(value)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-500">Прибыль</span>
                          <span className={`text-sm font-semibold ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(profitLoss)} ({formatPercent(profitPercent)})
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-500">Активов</span>
                          <span className="text-sm text-gray-900">
                            {portfolio.summary.assets.length}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">Пока нет активов</p>
                    )}
                    <p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100">
                      Создан {formatDate(portfolio.created_at)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
