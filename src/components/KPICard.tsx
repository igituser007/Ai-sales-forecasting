/**
 * KPI Card Components
 * Display key performance indicators in card format
 */

import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Percent,
  Activity,
  Package,
  Calendar,
  AlertTriangle,
  Target,
} from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    label: string;
  };
  color?: 'blue' | 'green' | 'purple' | 'amber' | 'red' | 'gray';
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'text-blue-600',
    accent: 'text-blue-700',
  },
  green: {
    bg: 'bg-green-50',
    icon: 'text-green-600',
    accent: 'text-green-700',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'text-purple-600',
    accent: 'text-purple-700',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'text-amber-600',
    accent: 'text-amber-700',
  },
  red: {
    bg: 'bg-red-50',
    icon: 'text-red-600',
    accent: 'text-red-700',
  },
  gray: {
    bg: 'bg-gray-50',
    icon: 'text-gray-600',
    accent: 'text-gray-700',
  },
};

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'blue',
}) => {
  const colors = colorClasses[color];
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-lg ${colors.bg}`}>
          <div className={colors.icon}>
            {icon}
          </div>
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${trend.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend.value >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            <span className="font-medium">{trend.value >= 0 ? '+' : ''}{trend.value.toFixed(1)}%</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className={`text-2xl font-bold mt-1 ${colors.accent}`}>{value}</p>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        )}
        {trend && (
          <p className="text-xs text-gray-400 mt-1">{trend.label}</p>
        )}
      </div>
    </div>
  );
};

interface KPIDashboardProps {
  totalRevenue: number;
  totalUnits: number;
  averageOrderValue: number;
  profitMargin: number | null;
  revenueGrowthRate: number;
  revenueVolatility: number;
  volatilityClassification: string;
  bestMonth: { period: string; revenue: number } | null;
  worstMonth: { period: string; revenue: number } | null;
  productConcentration: number;
  concentrationRisk: string;
  seasonalityStrength: number;
}

export const KPIDashboard: React.FC<KPIDashboardProps> = ({
  totalRevenue,
  totalUnits,
  averageOrderValue,
  profitMargin,
  revenueGrowthRate,
  revenueVolatility,
  volatilityClassification,
  bestMonth,
  worstMonth,
  productConcentration,
  concentrationRisk,
  seasonalityStrength,
}) => {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number): string => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(0);
  };

  return (
    <div className="space-y-6">
      {/* Primary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon={<DollarSign size={24} />}
          trend={{
            value: revenueGrowthRate,
            label: 'Overall growth',
          }}
          color="blue"
        />
        <KPICard
          title="Units Sold"
          value={formatNumber(totalUnits)}
          icon={<ShoppingCart size={24} />}
          color="green"
        />
        <KPICard
          title="Avg Order Value"
          value={formatCurrency(averageOrderValue)}
          icon={<Target size={24} />}
          color="purple"
        />
        {profitMargin !== null && (
          <KPICard
            title="Profit Margin"
            value={`${profitMargin.toFixed(1)}%`}
            icon={<Percent size={24} />}
            color={profitMargin > 20 ? 'green' : profitMargin > 10 ? 'amber' : 'red'}
          />
        )}
        {profitMargin === null && (
          <KPICard
            title="Revenue Growth"
            value={`${revenueGrowthRate >= 0 ? '+' : ''}${revenueGrowthRate.toFixed(1)}%`}
            icon={revenueGrowthRate >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
            color={revenueGrowthRate > 0 ? 'green' : revenueGrowthRate < 0 ? 'red' : 'gray'}
          />
        )}
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Revenue Volatility"
          value={`${revenueVolatility.toFixed(1)}%`}
          subtitle={volatilityClassification}
          icon={<Activity size={24} />}
          color={volatilityClassification === 'Low' ? 'green' : volatilityClassification === 'Moderate' ? 'amber' : 'red'}
        />
        <KPICard
          title="Product Concentration"
          value={`${productConcentration.toFixed(1)}%`}
          subtitle={`${concentrationRisk} Risk`}
          icon={<Package size={24} />}
          color={concentrationRisk === 'Low' ? 'green' : concentrationRisk === 'Moderate' ? 'amber' : 'red'}
        />
        {bestMonth && (
          <KPICard
            title="Best Month"
            value={formatCurrency(bestMonth.revenue)}
            subtitle={bestMonth.period}
            icon={<Calendar size={24} />}
            color="green"
          />
        )}
        {worstMonth && (
          <KPICard
            title="Worst Month"
            value={formatCurrency(worstMonth.revenue)}
            subtitle={worstMonth.period}
            icon={<AlertTriangle size={24} />}
            color="amber"
          />
        )}
      </div>

      {/* Seasonality Indicator */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-500">Seasonality Strength</h3>
            <p className="text-lg font-semibold text-gray-900 mt-1">
              {seasonalityStrength > 0.5 ? 'Strong' : seasonalityStrength > 0.25 ? 'Moderate' : 'Weak'} Seasonal Pattern
            </p>
          </div>
          <div className="w-32">
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 rounded-full h-2 transition-all duration-500"
                style={{ width: `${Math.min(100, seasonalityStrength * 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right">
              {(seasonalityStrength * 100).toFixed(0)}% strength
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ForecastSummaryProps {
  nextMonthPrediction: number;
  sixMonthPrediction: number;
  yearEndPrediction: number;
  expectedGrowth: number;
  mae: number;
  rmse: number;
  r2: number;
  trendDirection: string;
}

export const ForecastSummary: React.FC<ForecastSummaryProps> = ({
  nextMonthPrediction,
  sixMonthPrediction,
  yearEndPrediction,
  expectedGrowth,
  mae,
  rmse,
  r2,
  trendDirection,
}) => {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Forecast Summary</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-600">Next Month</p>
          <p className="text-xl font-bold text-blue-700">{formatCurrency(nextMonthPrediction)}</p>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-gray-600">6 Months</p>
          <p className="text-xl font-bold text-green-700">{formatCurrency(sixMonthPrediction)}</p>
        </div>
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <p className="text-sm text-gray-600">12 Months</p>
          <p className="text-xl font-bold text-purple-700">{formatCurrency(yearEndPrediction)}</p>
        </div>
        <div className={`text-center p-4 rounded-lg ${expectedGrowth >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
          <p className="text-sm text-gray-600">Expected Growth</p>
          <p className={`text-xl font-bold ${expectedGrowth >= 0 ? 'text-green-700' : 'text-red-700'}`}>
            {expectedGrowth >= 0 ? '+' : ''}{expectedGrowth.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Model Performance</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Trend</p>
            <p className={`font-semibold ${
              trendDirection === 'Increasing' ? 'text-green-600' : 
              trendDirection === 'Decreasing' ? 'text-red-600' : 'text-gray-600'
            }`}>{trendDirection}</p>
          </div>
          <div>
            <p className="text-gray-500">R² Score</p>
            <p className="font-semibold text-gray-900">{(r2 * 100).toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-gray-500">MAE</p>
            <p className="font-semibold text-gray-900">{formatCurrency(mae)}</p>
          </div>
          <div>
            <p className="text-gray-500">RMSE</p>
            <p className="font-semibold text-gray-900">{formatCurrency(rmse)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
