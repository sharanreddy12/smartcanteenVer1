import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useOrders } from '@/contexts/OrderContext';
import { Button } from '@/components/ui/button';
import { Shield, ShoppingBag, Clock, IndianRupee, TrendingUp, LogOut, BarChart3, Brain, FileText } from 'lucide-react';
import { UserManagement } from '@/components/admin/UserManagement';
import { MenuManagement } from '@/components/admin/MenuManagement';
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard';
import PredictiveAnalyticsDashboard from '@/components/analytics/PredictiveAnalyticsDashboard';
import BillingDashboardEnhanced from '@/components/billing/BillingDashboardEnhanced';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProfileButton } from '@/components/ui/Profile';

export default function Admin() {
  const { user, logout, isSuperAdmin } = useAuth();
  const { orders } = useOrders();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Stats calculations
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((acc, o) => acc + o.totalPrice, 0);
  const avgOrderTime = orders.length > 0
    ? Math.round(orders.reduce((acc, o) => acc + o.estimatedTime, 0) / orders.length)
    : 0;
  const pendingOrders = orders.filter(o => o.status !== 'completed').length;

  const stats = [
    { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'text-primary' },
    { label: 'Revenue', value: `₹${totalRevenue.toFixed(2)}`, icon: IndianRupee, color: 'text-secondary' },
    { label: 'Avg. Wait Time', value: `${avgOrderTime} min`, icon: Clock, color: 'text-blue-500' },
    { label: 'Active Orders', value: pendingOrders, icon: TrendingUp, color: 'text-purple-500' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b shadow-soft">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-foreground rounded-xl">
                <Shield className="h-6 w-6 text-background" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-foreground">
                  {isSuperAdmin ? 'SuperAdmin Dashboard' : 'Admin Dashboard'}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {isSuperAdmin ? 'Manage your canteen with advanced analytics' : 'Manage your canteen'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-sm text-right hidden sm:block">
                <p className="font-medium">{user?.fullname}</p>
                <p className="text-xs text-muted-foreground">{user?.role}</p>
              </div>
              
              <ProfileButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-xl border p-4 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="management" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="management">Management</TabsTrigger>
            <TabsTrigger value="billing">
              <FileText className="h-4 w-4 mr-2" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="predictive">
              <Brain className="h-4 w-4 mr-2" />
              Predictive AI
            </TabsTrigger>
            {isSuperAdmin && (
              <TabsTrigger value="analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="management" className="space-y-6">
            {/* Menu Management - SUPER ADMIN ONLY */}
            {isSuperAdmin && <MenuManagement />}

            {/* User Management */}
            <UserManagement />

            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-4 bg-accent rounded-xl border border-primary/20"
            >
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-accent-foreground">Access Control</p>
                  <p className="text-sm text-muted-foreground">
                    {isSuperAdmin 
                      ? "As Super Admin, you have full access to all features including advanced analytics, menu management, and user management."
                      : "Only Super Admins can manage the Menu and create Admins. Regular Admins can only manage Kitchen Staff and view statistics."
                    }
                  </p>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="billing" className="mt-6">
            <BillingDashboardEnhanced />
          </TabsContent>

          {/* Predictive Analytics Tab */}
          <TabsContent value="predictive" className="space-y-6">
            <PredictiveAnalyticsDashboard />
          </TabsContent>

          {isSuperAdmin && (
            <TabsContent value="analytics" className="space-y-6">
              <AnalyticsDashboard />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
