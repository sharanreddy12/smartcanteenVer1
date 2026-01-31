import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  ShoppingCart,
  ChefHat,
  AlertTriangle,
  CheckCircle,
  Settings,
  Shield,
  ArrowUp,
  ArrowDown,
  Calendar,
  PieChart,
  Target,
  Utensils,
  Star,
  Timer,
  Award,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type AnalyticsMode = 'overview' | 'detailed' | 'realtime' | 'production';

interface AnalyticsData {
  overview: {
    total_orders: number;
    total_revenue: number;
    total_users: number;
    avg_order_value: number;
    avg_preparation_time_minutes: number;
    table_turnover_rate: number;
    customer_retention_rate: number;
    revenue_per_customer: number;
    gross_profit_margin: number;
  };
  today: {
    orders: number;
    completed_orders: number;
    revenue: number;
    new_users: number;
    avg_order_value: number;
  };
  yesterday: {
    orders: number;
    completed_orders: number;
    revenue: number;
    new_users: number;
    avg_order_value: number;
  };
  this_week: {
    orders: number;
    revenue: number;
    avg_order_value: number;
  };
  last_week: {
    orders: number;
    revenue: number;
    avg_order_value: number;
  };
  this_month: {
    orders: number;
    revenue: number;
    avg_order_value: number;
  };
  last_month: {
    orders: number;
    revenue: number;
    avg_order_value: number;
  };
  growth: {
    daily: {
      orders_growth_percent: number;
      revenue_growth_percent: number;
      users_growth_percent: number;
    };
    weekly: {
      orders_growth_percent: number;
      revenue_growth_percent: number;
    };
    monthly: {
      orders_growth_percent: number;
      revenue_growth_percent: number;
    };
  };
  food_industry_metrics: {
    top_items: Array<{
      name: string;
      quantity: number;
      revenue: number;
    }>;
    food_cost_percentage: number;
    estimated_food_cost: number;
    gross_profit: number;
    gross_profit_margin: number;
    table_turnover_rate: number;
    customer_retention_rate: number;
  };
  status_breakdown: Record<string, number>;
  peak_hour: {
    hour: number;
    orders: number;
  };
  revenue?: {
    daily_revenue: Array<{
      date: string;
      orders: number;
      revenue: number;
      avg_order_value: number;
    }>;
    hourly_revenue: Array<{
      hour: number;
      orders: number;
      revenue: number;
    }>;
    dow_revenue: Array<{
      day_of_week: number;
      orders: number;
      revenue: number;
    }>;
  };
  menu?: {
    top_items: Array<{
      name: string;
      category: string;
      orders: number;
      revenue: number;
    }>;
    category_performance: Record<string, {
      orders: number;
      revenue: number;
    }>;
  };
  users?: {
    user_statistics: {
      avg_orders_per_user: number;
      avg_revenue_per_user: number;
      total_active_users: number;
      avg_customer_lifetime_value: number;
    };
    top_customers: Array<{
      name: string;
      email: string;
      order_count: number;
      total_spent: number;
      avg_order_value: number;
    }>;
    user_roles: Record<string, number>;
  };
  orders?: {
    performance_metrics: {
      avg_preparation_time_minutes: number;
      completion_rate_percent: number;
      total_orders: number;
      completed_orders: number;
    };
  };
  generated_at?: string;
}

export function AnalyticsDashboard() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<AnalyticsMode>('overview');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Safe formatting functions
  const formatCurrency = (amount: number) => {
    const safeAmount = amount !== null && amount !== undefined && !isNaN(amount) && amount >= 0 ? amount : 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  };

  const formatNumber = (num: number) => {
    const safeNum = num !== null && num !== undefined && !isNaN(num) && num >= 0 ? num : 0;
    return new Intl.NumberFormat('en-IN').format(safeNum);
  };

  const formatPercentage = (percent: number) => {
    const safePercent = percent !== null && percent !== undefined && !isNaN(percent) ? percent : 0;
    return `${safePercent.toFixed(1)}%`;
  };

  const formatTime = (minutes: number) => {
    const safeMinutes = minutes !== null && minutes !== undefined && !isNaN(minutes) && minutes >= 0 ? minutes : 0;
    if (safeMinutes < 60) {
      return `${safeMinutes.toFixed(1)} min`;
    } else {
      const hours = Math.floor(safeMinutes / 60);
      const mins = safeMinutes % 60;
      return `${hours}h ${mins.toFixed(0)}m`;
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('canteen_token');
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch('http://localhost:8000/api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setAnalyticsData(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    
    // Set up real-time updates for different modes
    let interval: NodeJS.Timeout;
    if (selectedMode === 'realtime') {
      interval = setInterval(fetchAnalytics, 15000); // Update every 15 seconds for real-time
    } else if (selectedMode === 'production') {
      interval = setInterval(fetchAnalytics, 30000); // Update every 30 seconds for production
    } else {
      interval = setInterval(fetchAnalytics, 60000); // Update every minute for other modes
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedMode]);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    subtitle,
    trend,
    trendValue
  }: {
    title: string;
    value: string | number;
    icon: any;
    color: string;
    subtitle?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="relative overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className={`h-4 w-4 ${color}`} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {trend && trendValue && (
            <div className={`flex items-center text-xs ${
              trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
            }`}>
              {trend === 'up' ? <ArrowUp className="h-3 w-3 mr-1" /> : 
               trend === 'down' ? <ArrowDown className="h-3 w-3 mr-1" /> : null}
              {trendValue}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  const getTrendIcon = (value: number) => {
    if (value > 0) return 'up';
    if (value < 0) return 'down';
    return 'neutral';
  };

  const getDayName = (dayIndex: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayIndex];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span>Error loading analytics: {error}</span>
          </div>
          <Button onClick={fetchAnalytics} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!analyticsData) {
    return (
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-yellow-600">
            <AlertTriangle className="h-5 w-5" />
            <span>No analytics data available</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Mode Selection */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Modern food industry analytics with real-time insights
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value as AnalyticsMode)}
            className="px-3 py-2 border rounded-md text-sm bg-white"
          >
            <option value="overview">Overview</option>
            <option value="detailed">Detailed</option>
            <option value="realtime">Real-time</option>
            <option value="production">Production</option>
          </select>
          <Button onClick={fetchAnalytics} variant="outline" size="sm">
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Mode Indicator */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                selectedMode === 'overview' ? 'bg-blue-500' :
                selectedMode === 'detailed' ? 'bg-purple-500' :
                selectedMode === 'realtime' ? 'bg-green-500' :
                'bg-orange-500'
              }`} />
              <span className="font-medium capitalize">{selectedMode} Mode</span>
            </div>
            {lastUpdated && (
              <span className="text-sm text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Overview Mode */}
      {selectedMode === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics with Trends */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Today's Revenue"
              value={formatCurrency(analyticsData.today.revenue)}
              icon={DollarSign}
              color="text-green-600"
              subtitle="Completed orders only"
              trend={getTrendIcon(analyticsData.growth.daily.revenue_growth_percent)}
              trendValue={formatPercentage(analyticsData.growth.daily.revenue_growth_percent)}
            />
            <StatCard
              title="Today's Orders"
              value={formatNumber(analyticsData.today.orders)}
              icon={ShoppingCart}
              color="text-blue-600"
              subtitle={`Completed: ${analyticsData.today.completed_orders}`}
              trend={getTrendIcon(analyticsData.growth.daily.orders_growth_percent)}
              trendValue={formatPercentage(analyticsData.growth.daily.orders_growth_percent)}
            />
            <StatCard
              title="Active Users"
              value={formatNumber(analyticsData.today.new_users)}
              icon={Users}
              color="text-purple-600"
              subtitle="New registrations today"
              trend={getTrendIcon(analyticsData.growth.daily.users_growth_percent)}
              trendValue={formatPercentage(analyticsData.growth.daily.users_growth_percent)}
            />
            <StatCard
              title="Avg Order Value"
              value={formatCurrency(analyticsData.today.avg_order_value)}
              icon={Target}
              color="text-orange-600"
              subtitle="Per completed order"
            />
          </div>

          {/* Food Industry Specific Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Preparation Time"
              value={formatTime(analyticsData.overview.avg_preparation_time_minutes)}
              icon={Clock}
              color="text-cyan-600"
              subtitle="Average time to start"
            />
            <StatCard
              title="Table Turnover"
              value={`${formatNumber(analyticsData.overview.table_turnover_rate)}/hr`}
              icon={Utensils}
              color="text-indigo-600"
              subtitle="Peak hours (12-2 PM)"
            />
            <StatCard
              title="Customer Retention"
              value={formatPercentage(analyticsData.overview.customer_retention_rate)}
              icon={Award}
              color="text-pink-600"
              subtitle="Monthly repeat customers"
            />
          </div>

          {/* Top Selling Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2 text-yellow-500" />
                Top Selling Items (30 days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analyticsData.food_industry_metrics.top_items.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant="secondary">{index + 1}</Badge>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(item.revenue)}</div>
                      <div className="text-sm text-muted-foreground">{item.quantity} sold</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Production Mode */}
      {selectedMode === 'production' && (
        <div className="space-y-6">
          {/* Production Safety Metrics */}
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-800">
                <Shield className="h-5 w-5 mr-2" />
                Production Safety Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  title="Completion Rate"
                  value={formatPercentage(analyticsData.orders?.performance_metrics.completion_rate_percent || 0)}
                  icon={CheckCircle}
                  color="text-green-600"
                  subtitle="Orders completed successfully"
                />
                <StatCard
                  title="Avg Preparation"
                  value={formatTime(analyticsData.overview.avg_preparation_time_minutes)}
                  icon={Timer}
                  color="text-blue-600"
                  subtitle="Safe time calculations"
                />
                <StatCard
                  title="Gross Profit Margin"
                  value={formatPercentage(analyticsData.overview.gross_profit_margin)}
                  icon={DollarSign}
                  color="text-green-600"
                  subtitle="After food costs"
                />
                <StatCard
                  title="Revenue/Customer"
                  value={formatCurrency(analyticsData.overview.revenue_per_customer)}
                  icon={Users}
                  color="text-purple-600"
                  subtitle="Average lifetime value"
                />
              </div>
            </CardContent>
          </Card>

          {/* Food Cost Analysis */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Food Cost Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Revenue:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.overview.total_revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Food Cost ({analyticsData.food_industry_metrics.food_cost_percentage}%):</span>
                    <span className="font-semibold text-red-600">
                      -{formatCurrency(analyticsData.food_industry_metrics.estimated_food_cost)}
                    </span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between">
                      <span className="font-medium">Gross Profit:</span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(analyticsData.food_industry_metrics.gross_profit)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Order Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(analyticsData.status_breakdown).map(([status, count]) => (
                    <div key={status} className="flex justify-between items-center">
                      <span className="capitalize">{status}:</span>
                      <Badge variant={status === 'completed' ? 'default' : 'secondary'}>
                        {count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Realtime Mode */}
      {selectedMode === 'realtime' && (
        <div className="space-y-6">
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center text-green-800">
                <Activity className="h-5 w-5 mr-2" />
                Real-time Operations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  title="Active Orders"
                  value={formatNumber(analyticsData.today.orders - analyticsData.today.completed_orders)}
                  icon={ShoppingCart}
                  color="text-blue-600"
                  subtitle="Currently in progress"
                />
                <StatCard
                  title="Peak Hour"
                  value={`${analyticsData.peak_hour.hour}:00`}
                  icon={Clock}
                  color="text-orange-600"
                  subtitle={`${analyticsData.peak_hour.orders} orders`}
                />
                <StatCard
                  title="Today's Progress"
                  value={formatPercentage((analyticsData.today.completed_orders / analyticsData.today.orders) * 100)}
                  icon={Target}
                  color="text-green-600"
                  subtitle="Completion rate"
                />
              </div>
            </CardContent>
          </Card>

          {/* Hourly Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Hourly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 24 }, (_, i) => {
                  const hourData = analyticsData.revenue?.hourly_revenue.find(h => h.hour === i);
                  const orders = hourData?.orders || 0;
                  const revenue = hourData?.revenue || 0;
                  
                  return (
                    <div key={i} className="text-center p-2 bg-gray-50 rounded">
                      <div className="text-xs font-medium">{i}:00</div>
                      <div className="text-sm font-bold">{orders}</div>
                      <div className="text-xs text-muted-foreground">{formatCurrency(revenue)}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Mode */}
      {selectedMode === 'detailed' && (
        <div className="space-y-6">
          {/* Period Comparisons */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Daily Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Today:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.today.revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Yesterday:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.yesterday.revenue)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex items-center justify-between">
                      <span>Change:</span>
                      <span className={`font-bold ${
                        analyticsData.growth.daily.revenue_growth_percent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatPercentage(analyticsData.growth.daily.revenue_growth_percent)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Weekly Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>This Week:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.this_week.revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Week:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.last_week.revenue)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex items-center justify-between">
                      <span>Change:</span>
                      <span className={`font-bold ${
                        analyticsData.growth.weekly.revenue_growth_percent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatPercentage(analyticsData.growth.weekly.revenue_growth_percent)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Monthly Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>This Month:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.this_month.revenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Month:</span>
                    <span className="font-semibold">{formatCurrency(analyticsData.last_month.revenue)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex items-center justify-between">
                      <span>Change:</span>
                      <span className={`font-bold ${
                        analyticsData.growth.monthly.revenue_growth_percent >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatPercentage(analyticsData.growth.monthly.revenue_growth_percent)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customer Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Customer Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  title="Total Users"
                  value={formatNumber(analyticsData.overview.total_users)}
                  icon={Users}
                  color="text-blue-600"
                  subtitle="All registered users"
                />
                <StatCard
                  title="Active Users"
                  value={formatNumber(analyticsData.users?.user_statistics.total_active_users || 0)}
                  icon={Activity}
                  color="text-green-600"
                  subtitle="Active this month"
                />
                <StatCard
                  title="Avg Orders/User"
                  value={formatNumber(analyticsData.users?.user_statistics.avg_orders_per_user || 0)}
                  icon={ShoppingCart}
                  color="text-purple-600"
                  subtitle="Monthly average"
                />
                <StatCard
                  title="Customer LTV"
                  value={formatCurrency(analyticsData.users?.user_statistics.avg_customer_lifetime_value || 0)}
                  icon={DollarSign}
                  color="text-orange-600"
                  subtitle="Lifetime value"
                />
              </div>
            </CardContent>
          </Card>

          {/* Top Customers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2 text-yellow-500" />
                Top Customers (30 days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analyticsData.users?.top_customers.slice(0, 5).map((customer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant="secondary">{index + 1}</Badge>
                      <div>
                        <div className="font-medium">{customer.name}</div>
                        <div className="text-sm text-muted-foreground">{customer.email}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(customer.total_spent)}</div>
                      <div className="text-sm text-muted-foreground">{customer.order_count} orders</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Menu Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2" />
                Category Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(analyticsData.menu?.category_performance || {}).map(([category, data]) => (
                  <div key={category} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium capitalize">{category}</span>
                      <Badge variant="outline">{data.orders} orders</Badge>
                    </div>
                    <div className="text-lg font-semibold">{formatCurrency(data.revenue)}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
