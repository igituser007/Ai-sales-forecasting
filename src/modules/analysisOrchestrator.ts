/**
 * Analysis Orchestrator Module
 * Coordinates the full analysis pipeline
 */

import {
  RawDataRow,
  AnalysisResult,
  AppState,
} from '../types';

import {
  validateAndCleanData,
  aggregateMonthly,
  aggregateByProduct,
} from './dataPreprocessing';

import { calculateKPIs } from './kpiCalculation';
import { generateForecast } from './forecasting';
import { generateInsights } from './insightEngine';

/**
 * Run the complete analysis pipeline
 */
export async function runAnalysis(
  rawData: RawDataRow[],
  onProgress?: (status: string) => void
): Promise<AnalysisResult> {
  // Step 1: Validate and clean data
  onProgress?.('Validating and cleaning data...');
  const { validation, cleanedData } = validateAndCleanData(rawData);
  
  if (!validation.isValid) {
    throw new Error(validation.errors.join('. '));
  }
  
  // Step 2: Aggregate data
  onProgress?.('Aggregating data...');
  const monthlyData = aggregateMonthly(cleanedData);
  const productData = aggregateByProduct(cleanedData);
  
  // Step 3: Calculate KPIs
  onProgress?.('Calculating KPIs...');
  const kpis = calculateKPIs(cleanedData, monthlyData, productData);
  
  // Step 4: Generate forecasts
  onProgress?.('Generating forecasts...');
  const forecast = generateForecast(monthlyData, 12);
  
  // Step 5: Generate insights
  onProgress?.('Generating insights...');
  const insights = generateInsights(kpis, forecast, productData);
  
  return {
    validation,
    cleanedData,
    monthlyData,
    productData,
    kpis,
    forecast,
    insights,
    generatedAt: new Date(),
  };
}

/**
 * Initialize empty app state
 */
export function createInitialState(): AppState {
  return {
    status: 'idle',
    rawData: null,
    analysis: null,
    error: null,
    fileName: null,
  };
}

/**
 * Update state with analysis results
 */
export function createSuccessState(
  analysis: AnalysisResult,
  rawData: RawDataRow[],
  fileName: string
): AppState {
  return {
    status: 'complete',
    rawData,
    analysis,
    error: null,
    fileName,
  };
}

/**
 * Update state with error
 */
export function createErrorState(error: string): AppState {
  return {
    status: 'error',
    rawData: null,
    analysis: null,
    error,
    fileName: null,
  };
}
