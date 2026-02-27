/**
 * Insights Panel Component
 * Display AI-generated business insights and recommendations
 */

import React from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  AlertCircle,
  Info,
  ChevronRight,
} from 'lucide-react';
import { BusinessInsight } from '../types';

interface InsightCardProps {
  insight: BusinessInsight;
}

const categoryConfig = {
  growth: {
    icon: TrendingUp,
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconColor: 'text-green-600',
    titleColor: 'text-green-800',
  },
  risk: {
    icon: AlertTriangle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconColor: 'text-red-600',
    titleColor: 'text-red-800',
  },
  opportunity: {
    icon: Lightbulb,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-800',
  },
  warning: {
    icon: AlertCircle,
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    iconColor: 'text-amber-600',
    titleColor: 'text-amber-800',
  },
  info: {
    icon: Info,
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    iconColor: 'text-gray-600',
    titleColor: 'text-gray-800',
  },
};

const impactBadgeColors = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-green-100 text-green-700',
};

const InsightCard: React.FC<InsightCardProps> = ({ insight }) => {
  const config = categoryConfig[insight.category];
  const Icon = config.icon;
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div 
      className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg bg-white shadow-sm`}>
          <Icon size={20} className={config.iconColor} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className={`font-semibold ${config.titleColor}`}>{insight.title}</h4>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${impactBadgeColors[insight.impact]}`}>
              {insight.impact} Impact
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
          
          {expanded && (
            <div className="mt-4 space-y-3">
              {/* Recommendation */}
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <ChevronRight size={16} />
                  Recommendation
                </div>
                <p className="text-sm text-gray-600 ml-6">{insight.recommendation}</p>
              </div>
              
              {/* Metrics */}
              {insight.metrics && Object.keys(insight.metrics).length > 0 && (
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-sm font-medium text-gray-700 mb-2">Key Metrics</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(insight.metrics).map(([key, value]) => (
                      <div key={key} className="text-sm">
                        <span className="text-gray-500">{key}:</span>{' '}
                        <span className="font-medium text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <button 
            className="text-xs text-gray-500 mt-2 hover:text-gray-700 flex items-center gap-1"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {expanded ? 'Show less' : 'Show more'}
            <ChevronRight size={14} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

interface InsightsPanelProps {
  insights: BusinessInsight[];
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights }) => {
  const [filter, setFilter] = React.useState<string>('all');
  
  const categories = [
    { id: 'all', label: 'All', count: insights.length },
    { id: 'growth', label: 'Growth', count: insights.filter(i => i.category === 'growth').length },
    { id: 'opportunity', label: 'Opportunities', count: insights.filter(i => i.category === 'opportunity').length },
    { id: 'risk', label: 'Risks', count: insights.filter(i => i.category === 'risk').length },
    { id: 'warning', label: 'Warnings', count: insights.filter(i => i.category === 'warning').length },
    { id: 'info', label: 'Info', count: insights.filter(i => i.category === 'info').length },
  ];
  
  const filteredInsights = filter === 'all' 
    ? insights 
    : insights.filter(i => i.category === filter);

  const highImpactCount = insights.filter(i => i.impact === 'High').length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Business Insights</h3>
          <p className="text-sm text-gray-500 mt-1">
            {insights.length} insights generated • {highImpactCount} high impact
          </p>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.filter(c => c.count > 0).map(category => (
          <button
            key={category.id}
            onClick={() => setFilter(category.id)}
            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
              filter === category.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category.label}
            <span className={`ml-1.5 ${filter === category.id ? 'text-blue-200' : 'text-gray-500'}`}>
              {category.count}
            </span>
          </button>
        ))}
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No insights in this category
          </div>
        ) : (
          filteredInsights.map(insight => (
            <InsightCard key={insight.id} insight={insight} />
          ))
        )}
      </div>
    </div>
  );
};

// Summary cards for quick overview
interface InsightsSummaryProps {
  insights: BusinessInsight[];
}

export const InsightsSummary: React.FC<InsightsSummaryProps> = ({ insights }) => {
  const summary = {
    growth: insights.filter(i => i.category === 'growth').length,
    opportunities: insights.filter(i => i.category === 'opportunity').length,
    risks: insights.filter(i => i.category === 'risk').length,
    warnings: insights.filter(i => i.category === 'warning').length,
  };

  const highImpact = insights.filter(i => i.impact === 'High');

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
        <div className="flex items-center gap-2">
          <TrendingUp size={20} className="text-green-600" />
          <span className="text-2xl font-bold text-green-700">{summary.growth}</span>
        </div>
        <p className="text-sm text-green-600 mt-1">Growth Insights</p>
      </div>
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center gap-2">
          <Lightbulb size={20} className="text-blue-600" />
          <span className="text-2xl font-bold text-blue-700">{summary.opportunities}</span>
        </div>
        <p className="text-sm text-blue-600 mt-1">Opportunities</p>
      </div>
      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
        <div className="flex items-center gap-2">
          <AlertTriangle size={20} className="text-red-600" />
          <span className="text-2xl font-bold text-red-700">{summary.risks}</span>
        </div>
        <p className="text-sm text-red-600 mt-1">Risks Identified</p>
      </div>
      <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
        <div className="flex items-center gap-2">
          <AlertCircle size={20} className="text-amber-600" />
          <span className="text-2xl font-bold text-amber-700">{highImpact.length}</span>
        </div>
        <p className="text-sm text-amber-600 mt-1">High Impact Items</p>
      </div>
    </div>
  );
};
