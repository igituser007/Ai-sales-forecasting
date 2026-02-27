/**
 * Forecasting Module
 * Implements time-series forecasting with trend and seasonality decomposition
 * Uses a Prophet-like approach adapted for browser execution
 */

import { MonthlyAggregation, ForecastPoint, ForecastResult } from '../types';

/**
 * Simple linear regression
 */
function linearRegression(x: number[], y: number[]): { slope: number; intercept: number; r2: number } {
  const n = x.length;
  if (n === 0) return { slope: 0, intercept: 0, r2: 0 };
  
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Calculate R²
  const meanY = sumY / n;
  const ssTotal = y.reduce((acc, yi) => acc + Math.pow(yi - meanY, 2), 0);
  const ssResidual = y.reduce((acc, yi, i) => acc + Math.pow(yi - (slope * x[i] + intercept), 2), 0);
  const r2 = ssTotal > 0 ? 1 - (ssResidual / ssTotal) : 0;
  
  return { slope, intercept, r2 };
}

/**
 * Extract seasonality pattern using monthly averages
 */
function extractSeasonality(data: MonthlyAggregation[]): { pattern: { [month: number]: number }; peakMonth: number; troughMonth: number } {
  const monthlyValues = new Map<number, number[]>();
  
  for (const d of data) {
    const month = d.date.getMonth();
    if (!monthlyValues.has(month)) {
      monthlyValues.set(month, []);
    }
    monthlyValues.get(month)!.push(d.totalRevenue);
  }
  
  const pattern: { [month: number]: number } = {};
  let peakMonth = 0;
  let troughMonth = 0;
  let maxFactor = -Infinity;
  let minFactor = Infinity;
  
  // Calculate overall mean
  const allValues = data.map(d => d.totalRevenue);
  const overallMean = allValues.reduce((a, b) => a + b, 0) / allValues.length;
  
  for (let month = 0; month < 12; month++) {
    const values = monthlyValues.get(month);
    if (values && values.length > 0) {
      const monthMean = values.reduce((a, b) => a + b, 0) / values.length;
      pattern[month] = overallMean > 0 ? monthMean / overallMean : 1;
      
      if (pattern[month] > maxFactor) {
        maxFactor = pattern[month];
        peakMonth = month;
      }
      if (pattern[month] < minFactor) {
        minFactor = pattern[month];
        troughMonth = month;
      }
    } else {
      pattern[month] = 1;
    }
  }
  
  return { pattern, peakMonth, troughMonth };
}

/**
 * Calculate forecast error metrics
 */
function calculateMetrics(actual: number[], predicted: number[]): { mae: number; rmse: number; mape: number } {
  if (actual.length === 0) return { mae: 0, rmse: 0, mape: 0 };
  
  let sumAbsError = 0;
  let sumSquaredError = 0;
  let sumPercentError = 0;
  let validCount = 0;
  
  for (let i = 0; i < actual.length; i++) {
    const error = Math.abs(actual[i] - predicted[i]);
    sumAbsError += error;
    sumSquaredError += error * error;
    
    if (actual[i] !== 0) {
      sumPercentError += error / actual[i];
      validCount++;
    }
  }
  
  return {
    mae: sumAbsError / actual.length,
    rmse: Math.sqrt(sumSquaredError / actual.length),
    mape: validCount > 0 ? (sumPercentError / validCount) * 100 : 0,
  };
}

/**
 * Generate confidence intervals based on prediction error
 */
function generateConfidenceInterval(
  predicted: number,
  errorStd: number,
  stepsAhead: number,
  confidenceLevel: number = 0.95
): { lower: number; upper: number } {
  // Z-score for 95% confidence
  const zScore = confidenceLevel === 0.95 ? 1.96 : 1.645;
  
  // Widen confidence interval as we forecast further
  const widthFactor = 1 + (stepsAhead * 0.1);
  const margin = zScore * errorStd * widthFactor;
  
  return {
    lower: Math.max(0, predicted - margin),
    upper: predicted + margin,
  };
}

/**
 * Prophet-like forecasting implementation
 * Decomposes time series into trend + seasonality + residual
 */
export function generateForecast(
  monthlyData: MonthlyAggregation[],
  forecastMonths: number = 12
): ForecastResult {
  if (monthlyData.length < 3) {
    // Not enough data for meaningful forecast
    return {
      historicalData: [],
      forecastData: [],
      combinedData: [],
      metrics: { mae: 0, rmse: 0, mape: 0, r2: 0 },
      trend: { direction: 'Stable', slope: 0, intercept: 0 },
      seasonality: { detected: false, pattern: {}, peakMonth: 0, troughMonth: 0 },
      forecastSummary: {
        nextMonthPrediction: 0,
        sixMonthPrediction: 0,
        yearEndPrediction: 0,
        expectedGrowth: 0,
      },
    };
  }
  
  // Prepare data
  const revenues = monthlyData.map(d => d.totalRevenue);
  
  // Train-test split (80-20)
  const splitIndex = Math.floor(monthlyData.length * 0.8);
  const trainData = monthlyData.slice(0, splitIndex);
  const testData = monthlyData.slice(splitIndex);
  
  // Use full data if test set is too small
  const effectiveTrainData = testData.length < 3 ? monthlyData : trainData;
  const effectiveTestData = testData.length < 3 ? [] : testData;
  
  // Extract trend using linear regression
  const trainRevenues = effectiveTrainData.map(d => d.totalRevenue);
  const trainIndices = effectiveTrainData.map((_, i) => i);
  const regression = linearRegression(trainIndices, trainRevenues);
  
  // Extract seasonality
  const seasonality = extractSeasonality(effectiveTrainData);
  const seasonalityDetected = Object.values(seasonality.pattern).some(
    v => Math.abs(v - 1) > 0.1
  );
  
  // Calculate residuals and error standard deviation
  const trainPredictions = trainIndices.map(i => {
    const trendValue = regression.slope * i + regression.intercept;
    const month = effectiveTrainData[i].date.getMonth();
    return trendValue * (seasonality.pattern[month] || 1);
  });
  
  const residuals = trainRevenues.map((actual, i) => actual - trainPredictions[i]);
  const errorStd = Math.sqrt(
    residuals.reduce((sum, r) => sum + r * r, 0) / residuals.length
  );
  
  // Evaluate on test set
  let testMetrics = { mae: 0, rmse: 0, mape: 0 };
  if (effectiveTestData.length > 0) {
    const testPredictions = effectiveTestData.map((d, i) => {
      const idx = splitIndex + i;
      const trendValue = regression.slope * idx + regression.intercept;
      const month = d.date.getMonth();
      return trendValue * (seasonality.pattern[month] || 1);
    });
    const testActuals = effectiveTestData.map(d => d.totalRevenue);
    testMetrics = calculateMetrics(testActuals, testPredictions);
  }
  
  // Generate historical data points
  const historicalData: ForecastPoint[] = monthlyData.map((d, i) => {
    const trendValue = regression.slope * i + regression.intercept;
    const month = d.date.getMonth();
    const predicted = trendValue * (seasonality.pattern[month] || 1);
    const ci = generateConfidenceInterval(predicted, errorStd, 0);
    
    return {
      date: d.date,
      dateStr: d.period,
      predicted,
      lowerBound: ci.lower,
      upperBound: ci.upper,
      isHistorical: true,
      actual: d.totalRevenue,
    };
  });
  
  // Generate forecast data points
  const forecastData: ForecastPoint[] = [];
  const lastDate = monthlyData[monthlyData.length - 1].date;
  const lastIndex = monthlyData.length - 1;
  
  for (let i = 1; i <= forecastMonths; i++) {
    const futureDate = new Date(lastDate);
    futureDate.setMonth(futureDate.getMonth() + i);
    
    const idx = lastIndex + i;
    const trendValue = regression.slope * idx + regression.intercept;
    const month = futureDate.getMonth();
    const predicted = Math.max(0, trendValue * (seasonality.pattern[month] || 1));
    const ci = generateConfidenceInterval(predicted, errorStd, i);
    
    const period = `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(2, '0')}`;
    
    forecastData.push({
      date: futureDate,
      dateStr: period,
      predicted,
      lowerBound: ci.lower,
      upperBound: ci.upper,
      isHistorical: false,
    });
  }
  
  // Determine trend direction
  let trendDirection: 'Increasing' | 'Decreasing' | 'Stable';
  const monthlyGrowthRate = (regression.slope / (revenues.reduce((a, b) => a + b, 0) / revenues.length)) * 100;
  
  if (monthlyGrowthRate > 2) {
    trendDirection = 'Increasing';
  } else if (monthlyGrowthRate < -2) {
    trendDirection = 'Decreasing';
  } else {
    trendDirection = 'Stable';
  }
  
  // Calculate forecast summary
  const lastActualRevenue = revenues[revenues.length - 1];
  const nextMonthPrediction = forecastData[0]?.predicted || 0;
  const sixMonthPrediction = forecastData[5]?.predicted || forecastData[forecastData.length - 1]?.predicted || 0;
  const yearEndPrediction = forecastData[forecastData.length - 1]?.predicted || 0;
  
  const expectedGrowth = lastActualRevenue > 0
    ? ((yearEndPrediction - lastActualRevenue) / lastActualRevenue) * 100
    : 0;
  
  return {
    historicalData,
    forecastData,
    combinedData: [...historicalData, ...forecastData],
    metrics: {
      mae: testMetrics.mae,
      rmse: testMetrics.rmse,
      mape: testMetrics.mape,
      r2: regression.r2,
    },
    trend: {
      direction: trendDirection,
      slope: regression.slope,
      intercept: regression.intercept,
    },
    seasonality: {
      detected: seasonalityDetected,
      pattern: seasonality.pattern,
      peakMonth: seasonality.peakMonth,
      troughMonth: seasonality.troughMonth,
    },
    forecastSummary: {
      nextMonthPrediction,
      sixMonthPrediction,
      yearEndPrediction,
      expectedGrowth,
    },
  };
}

/**
 * Get month name from index
 */
export function getMonthName(monthIndex: number): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex] || '';
}
