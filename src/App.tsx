/**
 * AI-Powered Sales Forecasting & Business Insights Web Application
 * Main Application Component
 */

import React, { useState, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  Lightbulb,
  Database,
  ChevronDown,
  RefreshCw,
  Download,
} from 'lucide-react';
import { RawDataRow, AnalysisResult, AnalysisStatus } from './types';
import { runAnalysis } from './modules/analysisOrchestrator';
import { generateSampleData, downloadSampleCSV } from './modules/sampleDataGenerator';
import { 
  FileUpload, 
  DataFormatGuide, 
  SampleDataButton, 
  ErrorDisplay 
} from './components/FileUpload';
import { KPIDashboard, ForecastSummary } from './components/KPICard';
import {
  RevenueTrendChart,
  ForecastChart,
  ProductPieChart,
  GrowthChart,
  SeasonalityChart,
  ProductBarChart,
  ProfitMarginChart,
} from './components/Charts';
import { InsightsPanel, InsightsSummary } from './components/InsightsPanel';

type TabId = 'overview' | 'forecast' | 'insights' | 'data';

interface TabProps {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const tabs: TabProps[] = [
  { id: 'overview', label: 'Overview', icon: <BarChart3 size={18} /> },
  { id: 'forecast', label: 'Forecast', icon: <TrendingUp size={18} /> },
  { id: 'insights', label: 'Insights', icon: <Lightbulb size={18} /> },
  { id: 'data', label: 'Data', icon: <Database size={18} /> },
];

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [rawData, setRawData] = useState<RawDataRow[] | null>(null);

  const handleDataLoaded = useCallback(async (data: RawDataRow[], name: string) => {
    setError(null);
    setStatus('processing');
    setFileName(name);
    setRawData(data);

    try {
      const result = await runAnalysis(data, (msg) => {
        setStatusMessage(msg);
      });
      setAnalysis(result);
      setStatus('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      setStatus('error');
    }
  }, []);

  const handleError = useCallback((errorMsg: string) => {
    setError(errorMsg);
    setStatus('error');
  }, []);

  const handleSampleData = useCallback(() => {
    const sampleData = generateSampleData({ months: 24 });
    handleDataLoaded(sampleData, 'sample_sales_data.csv');
  }, [handleDataLoaded]);

  const handleDownloadSample = useCallback(() => {
    const sampleData = generateSampleData({ months: 24 });
    downloadSampleCSV(sampleData);
  }, []);

  const handleReset = useCallback(() => {
    setStatus('idle');
    setAnalysis(null);
    setError(null);
    setFileName(null);
    setRawData(null);
    setActiveTab('overview');
  }, []);

  // Render loading state
  const renderLoading = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
        <p className="mt-4 text-lg font-medium text-gray-700">{statusMessage || 'Processing...'}</p>
        <p className="text-sm text-gray-500 mt-2">Analyzing your data</p>
      </div>
    </div>
  );

  // Render welcome/upload state
  const renderWelcome = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <TrendingUp className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sales Forecasting AI</h1>
              <p className="text-sm text-gray-500">AI-Powered Business Analytics Platform</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Transform Your Sales Data Into Actionable Insights
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your sales data and get AI-powered forecasts, KPI dashboards, 
            trend analysis, and strategic recommendations in seconds.
          </p>
        </div>

        <div className="space-y-6">
          {error && (
            <ErrorDisplay error={error} onDismiss={() => setError(null)} />
          )}

          <FileUpload 
            onDataLoaded={handleDataLoaded}
            onError={handleError}
            isLoading={status === 'processing'}
          />

          <div className="flex items-center justify-center gap-4">
            <span className="text-gray-400">or</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <SampleDataButton onGenerate={handleSampleData} />
            <button
              onClick={handleDownloadSample}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm"
            >
              <Download size={18} />
              Download sample CSV
            </button>
          </div>

          <DataFormatGuide />

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <FeatureCard
              icon={<BarChart3 className="text-blue-600" size={24} />}
              title="KPI Dashboard"
              description="Track revenue, growth rates, volatility, and more with real-time metrics."
            />
            <FeatureCard
              icon={<TrendingUp className="text-green-600" size={24} />}
              title="Revenue Forecasting"
              description="Get 12-month predictions with confidence intervals using time-series analysis."
            />
            <FeatureCard
              icon={<Lightbulb className="text-amber-600" size={24} />}
              title="AI Insights"
              description="Receive actionable recommendations for growth, risk mitigation, and optimization."
            />
          </div>
        </div>
      </main>
    </div>
  );

  // Render dashboard state
  const renderDashboard = () => {
    if (!analysis) return null;

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <TrendingUp className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Sales Forecasting AI</h1>
                  <p className="text-xs text-gray-500">{fileName}</p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors text-sm"
              >
                <RefreshCw size={18} />
                New Analysis
              </button>
            </div>

            {/* Tabs */}
            <nav className="flex gap-1 -mb-px">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors
                    ${activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'overview' && (
            <OverviewTab analysis={analysis} />
          )}
          {activeTab === 'forecast' && (
            <ForecastTab analysis={analysis} />
          )}
          {activeTab === 'insights' && (
            <InsightsTab analysis={analysis} />
          )}
          {activeTab === 'data' && (
            <DataTab analysis={analysis} rawData={rawData} />
          )}
        </main>
      </div>
    );
  };

  if (status === 'processing') return renderLoading();
  if (status === 'complete' && analysis) return renderDashboard();
  return renderWelcome();
};

// Feature Card Component
const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
    <div className="p-3 bg-gray-50 rounded-lg w-fit mb-4">{icon}</div>
    <h3 className="font-semibold text-gray-900">{title}</h3>
    <p className="text-sm text-gray-600 mt-2">{description}</p>
  </div>
);

// Overview Tab
const OverviewTab: React.FC<{ analysis: AnalysisResult }> = ({ analysis }) => (
  <div className="space-y-8">
    <KPIDashboard
      totalRevenue={analysis.kpis.totalRevenue}
      totalUnits={analysis.kpis.totalUnits}
      averageOrderValue={analysis.kpis.averageOrderValue}
      profitMargin={analysis.kpis.profitMargin}
      revenueGrowthRate={analysis.kpis.revenueGrowthRate}
      revenueVolatility={analysis.kpis.revenueVolatility}
      volatilityClassification={analysis.kpis.volatilityClassification}
      bestMonth={analysis.kpis.bestMonth}
      worstMonth={analysis.kpis.worstMonth}
      productConcentration={analysis.kpis.productConcentration}
      concentrationRisk={analysis.kpis.concentrationRisk}
      seasonalityStrength={analysis.kpis.seasonalityStrength}
    />

    <InsightsSummary insights={analysis.insights} />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <RevenueTrendChart data={analysis.monthlyData} />
      <ProductPieChart data={analysis.productData} />
    </div>

    <ForecastSummary
      nextMonthPrediction={analysis.forecast.forecastSummary.nextMonthPrediction}
      sixMonthPrediction={analysis.forecast.forecastSummary.sixMonthPrediction}
      yearEndPrediction={analysis.forecast.forecastSummary.yearEndPrediction}
      expectedGrowth={analysis.forecast.forecastSummary.expectedGrowth}
      mae={analysis.forecast.metrics.mae}
      rmse={analysis.forecast.metrics.rmse}
      r2={analysis.forecast.metrics.r2}
      trendDirection={analysis.forecast.trend.direction}
    />
  </div>
);

// Forecast Tab
const ForecastTab: React.FC<{ analysis: AnalysisResult }> = ({ analysis }) => (
  <div className="space-y-8">
    <ForecastSummary
      nextMonthPrediction={analysis.forecast.forecastSummary.nextMonthPrediction}
      sixMonthPrediction={analysis.forecast.forecastSummary.sixMonthPrediction}
      yearEndPrediction={analysis.forecast.forecastSummary.yearEndPrediction}
      expectedGrowth={analysis.forecast.forecastSummary.expectedGrowth}
      mae={analysis.forecast.metrics.mae}
      rmse={analysis.forecast.metrics.rmse}
      r2={analysis.forecast.metrics.r2}
      trendDirection={analysis.forecast.trend.direction}
    />

    <ForecastChart forecast={analysis.forecast} />

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <GrowthChart kpis={analysis.kpis} monthlyData={analysis.monthlyData} />
      <SeasonalityChart forecast={analysis.forecast} />
    </div>

    <ProfitMarginChart data={analysis.monthlyData} />
  </div>
);

// Insights Tab
const InsightsTab: React.FC<{ analysis: AnalysisResult }> = ({ analysis }) => (
  <div className="space-y-8">
    <InsightsSummary insights={analysis.insights} />
    <InsightsPanel insights={analysis.insights} />
  </div>
);

// Data Tab
const DataTab: React.FC<{ 
  analysis: AnalysisResult;
  rawData: RawDataRow[] | null;
}> = ({ analysis, rawData: _rawData }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-8">
      {/* Data Quality Report */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Quality Report</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">{analysis.validation.rowCount.toLocaleString()}</p>
            <p className="text-sm text-gray-500">Total Rows</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-700">{analysis.cleanedData.length.toLocaleString()}</p>
            <p className="text-sm text-green-600">Valid Records</p>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-lg">
            <p className="text-2xl font-bold text-amber-700">{analysis.validation.duplicatesRemoved}</p>
            <p className="text-sm text-amber-600">Duplicates Removed</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-700">{analysis.validation.outliersDetected}</p>
            <p className="text-sm text-blue-600">Outliers Handled</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Detected Columns</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(analysis.validation.detectedColumns).map(([key, value]) => (
                value && (
                  <span 
                    key={key} 
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                  >
                    {key}: <span className="font-medium">{value}</span>
                  </span>
                )
              ))}
            </div>
          </div>

          {analysis.validation.warnings.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-amber-700 mb-2">Warnings</h4>
              <ul className="space-y-1">
                {analysis.validation.warnings.map((warning, i) => (
                  <li key={i} className="text-sm text-amber-600">• {warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Product Performance */}
      <ProductBarChart data={analysis.productData} />

      {/* Data Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Data Preview</h3>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
          >
            {expanded ? 'Show less' : 'Show more'}
            <ChevronDown size={16} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-700">Product</th>
                <th className="px-4 py-3 text-right font-medium text-gray-700">Units</th>
                <th className="px-4 py-3 text-right font-medium text-gray-700">Revenue</th>
                {analysis.cleanedData[0]?.cost !== null && (
                  <th className="px-4 py-3 text-right font-medium text-gray-700">Cost</th>
                )}
                {analysis.cleanedData[0]?.profit !== null && (
                  <th className="px-4 py-3 text-right font-medium text-gray-700">Profit</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {analysis.cleanedData.slice(0, expanded ? 50 : 10).map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600">{row.dateStr}</td>
                  <td className="px-4 py-3 text-gray-900">{row.product}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{row.unitsSold}</td>
                  <td className="px-4 py-3 text-right text-gray-900 font-medium">
                    ${row.revenue.toLocaleString()}
                  </td>
                  {row.cost !== null && (
                    <td className="px-4 py-3 text-right text-gray-600">
                      ${row.cost.toLocaleString()}
                    </td>
                  )}
                  {row.profit !== null && (
                    <td className={`px-4 py-3 text-right font-medium ${row.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${row.profit.toLocaleString()}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {analysis.cleanedData.length > 10 && (
          <div className="p-4 border-t border-gray-200 text-center text-sm text-gray-500">
            Showing {expanded ? Math.min(50, analysis.cleanedData.length) : 10} of {analysis.cleanedData.length} records
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
