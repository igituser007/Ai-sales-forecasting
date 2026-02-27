/**
 * Insight Engine Module
 * Generates actionable business insights and recommendations
 */

import { KPIMetrics, ForecastResult, BusinessInsight, ProductAggregation } from '../types';
import { formatCurrency, formatPercentage } from './kpiCalculation';
import { getMonthName } from './forecasting';

let insightIdCounter = 0;

function generateId(): string {
  return `insight-${++insightIdCounter}`;
}

/**
 * Generate growth-related insights
 */
function generateGrowthInsights(kpis: KPIMetrics, forecast: ForecastResult): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  // Revenue growth trend
  if (kpis.averageMonthlyGrowth > 10) {
    insights.push({
      id: generateId(),
      category: 'growth',
      title: 'Strong Revenue Growth',
      description: `Average monthly growth of ${formatPercentage(kpis.averageMonthlyGrowth)} indicates rapid business expansion.`,
      impact: 'High',
      recommendation: 'Consider investing in infrastructure and operations to sustain this growth rate. Review supply chain capacity.',
      metrics: {
        'Average Monthly Growth': formatPercentage(kpis.averageMonthlyGrowth),
        'Overall Growth': formatPercentage(kpis.revenueGrowthRate),
      },
    });
  } else if (kpis.averageMonthlyGrowth > 3) {
    insights.push({
      id: generateId(),
      category: 'growth',
      title: 'Steady Revenue Growth',
      description: `Consistent ${formatPercentage(kpis.averageMonthlyGrowth)} monthly growth shows healthy business performance.`,
      impact: 'Medium',
      recommendation: 'Maintain current strategies while exploring opportunities for acceleration.',
      metrics: {
        'Average Monthly Growth': formatPercentage(kpis.averageMonthlyGrowth),
      },
    });
  } else if (kpis.averageMonthlyGrowth < -5) {
    insights.push({
      id: generateId(),
      category: 'warning',
      title: 'Revenue Decline Detected',
      description: `Average monthly decline of ${formatPercentage(kpis.averageMonthlyGrowth)} requires immediate attention.`,
      impact: 'High',
      recommendation: 'Conduct root cause analysis. Review pricing, competition, and customer feedback. Consider promotional campaigns.',
      metrics: {
        'Monthly Decline': formatPercentage(kpis.averageMonthlyGrowth),
      },
    });
  }
  
  // Forecast-based growth insights
  if (forecast.forecastSummary.expectedGrowth > 20) {
    insights.push({
      id: generateId(),
      category: 'opportunity',
      title: 'Strong Growth Projected',
      description: `Forecast indicates ${formatPercentage(forecast.forecastSummary.expectedGrowth)} growth over the next year.`,
      impact: 'High',
      recommendation: 'Prepare for increased demand by scaling operations, inventory, and workforce.',
      metrics: {
        'Projected Growth': formatPercentage(forecast.forecastSummary.expectedGrowth),
        '12-Month Forecast': formatCurrency(forecast.forecastSummary.yearEndPrediction),
      },
    });
  } else if (forecast.forecastSummary.expectedGrowth < -10) {
    insights.push({
      id: generateId(),
      category: 'risk',
      title: 'Declining Revenue Forecast',
      description: `Models project ${formatPercentage(forecast.forecastSummary.expectedGrowth)} decline over the next year.`,
      impact: 'High',
      recommendation: 'Develop contingency plans, diversify revenue streams, and optimize costs.',
      metrics: {
        'Projected Decline': formatPercentage(forecast.forecastSummary.expectedGrowth),
      },
    });
  }
  
  return insights;
}

/**
 * Generate volatility-related insights
 */
function generateVolatilityInsights(kpis: KPIMetrics): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (kpis.volatilityClassification === 'Very High') {
    insights.push({
      id: generateId(),
      category: 'risk',
      title: 'High Revenue Volatility',
      description: `Revenue volatility of ${kpis.revenueVolatility.toFixed(1)}% creates significant planning challenges.`,
      impact: 'High',
      recommendation: 'Implement revenue diversification strategies. Build cash reserves for low periods. Consider subscription or recurring revenue models.',
      metrics: {
        'Volatility Index': `${kpis.revenueVolatility.toFixed(1)}%`,
        'Classification': kpis.volatilityClassification,
      },
    });
  } else if (kpis.volatilityClassification === 'High') {
    insights.push({
      id: generateId(),
      category: 'warning',
      title: 'Elevated Revenue Volatility',
      description: `Revenue fluctuations of ${kpis.revenueVolatility.toFixed(1)}% may impact cash flow management.`,
      impact: 'Medium',
      recommendation: 'Establish financial buffers and develop more predictable revenue streams.',
      metrics: {
        'Volatility Index': `${kpis.revenueVolatility.toFixed(1)}%`,
      },
    });
  } else if (kpis.volatilityClassification === 'Low') {
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'Stable Revenue Pattern',
      description: `Low volatility (${kpis.revenueVolatility.toFixed(1)}%) indicates predictable revenue streams.`,
      impact: 'Low',
      recommendation: 'Leverage predictability for long-term planning and investments.',
      metrics: {
        'Volatility Index': `${kpis.revenueVolatility.toFixed(1)}%`,
      },
    });
  }
  
  return insights;
}

/**
 * Generate seasonality-related insights
 */
function generateSeasonalityInsights(kpis: KPIMetrics, forecast: ForecastResult): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (forecast.seasonality.detected) {
    const peakMonth = getMonthName(forecast.seasonality.peakMonth);
    const troughMonth = getMonthName(forecast.seasonality.troughMonth);
    const peakFactor = forecast.seasonality.pattern[forecast.seasonality.peakMonth] || 1;
    const troughFactor = forecast.seasonality.pattern[forecast.seasonality.troughMonth] || 1;
    const variance = ((peakFactor - troughFactor) / troughFactor) * 100;
    
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'Seasonal Pattern Detected',
      description: `Revenue peaks in ${peakMonth} and dips in ${troughMonth} with ${variance.toFixed(0)}% seasonal variance.`,
      impact: 'Medium',
      recommendation: `Optimize inventory and staffing for ${peakMonth}. Consider promotional strategies for ${troughMonth} to smooth demand.`,
      metrics: {
        'Peak Season': peakMonth,
        'Low Season': troughMonth,
        'Seasonality Strength': `${(kpis.seasonalityStrength * 100).toFixed(0)}%`,
      },
    });
    
    if (variance > 50) {
      insights.push({
        id: generateId(),
        category: 'opportunity',
        title: 'Strong Seasonality Opportunity',
        description: `${variance.toFixed(0)}% difference between peak and low seasons presents optimization opportunities.`,
        impact: 'High',
        recommendation: `Maximize ${peakMonth} with increased inventory and marketing. Develop off-season promotions or products for ${troughMonth}.`,
      });
    }
  } else {
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'No Strong Seasonality',
      description: 'Revenue patterns do not show significant seasonal variations.',
      impact: 'Low',
      recommendation: 'Focus on consistent marketing and inventory strategies throughout the year.',
    });
  }
  
  return insights;
}

/**
 * Generate product concentration insights
 */
function generateConcentrationInsights(kpis: KPIMetrics, products: ProductAggregation[]): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (kpis.concentrationRisk === 'High') {
    const topProduct = products[0]?.product || 'Top Product';
    insights.push({
      id: generateId(),
      category: 'risk',
      title: 'High Product Concentration Risk',
      description: `${topProduct} accounts for ${kpis.productConcentration.toFixed(1)}% of revenue. This creates dependency risk.`,
      impact: 'High',
      recommendation: 'Diversify product portfolio to reduce dependency. Develop or acquire complementary products.',
      metrics: {
        'Top Product Share': `${kpis.productConcentration.toFixed(1)}%`,
        'HHI Index': kpis.herfindahlIndex.toFixed(0),
      },
    });
  } else if (kpis.concentrationRisk === 'Moderate') {
    insights.push({
      id: generateId(),
      category: 'warning',
      title: 'Moderate Product Concentration',
      description: `Revenue is moderately concentrated with top product at ${kpis.productConcentration.toFixed(1)}%.`,
      impact: 'Medium',
      recommendation: 'Monitor product performance closely and develop growth strategies for secondary products.',
      metrics: {
        'Top Product Share': `${kpis.productConcentration.toFixed(1)}%`,
      },
    });
  } else {
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'Well-Diversified Product Mix',
      description: 'Revenue is well distributed across multiple products, reducing concentration risk.',
      impact: 'Low',
      recommendation: 'Maintain diversification while identifying opportunities to grow star performers.',
    });
  }
  
  // Product-specific insights
  if (products.length > 1) {
    const topPerformers = products.slice(0, 3);
    const bottomPerformers = products.slice(-2).filter(p => p.percentage < 5);
    
    if (topPerformers.length > 0) {
      insights.push({
        id: generateId(),
        category: 'info',
        title: 'Top Revenue Contributors',
        description: `Top 3 products contribute ${topPerformers.reduce((sum, p) => sum + p.percentage, 0).toFixed(1)}% of total revenue.`,
        impact: 'Medium',
        recommendation: 'Ensure adequate inventory and marketing support for top performers.',
        metrics: Object.fromEntries(topPerformers.map(p => [p.product, `${p.percentage.toFixed(1)}%`])),
      });
    }
    
    if (bottomPerformers.length > 0) {
      insights.push({
        id: generateId(),
        category: 'warning',
        title: 'Underperforming Products',
        description: `${bottomPerformers.length} products contribute less than 5% each to total revenue.`,
        impact: 'Low',
        recommendation: 'Evaluate whether to discontinue, reposition, or promote these products.',
      });
    }
  }
  
  return insights;
}

/**
 * Generate profitability insights
 */
function generateProfitabilityInsights(kpis: KPIMetrics): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (kpis.profitMargin !== null) {
    if (kpis.profitMargin > 30) {
      insights.push({
        id: generateId(),
        category: 'growth',
        title: 'Strong Profit Margin',
        description: `${kpis.profitMargin.toFixed(1)}% profit margin indicates excellent cost management and pricing power.`,
        impact: 'High',
        recommendation: 'Consider reinvesting profits into growth initiatives or building reserves.',
        metrics: {
          'Profit Margin': `${kpis.profitMargin.toFixed(1)}%`,
          'Total Profit': formatCurrency(kpis.totalProfit || 0),
        },
      });
    } else if (kpis.profitMargin > 15) {
      insights.push({
        id: generateId(),
        category: 'info',
        title: 'Healthy Profit Margin',
        description: `${kpis.profitMargin.toFixed(1)}% profit margin is within healthy range for most industries.`,
        impact: 'Medium',
        recommendation: 'Look for operational efficiencies to improve margins further.',
        metrics: {
          'Profit Margin': `${kpis.profitMargin.toFixed(1)}%`,
        },
      });
    } else if (kpis.profitMargin > 0) {
      insights.push({
        id: generateId(),
        category: 'warning',
        title: 'Low Profit Margin',
        description: `${kpis.profitMargin.toFixed(1)}% profit margin leaves little room for error.`,
        impact: 'High',
        recommendation: 'Review pricing strategy and cost structure. Consider eliminating low-margin products.',
        metrics: {
          'Profit Margin': `${kpis.profitMargin.toFixed(1)}%`,
        },
      });
    } else {
      insights.push({
        id: generateId(),
        category: 'risk',
        title: 'Negative Profit Margin',
        description: 'Current operations are generating losses.',
        impact: 'High',
        recommendation: 'Immediate cost reduction and pricing review required. Evaluate product mix profitability.',
        metrics: {
          'Profit Margin': `${kpis.profitMargin.toFixed(1)}%`,
          'Total Loss': formatCurrency(Math.abs(kpis.totalProfit || 0)),
        },
      });
    }
  }
  
  return insights;
}

/**
 * Generate performance insights
 */
function generatePerformanceInsights(kpis: KPIMetrics): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (kpis.bestMonth && kpis.worstMonth) {
    const variance = ((kpis.bestMonth.revenue - kpis.worstMonth.revenue) / kpis.worstMonth.revenue) * 100;
    
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'Monthly Performance Range',
      description: `Best month (${kpis.bestMonth.period}) earned ${formatCurrency(kpis.bestMonth.revenue)}, ${variance.toFixed(0)}% more than worst month.`,
      impact: 'Medium',
      recommendation: `Analyze what drove success in ${kpis.bestMonth.period} and apply learnings to improve ${kpis.worstMonth.period}.`,
      metrics: {
        'Best Month': `${kpis.bestMonth.period}: ${formatCurrency(kpis.bestMonth.revenue)}`,
        'Worst Month': `${kpis.worstMonth.period}: ${formatCurrency(kpis.worstMonth.revenue)}`,
      },
    });
  }
  
  return insights;
}

/**
 * Generate forecast reliability insights
 */
function generateForecastInsights(forecast: ForecastResult): BusinessInsight[] {
  const insights: BusinessInsight[] = [];
  
  if (forecast.metrics.r2 > 0.8) {
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'High Forecast Confidence',
      description: `Model explains ${(forecast.metrics.r2 * 100).toFixed(0)}% of revenue variance. Forecasts are highly reliable.`,
      impact: 'Medium',
      recommendation: 'Use forecasts confidently for planning and budgeting.',
      metrics: {
        'R² Score': (forecast.metrics.r2 * 100).toFixed(1) + '%',
        'MAPE': forecast.metrics.mape.toFixed(1) + '%',
      },
    });
  } else if (forecast.metrics.r2 > 0.5) {
    insights.push({
      id: generateId(),
      category: 'info',
      title: 'Moderate Forecast Confidence',
      description: `Model explains ${(forecast.metrics.r2 * 100).toFixed(0)}% of variance. Use forecasts with appropriate buffers.`,
      impact: 'Low',
      recommendation: 'Plan with ranges rather than point estimates. Build in contingency buffers.',
      metrics: {
        'R² Score': (forecast.metrics.r2 * 100).toFixed(1) + '%',
      },
    });
  } else if (forecast.metrics.r2 > 0) {
    insights.push({
      id: generateId(),
      category: 'warning',
      title: 'Lower Forecast Confidence',
      description: 'Revenue patterns are highly variable. Forecasts should be used with caution.',
      impact: 'Medium',
      recommendation: 'Focus on shorter-term planning and update forecasts frequently as new data arrives.',
      metrics: {
        'R² Score': (forecast.metrics.r2 * 100).toFixed(1) + '%',
      },
    });
  }
  
  return insights;
}

/**
 * Main function to generate all insights
 */
export function generateInsights(
  kpis: KPIMetrics,
  forecast: ForecastResult,
  products: ProductAggregation[]
): BusinessInsight[] {
  insightIdCounter = 0;
  
  const allInsights: BusinessInsight[] = [
    ...generateGrowthInsights(kpis, forecast),
    ...generateVolatilityInsights(kpis),
    ...generateSeasonalityInsights(kpis, forecast),
    ...generateConcentrationInsights(kpis, products),
    ...generateProfitabilityInsights(kpis),
    ...generatePerformanceInsights(kpis),
    ...generateForecastInsights(forecast),
  ];
  
  // Sort by impact
  const impactOrder = { High: 0, Medium: 1, Low: 2 };
  return allInsights.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);
}

/**
 * Get category icon name
 */
export function getCategoryIcon(category: BusinessInsight['category']): string {
  const icons: Record<BusinessInsight['category'], string> = {
    growth: 'TrendingUp',
    risk: 'AlertTriangle',
    opportunity: 'Lightbulb',
    warning: 'AlertCircle',
    info: 'Info',
  };
  return icons[category];
}

/**
 * Get category color
 */
export function getCategoryColor(category: BusinessInsight['category']): string {
  const colors: Record<BusinessInsight['category'], string> = {
    growth: 'text-green-600 bg-green-100',
    risk: 'text-red-600 bg-red-100',
    opportunity: 'text-blue-600 bg-blue-100',
    warning: 'text-yellow-600 bg-yellow-100',
    info: 'text-gray-600 bg-gray-100',
  };
  return colors[category];
}
