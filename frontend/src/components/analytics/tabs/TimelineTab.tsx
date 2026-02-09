import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, AlertTriangle, XCircle } from 'lucide-react';

type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

interface TimelinePoint {
  time: string;
  predicted_demand: number;
  confidence: number;
  actual_demand?: number;
  risk_level: RiskLevel;
  factors: string[];
}

interface TimelineTabProps {
  data: TimelinePoint[];
  dateOption: string;
  forecastType: string;
}

const TimelineTab: React.FC<TimelineTabProps> = ({ data, dateOption, forecastType }) => {
  const getRiskColor = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskIcon = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case 'low': return <CheckCircle className="h-4 w-4" />;
      case 'medium': return <AlertCircle className="h-4 w-4" />;
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'critical': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getAggregationType = () => {
    if (dateOption === 'today' || dateOption === 'tomorrow') return 'Hourly';
    if (dateOption === 'this_week' || dateOption === 'last_week') return 'Daily';
    return 'Daily';
  };

  // Sort chronologically (time-based data should always be chronological)
  const sortedData = [...data].sort((a, b) => {
    const timeA = new Date(a.time).getTime();
    const timeB = new Date(b.time).getTime();
    return timeA - timeB;
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Demand Trends - {getAggregationType()} View</span>
            <Badge variant="outline">{forecastType.replace('_', ' ')}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedData.map((point, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-semibold">{point.time}</h4>
                    <Badge className={getRiskColor(point.risk_level)}>
                      {getRiskIcon(point.risk_level)}
                      <span className="ml-1">{point.risk_level.toUpperCase()}</span>
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">
                      Predicted: <span className="font-semibold">{point.predicted_demand}</span> units
                    </p>
                    {point.actual_demand && (
                      <p className="text-sm text-gray-600">
                        Actual: <span className="font-semibold">{point.actual_demand}</span> units
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      Confidence: <span className="font-semibold">{(point.confidence * 100).toFixed(1)}%</span>
                    </p>
                  </div>
                  {point.factors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">Contributing factors:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {point.factors.map((factor, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{point.predicted_demand}</div>
                  <div className="text-sm text-gray-500">units</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TimelineTab;
