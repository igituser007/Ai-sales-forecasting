// Core data types for the Sales Forecasting Application

export interface RawDataRow {
  [key: string]: string | number | null | undefined;
}

export interface CleanedDataRow {
  date: Date;
  dateStr: string;
  product: string;
  unitsSold: number;
  revenue: number;
  cost: number | null;
  profit: number | null;
}

export interface MonthlyAggregation {
  period: string;
  date: Date;
  totalRevenue: number;
  totalUnits: number;
  totalCost: number | null;
  totalProfit: number | null;
  productCount: number;
  transactionCount: number;
}

export interface ProductAggregation {
  product: string;
  totalRevenue: number;
  totalUnits: number;
  transactionCount: number;
  percentage: number;
  averageOrderValue: number;
}

export interface DataValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  detectedColumns: {
    date: string | null;
    product: string | null;
    revenue: string | null;
    units: string | null;
    cost: string | null;
  };
  rowCount: number;
  duplicatesRemoved: number;
  missingValuesHandled: number;
  outliersDetected: number;
}

export interface KPIMetrics {
  totalRevenue: number;
  totalUnits: number;
  totalTransactions: number;
  averageOrderValue: number;
  totalProfit: number | null;
  profitMargin: number | null;
  revenueGrowthRate: number;
  monthlyGrowthRates: number[];
  averageMonthlyGrowth: number;
  revenueVolatility: number;
  volatilityClassification: 'Low' | 'Moderate' | 'High' | 'Very High';
  bestMonth: { period: string; revenue: number } | null;
  worstMonth: { period: string; revenue: number } | null;
  productConcentration: number;
  topProducts: ProductAggregation[];
  herfindahlIndex: number;
  concentrationRisk: 'Low' | 'Moderate' | 'High';
  seasonalityStrength: number;
  peakSeason: string | null;
  lowSeason: string | null;
}

export interface ForecastPoint {
  date: Date;
  dateStr: string;
  predicted: number;
  lowerBound: number;
  upperBound: number;
  isHistorical: boolean;
  actual?: number;
}

export interface ForecastResult {
  historicalData: ForecastPoint[];
  forecastData: ForecastPoint[];
  combinedData: ForecastPoint[];
  metrics: {
    mae: number;
    rmse: number;
    mape: number;
    r2: number;
  };
  trend: {
    direction: 'Increasing' | 'Decreasing' | 'Stable';
    slope: number;
    intercept: number;
  };
  seasonality: {
    detected: boolean;
    pattern: { [month: number]: number };
    peakMonth: number;
    troughMonth: number;
  };
  forecastSummary: {
    nextMonthPrediction: number;
    sixMonthPrediction: number;
    yearEndPrediction: number;
    expectedGrowth: number;
  };
}

export interface BusinessInsight {
  id: string;
  category: 'growth' | 'risk' | 'opportunity' | 'warning' | 'info';
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  recommendation: string;
  metrics?: { [key: string]: number | string };
}

export interface AnalysisResult {
  validation: DataValidationResult;
  cleanedData: CleanedDataRow[];
  monthlyData: MonthlyAggregation[];
  productData: ProductAggregation[];
  kpis: KPIMetrics;
  forecast: ForecastResult;
  insights: BusinessInsight[];
  generatedAt: Date;
}

export type AnalysisStatus = 'idle' | 'uploading' | 'validating' | 'processing' | 'forecasting' | 'complete' | 'error';

export interface AppState {
  status: AnalysisStatus;
  rawData: RawDataRow[] | null;
  analysis: AnalysisResult | null;
  error: string | null;
  fileName: string | null;
}
