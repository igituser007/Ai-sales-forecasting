/**
 * KPI Calculation Module
 * Computes business metrics and performance indicators
 */

import {
  CleanedDataRow,
  MonthlyAggregation,
  ProductAggregation,
  KPIMetrics,
} from '../types';

/**
 * Calculate standard deviation
 */
function standardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / values.length);
}

/**
 * Calculate coefficient of variation (volatility)
 */
function coefficientOfVariation(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  return (standardDeviation(values) / mean) * 100;
}

/**
 * Classify volatility level
 */
function classifyVolatility(cv: number): 'Low' | 'Moderate' | 'High' | 'Very High' {
  if (cv < 15) return 'Low';
  if (cv < 30) return 'Moderate';
  if (cv < 50) return 'High';
  return 'Very High';
}

/**
 * Calculate Herfindahl-Hirschman Index for concentration
 */
function calculateHHI(products: ProductAggregation[]): number {
  const totalRevenue = products.reduce((sum, p) => sum + p.totalRevenue, 0);
  if (totalRevenue === 0) return 0;
  
  return products.reduce((sum, p) => {
    const share = (p.totalRevenue / totalRevenue) * 100;
    return sum + Math.pow(share, 2);
  }, 0);
}

/**
 * Classify concentration risk based on HHI
 */
function classifyConcentration(hhi: number): 'Low' | 'Moderate' | 'High' {
  if (hhi < 1500) return 'Low';
  if (hhi < 2500) return 'Moderate';
  return 'High';
}

/**
 * Calculate month-over-month growth rates
 */
function calculateGrowthRates(monthlyData: MonthlyAggregation[]): number[] {
  const growthRates: number[] = [];
  
  for (let i = 1; i < monthlyData.length; i++) {
    const previous = monthlyData[i - 1].totalRevenue;
    const current = monthlyData[i].totalRevenue;
    
    if (previous > 0) {
      const growthRate = ((current - previous) / previous) * 100;
      growthRates.push(growthRate);
    }
  }
  
  return growthRates;
}

/**
 * Detect seasonality strength using autocorrelation
 */
function detectSeasonalityStrength(monthlyData: MonthlyAggregation[]): number {
  if (monthlyData.length < 13) return 0;
  
  const revenues = monthlyData.map(m => m.totalRevenue);
  const mean = revenues.reduce((a, b) => a + b, 0) / revenues.length;
  
  // Calculate lag-12 autocorrelation (yearly seasonality)
  let numerator = 0;
  let denominator = 0;
  
  for (let i = 0; i < revenues.length - 12; i++) {
    numerator += (revenues[i] - mean) * (revenues[i + 12] - mean);
  }
  
  for (let i = 0; i < revenues.length; i++) {
    denominator += Math.pow(revenues[i] - mean, 2);
  }
  
  if (denominator === 0) return 0;
  
  const autocorrelation = numerator / denominator;
  return Math.max(0, Math.min(1, autocorrelation));
}

/**
 * Find peak and low seasons
 */
function findSeasons(monthlyData: MonthlyAggregation[]): { peak: string | null; low: string | null } {
  if (monthlyData.length === 0) {
    return { peak: null, low: null };
  }
  
  // Group by month of year
  const monthlyAverages = new Map<number, number[]>();
  
  for (const data of monthlyData) {
    const month = data.date.getMonth();
    if (!monthlyAverages.has(month)) {
      monthlyAverages.set(month, []);
    }
    monthlyAverages.get(month)!.push(data.totalRevenue);
  }
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  
  let peakMonth = 0;
  let lowMonth = 0;
  let maxAvg = -Infinity;
  let minAvg = Infinity;
  
  for (const [month, values] of monthlyAverages) {
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    if (avg > maxAvg) {
      maxAvg = avg;
      peakMonth = month;
    }
    if (avg < minAvg) {
      minAvg = avg;
      lowMonth = month;
    }
  }
  
  return {
    peak: monthNames[peakMonth],
    low: monthNames[lowMonth],
  };
}

/**
 * Calculate all KPIs from the dataset
 */
export function calculateKPIs(
  cleanedData: CleanedDataRow[],
  monthlyData: MonthlyAggregation[],
  productData: ProductAggregation[]
): KPIMetrics {
  // Basic aggregations
  const totalRevenue = cleanedData.reduce((sum, row) => sum + row.revenue, 0);
  const totalUnits = cleanedData.reduce((sum, row) => sum + row.unitsSold, 0);
  const totalTransactions = cleanedData.length;
  const averageOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  
  // Profit metrics (if cost data available)
  const hasCost = cleanedData.some(row => row.cost !== null);
  let totalProfit: number | null = null;
  let profitMargin: number | null = null;
  
  if (hasCost) {
    totalProfit = cleanedData.reduce((sum, row) => sum + (row.profit || 0), 0);
    profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : null;
  }
  
  // Growth metrics
  const growthRates = calculateGrowthRates(monthlyData);
  const averageMonthlyGrowth = growthRates.length > 0
    ? growthRates.reduce((a, b) => a + b, 0) / growthRates.length
    : 0;
  
  // Overall revenue growth (first to last period)
  let revenueGrowthRate = 0;
  if (monthlyData.length >= 2) {
    const first = monthlyData[0].totalRevenue;
    const last = monthlyData[monthlyData.length - 1].totalRevenue;
    revenueGrowthRate = first > 0 ? ((last - first) / first) * 100 : 0;
  }
  
  // Volatility metrics
  const monthlyRevenues = monthlyData.map(m => m.totalRevenue);
  const revenueVolatility = coefficientOfVariation(monthlyRevenues);
  const volatilityClassification = classifyVolatility(revenueVolatility);
  
  // Best and worst months
  let bestMonth: { period: string; revenue: number } | null = null;
  let worstMonth: { period: string; revenue: number } | null = null;
  
  if (monthlyData.length > 0) {
    const sorted = [...monthlyData].sort((a, b) => b.totalRevenue - a.totalRevenue);
    bestMonth = { period: sorted[0].period, revenue: sorted[0].totalRevenue };
    worstMonth = { period: sorted[sorted.length - 1].period, revenue: sorted[sorted.length - 1].totalRevenue };
  }
  
  // Product concentration
  const herfindahlIndex = calculateHHI(productData);
  const concentrationRisk = classifyConcentration(herfindahlIndex);
  const topProduct = productData[0];
  const productConcentration = topProduct ? topProduct.percentage : 0;
  
  // Seasonality
  const seasonalityStrength = detectSeasonalityStrength(monthlyData);
  const seasons = findSeasons(monthlyData);
  
  return {
    totalRevenue,
    totalUnits,
    totalTransactions,
    averageOrderValue,
    totalProfit,
    profitMargin,
    revenueGrowthRate,
    monthlyGrowthRates: growthRates,
    averageMonthlyGrowth,
    revenueVolatility,
    volatilityClassification,
    bestMonth,
    worstMonth,
    productConcentration,
    topProducts: productData.slice(0, 5),
    herfindahlIndex,
    concentrationRisk,
    seasonalityStrength,
    peakSeason: seasons.peak,
    lowSeason: seasons.low,
  };
}

/**
 * Format currency value
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage value
 */
export function formatPercentage(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

/**
 * Format large numbers with abbreviations
 */
export function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toFixed(0);
}
