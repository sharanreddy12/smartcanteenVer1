import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Activity, TrendingUp, TrendingDown, Calendar, Target } from 'lucide-react';

interface KPIMetrics {
  average_daily_demand: number;
  highest_daily_demand: number;
  lowest_daily_demand: number;
  forecast_period: string;
  accuracy: number | null;
  total_items_analyzed: number;
  confidence_score: number;
}

interface OverviewTabProps {
  kpis: KPIMetrics;
  isReadOnly: boolean;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ kpis, isReadOnly }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Daily Demand</p>
                <p className="text-2xl font-bold">{kpis.average_daily_demand.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Units per day</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Highest Daily Demand</p>
                <p className="text-2xl font-bold">{kpis.highest_daily_demand.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Peak demand</p>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Lowest Daily Demand</p>
                <p className="text-2xl font-bold">{kpis.lowest_daily_demand.toLocaleString()}</p>
                <p className="text-xs text-gray-500">Minimum demand</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-full">
                <TrendingDown className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Forecast Period</p>
                <p className="text-2xl font-bold">{kpis.forecast_period}</p>
                <p className="text-xs text-gray-500">Analysis period</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-full">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accuracy</p>
                <p className="text-2xl font-bold">
                  {kpis.accuracy !== null ? `${kpis.accuracy.toFixed(1)}%` : 'N/A'}
                </p>
                <p className="text-xs text-gray-500">
                  {isReadOnly ? 'Historical accuracy' : 'Not available for future dates'}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-full">
                <Target className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Model Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Items Analyzed</span>
                <span className="font-semibold">{kpis.total_items_analyzed}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Confidence Score</span>
                <div className="flex items-center gap-2">
                  <Progress value={kpis.confidence_score * 100} className="w-20" />
                  <span className="font-semibold">{(kpis.confidence_score * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Forecast Reliability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Data Freshness</span>
                <Badge variant={kpis.confidence_score > 0.8 ? 'default' : 'secondary'}>
                  {kpis.confidence_score > 0.8 ? 'Fresh' : 'Stale'}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Prediction Quality</span>
                <Badge variant={kpis.accuracy !== null && kpis.accuracy > 80 ? 'default' : 'secondary'}>
                  {kpis.accuracy !== null && kpis.accuracy > 80 ? 'High' : 'Medium'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OverviewTab;
