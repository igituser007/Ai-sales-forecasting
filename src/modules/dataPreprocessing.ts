/**
 * Data Preprocessing Module
 * Handles data validation, cleaning, outlier detection, and aggregation
 */

import {
  RawDataRow,
  CleanedDataRow,
  MonthlyAggregation,
  ProductAggregation,
  DataValidationResult,
} from '../types';

// Column name patterns for automatic detection
const DATE_PATTERNS = ['date', 'time', 'datetime', 'order_date', 'sale_date', 'transaction_date', 'day', 'period'];
const REVENUE_PATTERNS = ['revenue', 'sales', 'amount', 'total', 'value', 'price', 'income'];
const UNITS_PATTERNS = ['units', 'quantity', 'qty', 'count', 'items', 'sold', 'units_sold'];
const PRODUCT_PATTERNS = ['product', 'item', 'sku', 'name', 'category', 'product_name', 'item_name'];
const COST_PATTERNS = ['cost', 'expense', 'cogs', 'unit_cost', 'purchase_price', 'wholesale'];

/**
 * Detect column type based on name patterns
 */
function matchColumn(columnName: string, patterns: string[]): boolean {
  const normalized = columnName.toLowerCase().replace(/[_\s-]/g, '');
  return patterns.some(pattern => normalized.includes(pattern.replace(/[_\s-]/g, '')));
}

/**
 * Auto-detect relevant columns from the dataset
 */
export function detectColumns(columns: string[]): DataValidationResult['detectedColumns'] {
  const detected: DataValidationResult['detectedColumns'] = {
    date: null,
    product: null,
    revenue: null,
    units: null,
    cost: null,
  };

  for (const col of columns) {
    if (!detected.date && matchColumn(col, DATE_PATTERNS)) {
      detected.date = col;
    } else if (!detected.revenue && matchColumn(col, REVENUE_PATTERNS)) {
      detected.revenue = col;
    } else if (!detected.units && matchColumn(col, UNITS_PATTERNS)) {
      detected.units = col;
    } else if (!detected.product && matchColumn(col, PRODUCT_PATTERNS)) {
      detected.product = col;
    } else if (!detected.cost && matchColumn(col, COST_PATTERNS)) {
      detected.cost = col;
    }
  }

  return detected;
}

/**
 * Parse various date formats
 */
function parseDate(value: string | number | null | undefined): Date | null {
  if (value === null || value === undefined) return null;
  
  const strValue = String(value).trim();
  if (!strValue) return null;

  // Try standard date parsing
  const date = new Date(strValue);
  if (!isNaN(date.getTime())) return date;

  // Try DD/MM/YYYY format
  const ddmmyyyy = strValue.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    const parsed = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (!isNaN(parsed.getTime())) return parsed;
  }

  // Try MM/DD/YYYY format
  const mmddyyyy = strValue.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (mmddyyyy) {
    const [, month, day, year] = mmddyyyy;
    const parsed = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (!isNaN(parsed.getTime())) return parsed;
  }

  return null;
}

/**
 * Parse numeric values
 */
function parseNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return isNaN(value) ? null : value;
  
  const strValue = String(value).trim().replace(/[$,€£¥]/g, '').replace(/\s/g, '');
  if (!strValue) return null;
  
  const num = parseFloat(strValue);
  return isNaN(num) ? null : num;
}

/**
 * Detect outliers using IQR method
 */
export function detectOutliers(values: number[], multiplier: number = 1.5): { indices: number[]; bounds: { lower: number; upper: number } } {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lower = q1 - multiplier * iqr;
  const upper = q3 + multiplier * iqr;
  
  const indices: number[] = [];
  values.forEach((val, idx) => {
    if (val < lower || val > upper) {
      indices.push(idx);
    }
  });
  
  return { indices, bounds: { lower, upper } };
}

/**
 * Handle outliers by capping to bounds
 */
function handleOutlier(value: number, bounds: { lower: number; upper: number }): number {
  if (value < bounds.lower) return bounds.lower;
  if (value > bounds.upper) return bounds.upper;
  return value;
}

/**
 * Validate and clean the raw dataset
 */
export function validateAndCleanData(rawData: RawDataRow[]): {
  validation: DataValidationResult;
  cleanedData: CleanedDataRow[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  if (!rawData || rawData.length === 0) {
    return {
      validation: {
        isValid: false,
        errors: ['No data provided'],
        warnings: [],
        detectedColumns: { date: null, product: null, revenue: null, units: null, cost: null },
        rowCount: 0,
        duplicatesRemoved: 0,
        missingValuesHandled: 0,
        outliersDetected: 0,
      },
      cleanedData: [],
    };
  }

  // Detect columns
  const columns = Object.keys(rawData[0]);
  const detected = detectColumns(columns);

  // Validate required columns
  if (!detected.date) {
    errors.push('Could not detect date column. Please ensure your data has a column like "Date", "Order Date", etc.');
  }
  if (!detected.revenue) {
    errors.push('Could not detect revenue column. Please ensure your data has a column like "Revenue", "Sales", "Amount", etc.');
  }

  if (errors.length > 0) {
    return {
      validation: {
        isValid: false,
        errors,
        warnings,
        detectedColumns: detected,
        rowCount: rawData.length,
        duplicatesRemoved: 0,
        missingValuesHandled: 0,
        outliersDetected: 0,
      },
      cleanedData: [],
    };
  }

  // Process data
  let duplicatesRemoved = 0;
  let missingValuesHandled = 0;
  const seen = new Set<string>();
  const validRows: CleanedDataRow[] = [];

  for (const row of rawData) {
    const date = parseDate(row[detected.date!]);
    const revenue = parseNumber(row[detected.revenue!]);
    
    if (!date) {
      missingValuesHandled++;
      continue;
    }

    // Handle missing revenue with median imputation later
    if (revenue === null || revenue < 0) {
      missingValuesHandled++;
      continue;
    }

    const product = detected.product ? String(row[detected.product] || 'Unknown') : 'Unknown';
    const unitsSold = detected.units ? parseNumber(row[detected.units]) ?? 1 : 1;
    const cost = detected.cost ? parseNumber(row[detected.cost]) : null;
    const profit = cost !== null ? revenue - cost : null;

    // Check for duplicates
    const key = `${date.toISOString()}_${product}_${revenue}`;
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);

    validRows.push({
      date,
      dateStr: date.toISOString().split('T')[0],
      product,
      unitsSold,
      revenue,
      cost,
      profit,
    });
  }

  // Handle outliers in revenue
  const revenues = validRows.map(r => r.revenue);
  const outlierResult = detectOutliers(revenues);
  let outliersDetected = outlierResult.indices.length;

  if (outliersDetected > 0) {
    warnings.push(`Detected ${outliersDetected} outliers in revenue data. Values have been capped.`);
    outlierResult.indices.forEach(idx => {
      validRows[idx].revenue = handleOutlier(validRows[idx].revenue, outlierResult.bounds);
    });
  }

  // Sort by date
  validRows.sort((a, b) => a.date.getTime() - b.date.getTime());

  if (validRows.length < 12) {
    warnings.push('Less than 12 data points. Forecasting accuracy may be limited.');
  }

  if (!detected.product) {
    warnings.push('No product column detected. Product-level analysis will be limited.');
  }

  if (!detected.cost) {
    warnings.push('No cost column detected. Profit margin analysis will not be available.');
  }

  return {
    validation: {
      isValid: true,
      errors,
      warnings,
      detectedColumns: detected,
      rowCount: rawData.length,
      duplicatesRemoved,
      missingValuesHandled,
      outliersDetected,
    },
    cleanedData: validRows,
  };
}

/**
 * Aggregate data to monthly level
 */
export function aggregateMonthly(data: CleanedDataRow[]): MonthlyAggregation[] {
  const monthlyMap = new Map<string, {
    date: Date;
    revenues: number[];
    units: number[];
    costs: number[];
    products: Set<string>;
    count: number;
  }>();

  for (const row of data) {
    const period = `${row.date.getFullYear()}-${String(row.date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyMap.has(period)) {
      monthlyMap.set(period, {
        date: new Date(row.date.getFullYear(), row.date.getMonth(), 1),
        revenues: [],
        units: [],
        costs: [],
        products: new Set(),
        count: 0,
      });
    }

    const entry = monthlyMap.get(period)!;
    entry.revenues.push(row.revenue);
    entry.units.push(row.unitsSold);
    if (row.cost !== null) entry.costs.push(row.cost);
    entry.products.add(row.product);
    entry.count++;
  }

  const result: MonthlyAggregation[] = [];
  
  for (const [period, entry] of monthlyMap) {
    const totalRevenue = entry.revenues.reduce((a, b) => a + b, 0);
    const totalUnits = entry.units.reduce((a, b) => a + b, 0);
    const totalCost = entry.costs.length > 0 ? entry.costs.reduce((a, b) => a + b, 0) : null;
    
    result.push({
      period,
      date: entry.date,
      totalRevenue,
      totalUnits,
      totalCost,
      totalProfit: totalCost !== null ? totalRevenue - totalCost : null,
      productCount: entry.products.size,
      transactionCount: entry.count,
    });
  }

  return result.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Aggregate data by product
 */
export function aggregateByProduct(data: CleanedDataRow[]): ProductAggregation[] {
  const productMap = new Map<string, {
    revenue: number;
    units: number;
    count: number;
  }>();

  const totalRevenue = data.reduce((sum, row) => sum + row.revenue, 0);

  for (const row of data) {
    if (!productMap.has(row.product)) {
      productMap.set(row.product, { revenue: 0, units: 0, count: 0 });
    }
    const entry = productMap.get(row.product)!;
    entry.revenue += row.revenue;
    entry.units += row.unitsSold;
    entry.count++;
  }

  const result: ProductAggregation[] = [];
  
  for (const [product, entry] of productMap) {
    result.push({
      product,
      totalRevenue: entry.revenue,
      totalUnits: entry.units,
      transactionCount: entry.count,
      percentage: (entry.revenue / totalRevenue) * 100,
      averageOrderValue: entry.revenue / entry.count,
    });
  }

  return result.sort((a, b) => b.totalRevenue - a.totalRevenue);
}
