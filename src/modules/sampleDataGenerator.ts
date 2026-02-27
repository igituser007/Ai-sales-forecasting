/**
 * Sample Data Generator Module
 * Creates realistic sample sales data for demonstration
 */

import { RawDataRow } from '../types';

const PRODUCTS = [
  'Premium Widget',
  'Standard Widget',
  'Economy Widget',
  'Widget Pro',
  'Widget Mini',
  'Widget Plus',
];

const BASE_PRICES: Record<string, { price: number; cost: number }> = {
  'Premium Widget': { price: 299, cost: 150 },
  'Standard Widget': { price: 149, cost: 75 },
  'Economy Widget': { price: 79, cost: 45 },
  'Widget Pro': { price: 499, cost: 250 },
  'Widget Mini': { price: 49, cost: 25 },
  'Widget Plus': { price: 199, cost: 100 },
};

// Seasonality factors by month (0 = January)
const SEASONALITY = [0.8, 0.75, 0.9, 1.0, 1.1, 1.15, 1.2, 1.1, 1.0, 1.1, 1.3, 1.5];

/**
 * Generate random number with normal distribution
 */
function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * stdDev;
}

/**
 * Format date as YYYY-MM-DD
 */
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Generate sample sales data
 */
export function generateSampleData(options: {
  startDate?: Date;
  months?: number;
  baseTransactionsPerDay?: number;
  growthRate?: number;
  includeWeekendDip?: boolean;
} = {}): RawDataRow[] {
  const {
    startDate = new Date(new Date().setFullYear(new Date().getFullYear() - 2)),
    months = 24,
    baseTransactionsPerDay = 15,
    growthRate = 0.02, // 2% monthly growth
    includeWeekendDip = true,
  } = options;

  const data: RawDataRow[] = [];
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + months);

  let currentDate = new Date(startDate);
  let monthsElapsed = 0;

  while (currentDate < endDate) {
    const month = currentDate.getMonth();
    const dayOfWeek = currentDate.getDay();
    
    // Calculate modifiers
    const seasonalModifier = SEASONALITY[month];
    const growthModifier = 1 + (growthRate * monthsElapsed);
    const weekendModifier = includeWeekendDip && (dayOfWeek === 0 || dayOfWeek === 6) ? 0.5 : 1;
    
    // Determine number of transactions for this day
    const expectedTransactions = Math.round(
      baseTransactionsPerDay * seasonalModifier * growthModifier * weekendModifier
    );
    const actualTransactions = Math.max(1, Math.round(randomNormal(expectedTransactions, expectedTransactions * 0.2)));
    
    // Generate transactions
    for (let i = 0; i < actualTransactions; i++) {
      // Select product with weighted probability
      const productIndex = Math.floor(Math.pow(Math.random(), 1.5) * PRODUCTS.length);
      const product = PRODUCTS[Math.min(productIndex, PRODUCTS.length - 1)];
      const { price, cost } = BASE_PRICES[product];
      
      // Determine quantity
      const quantity = Math.max(1, Math.round(randomNormal(2, 1)));
      
      // Add some price variation
      const priceVariation = 1 + (Math.random() - 0.5) * 0.1;
      const actualPrice = Math.round(price * priceVariation * 100) / 100;
      const revenue = Math.round(actualPrice * quantity * 100) / 100;
      const totalCost = Math.round(cost * quantity * 100) / 100;
      
      data.push({
        Date: formatDate(currentDate),
        Product: product,
        'Units Sold': quantity,
        Revenue: revenue,
        Cost: totalCost,
      });
    }
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
    
    // Track months for growth calculation
    if (currentDate.getDate() === 1) {
      monthsElapsed++;
    }
  }
  
  return data;
}

/**
 * Convert sample data to CSV string
 */
export function sampleDataToCSV(data: RawDataRow[]): string {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const rows = data.map(row => 
    headers.map(h => {
      const value = row[h];
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value}"`;
      }
      return value;
    }).join(',')
  );
  
  return [headers.join(','), ...rows].join('\n');
}

/**
 * Download data as CSV file
 */
export function downloadSampleCSV(data: RawDataRow[], filename: string = 'sample_sales_data.csv'): void {
  const csv = sampleDataToCSV(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
