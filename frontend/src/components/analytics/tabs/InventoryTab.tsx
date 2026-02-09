import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Package, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

type RiskLevel = 'Low' | 'Medium' | 'High';

interface InventoryItem {
  item_name: string;
  category: string;
  present_stock: number;
  orders_completed_today: number;
  current_computed_stock: number;
  predicted_orders: number;
  projected_stock: number;
  risk_level: RiskLevel;
  status: 'Well Stocked' | 'Need Restocking' | 'Out of Stock';
  days_of_supply: number;
  recommended_action: string;
}

interface InventoryKPIs {
  total_items: number;
  well_stocked: number;
  need_restocking: number;
  out_of_stock: number;
  avg_days_of_supply: number;
}

interface InventoryTabProps {
  kpis: InventoryKPIs;
  items: InventoryItem[];
  isReadOnly: boolean;
}

const InventoryTab: React.FC<InventoryTabProps> = ({ kpis, items, isReadOnly }) => {
  const getRiskColor = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'High': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskIcon = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case 'Low': return <CheckCircle className="h-4 w-4" />;
      case 'Medium': return <AlertCircle className="h-4 w-4" />;
      case 'High': return <AlertTriangle className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Well Stocked': return 'text-green-600 bg-green-50';
      case 'Need Restocking': return 'text-yellow-600 bg-yellow-50';
      case 'Out of Stock': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Well Stocked': return <CheckCircle className="h-4 w-4" />;
      case 'Need Restocking': return <AlertTriangle className="h-4 w-4" />;
      case 'Out of Stock': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStockChangeIcon = (current: number, projected: number) => {
    const change = projected - current;
    if (change > 0) return <TrendingUp className="h-4 w-4 text-red-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-green-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  const getStockChangeColor = (current: number, projected: number) => {
    const change = projected - current;
    if (change > 0) return 'text-red-600'; // Stock decreasing
    if (change < 0) return 'text-green-600'; // Stock increasing
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Inventory KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Items</p>
                <p className="text-2xl font-bold">{kpis.total_items}</p>
              </div>
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Well Stocked</p>
                <p className="text-2xl font-bold text-green-600">{kpis.well_stocked}</p>
              </div>
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Need Restocking</p>
                <p className="text-2xl font-bold text-yellow-600">{kpis.need_restocking}</p>
              </div>
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{kpis.out_of_stock}</p>
              </div>
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Inventory Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Inventory Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average Days of Supply</span>
              <span className="font-semibold">{kpis.avg_days_of_supply.toFixed(1)} days</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Stock Health Score</span>
              <div className="flex items-center gap-2">
                <Progress 
                  value={(kpis.well_stocked / kpis.total_items) * 100} 
                  className="w-20" 
                />
                <span className="font-semibold">
                  {((kpis.well_stocked / kpis.total_items) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Predictive Inventory Analysis</CardTitle>
          <p className="text-sm text-gray-600">
            Forward-looking inventory impact based on demand predictions
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="font-semibold">{item.item_name}</h4>
                      <Badge variant="outline">{item.category}</Badge>
                      <Badge className={getStatusColor(item.status)}>
                        {getStatusIcon(item.status)}
                        <span className="ml-1">{item.status}</span>
                      </Badge>
                      <Badge className={getRiskColor(item.risk_level)}>
                        {getRiskIcon(item.risk_level)}
                        <span className="ml-1">{item.risk_level}</span>
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Present Stock:</span>
                        <span className="ml-2 font-semibold">{item.present_stock}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Current Stock:</span>
                        <span className="ml-2 font-semibold">{item.current_computed_stock}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Projected Stock:</span>
                        <div className="flex items-center gap-1">
                          <span className="ml-2 font-semibold">{item.projected_stock}</span>
                          {getStockChangeIcon(item.current_computed_stock, item.projected_stock)}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Days of Supply:</span>
                        <span className={`ml-2 font-semibold ${getStockChangeColor(item.current_computed_stock, item.projected_stock)}`}>
                          {item.days_of_supply}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Orders Today:</span>
                        <span className="ml-2 font-semibold">{item.orders_completed_today}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Predicted Orders:</span>
                        <span className="ml-2 font-semibold">{item.predicted_orders}</span>
                      </div>
                    </div>

                    <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-700 mb-1">Recommended Action:</p>
                      <p className="text-sm text-gray-600">{item.recommended_action}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Update Confirmation Section */}
      {!isReadOnly && (
        <Card>
          <CardHeader>
            <CardTitle>Inventory Updates</CardTitle>
            <p className="text-sm text-gray-600">
              Review and confirm inventory updates based on predictions
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-800">Important Safety Notice</p>
                    <p className="text-sm text-yellow-700 mt-1">
                      Inventory updates require human confirmation. Each update creates a new stock snapshot 
                      and historical data will never be modified.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button className="flex-1">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Review All Updates
                </Button>
                <Button variant="outline" className="flex-1">
                  <Package className="h-4 w-4 mr-2" />
                  Export Inventory Plan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InventoryTab;
