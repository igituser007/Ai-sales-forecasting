/**
 * Charts Component
 * Interactive visualizations using Recharts
 */

import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
} from 'recharts';
import {
  MonthlyAggregation,
  ForecastResult,
  ProductAggregation,
  KPIMetrics,
} from '../types';
import { formatCurrency } from '../modules/kpiCalculation';

const COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#84CC16', // lime
];

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const ChartContainer: React.FC<ChartContainerProps> = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    <div className="h-80">
      {children}
    </div>
  </div>
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const currencyFormatter = (value: any) => {
  if (value === undefined || value === null) return '';
  const numVal = typeof value === 'number' ? value : parseFloat(value);
  return formatCurrency(numVal);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const percentFormatter = (value: any) => {
  if (value === undefined || value === null) return '';
  const numVal = typeof value === 'number' ? value : parseFloat(value);
  return `${numVal > 0 ? '+' : ''}${numVal.toFixed(1)}%`;
};

interface RevenueTrendChartProps {
  data: MonthlyAggregation[];
}

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({ data }) => {
  const chartData = data.map(d => ({
    period: d.period,
    revenue: d.totalRevenue,
    units: d.totalUnits,
  }));

  return (
    <ChartContainer 
      title="Revenue Trend" 
      subtitle="Monthly revenue over time"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="period" 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
          />
          <YAxis 
            yAxisId="left"
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}K`}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
          />
          <Tooltip 
            formatter={currencyFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar 
            yAxisId="left"
            dataKey="revenue" 
            name="Revenue" 
            fill="#3B82F6" 
            radius={[4, 4, 0, 0]}
            opacity={0.8}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="units" 
            name="Units Sold"
            stroke="#10B981" 
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface ForecastChartProps {
  forecast: ForecastResult;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ forecast }) => {
  const chartData = forecast.combinedData.map(d => ({
    period: d.dateStr,
    actual: d.actual,
    predicted: Math.round(d.predicted),
    upperBound: Math.round(d.upperBound),
    lowerBound: Math.round(d.lowerBound),
    isHistorical: d.isHistorical,
  }));

  return (
    <ChartContainer 
      title="Revenue Forecast" 
      subtitle={`12-month forecast with ${(forecast.metrics.r2 * 100).toFixed(0)}% confidence`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="period" 
            tick={{ fontSize: 11 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}K`}
          />
          <Tooltip 
            formatter={currencyFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="upperBound"
            stroke="none"
            fill="url(#colorConfidence)"
            name="Confidence Range"
          />
          <Area
            type="monotone"
            dataKey="lowerBound"
            stroke="none"
            fill="white"
            legendType="none"
          />
          <Line 
            type="monotone" 
            dataKey="actual" 
            name="Actual Revenue"
            stroke="#10B981" 
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="predicted" 
            name="Forecast"
            stroke="#3B82F6" 
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface ProductChartProps {
  data: ProductAggregation[];
}

export const ProductPieChart: React.FC<ProductChartProps> = ({ data }) => {
  const chartData = data.slice(0, 6).map(d => ({
    name: d.product,
    value: d.totalRevenue,
    percentage: d.percentage,
  }));

  return (
    <ChartContainer 
      title="Revenue by Product" 
      subtitle="Product contribution to total revenue"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
            label={({ percent }) => (percent ?? 0) > 0.05 ? `${((percent ?? 0) * 100).toFixed(0)}%` : ''}
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={currencyFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend 
            layout="vertical" 
            align="right" 
            verticalAlign="middle"
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface GrowthChartProps {
  kpis: KPIMetrics;
  monthlyData: MonthlyAggregation[];
}

export const GrowthChart: React.FC<GrowthChartProps> = ({ kpis, monthlyData }) => {
  const chartData = monthlyData.slice(1).map((d, i) => ({
    period: d.period,
    growthRate: kpis.monthlyGrowthRates[i] || 0,
    revenue: d.totalRevenue,
  }));

  return (
    <ChartContainer 
      title="Monthly Growth Rate" 
      subtitle="Month-over-month revenue change"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="period" 
            tick={{ fontSize: 11 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `${value.toFixed(0)}%`}
          />
          <Tooltip 
            formatter={percentFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar 
            dataKey="growthRate" 
            name="Growth Rate"
            radius={[4, 4, 0, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.growthRate >= 0 ? '#10B981' : '#EF4444'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface SeasonalityChartProps {
  forecast: ForecastResult;
}

export const SeasonalityChart: React.FC<SeasonalityChartProps> = ({ forecast }) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const chartData = monthNames.map((name, index) => ({
    month: name,
    factor: ((forecast.seasonality.pattern[index] || 1) - 1) * 100,
    baseline: 0,
  }));

  return (
    <ChartContainer 
      title="Seasonality Pattern" 
      subtitle="Monthly deviation from average"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
          />
          <YAxis 
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `${value > 0 ? '+' : ''}${value.toFixed(0)}%`}
          />
          <Tooltip 
            formatter={percentFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Bar 
            dataKey="factor" 
            name="Seasonal Factor"
            radius={[4, 4, 0, 0]}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.factor >= 0 ? '#3B82F6' : '#F59E0B'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface ProductBarChartProps {
  data: ProductAggregation[];
}

export const ProductBarChart: React.FC<ProductBarChartProps> = ({ data }) => {
  const chartData = data.slice(0, 8).map(d => ({
    product: d.product.length > 15 ? d.product.slice(0, 15) + '...' : d.product,
    revenue: d.totalRevenue,
    units: d.totalUnits,
    aov: d.averageOrderValue,
  }));

  return (
    <ChartContainer 
      title="Product Performance" 
      subtitle="Revenue and units by product"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            type="number"
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}K`}
          />
          <YAxis 
            type="category"
            dataKey="product" 
            tick={{ fontSize: 11 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            width={100}
          />
          <Tooltip 
            formatter={currencyFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar 
            dataKey="revenue" 
            name="Revenue" 
            fill="#3B82F6" 
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};

interface ProfitMarginChartProps {
  data: MonthlyAggregation[];
}

export const ProfitMarginChart: React.FC<ProfitMarginChartProps> = ({ data }) => {
  const chartData = data
    .filter(d => d.totalProfit !== null)
    .map(d => ({
      period: d.period,
      revenue: d.totalRevenue,
      profit: d.totalProfit || 0,
      margin: d.totalRevenue > 0 ? ((d.totalProfit || 0) / d.totalRevenue) * 100 : 0,
    }));

  if (chartData.length === 0) return null;

  return (
    <ChartContainer 
      title="Profit Analysis" 
      subtitle="Revenue, profit, and margin over time"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis 
            dataKey="period" 
            tick={{ fontSize: 11 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            yAxisId="left"
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}K`}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            tickFormatter={(value: number) => `${value.toFixed(0)}%`}
          />
          <Tooltip 
            formatter={currencyFormatter}
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar 
            yAxisId="left"
            dataKey="revenue" 
            name="Revenue" 
            fill="#3B82F6" 
            radius={[4, 4, 0, 0]}
            opacity={0.8}
          />
          <Bar 
            yAxisId="left"
            dataKey="profit" 
            name="Profit" 
            fill="#10B981" 
            radius={[4, 4, 0, 0]}
            opacity={0.8}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="margin" 
            name="Margin %"
            stroke="#F59E0B" 
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
};
