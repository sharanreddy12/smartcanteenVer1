import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  Eye, 
  Edit, 
  Trash2,
  CreditCard,
  IndianRupee,
  Calendar,
  User,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  ShoppingCart,
  Activity,
  BarChart3,
  PieChart,
  Filter,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Building,
  Settings,
  Printer,
  Share2,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Target,
  Award,
  Star,
  TrendingDown,
  AlertTriangle,
  Info,
  MoreHorizontal,
  Smartphone,
  Wallet
} from 'lucide-react';

interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  order_id?: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  status: string;
  due_date?: string;
  paid_date?: string;
  notes?: string;
  payment_method?: string;
  created_at: string;
  updated_at: string;
  is_overdue: boolean;
  amount_due: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  items?: Array<{
    name: string;
    price: number;
    quantity: number;
    description?: string;
  }>;
}

interface Payment {
  id: string;
  invoice_id: string;
  payment_reference: string;
  amount: number;
  payment_method: string;
  transaction_id?: string;
  status: string;
  gateway_response?: string;
  gateway_name?: string;
  created_at: string;
  updated_at: string;
}

interface BillingSettings {
  id: string;
  tax_rate: number;
  tax_name: string;
  currency: string;
  currency_symbol: string;
  invoice_prefix: string;
  invoice_number_length: number;
  business_name?: string;
  business_address?: string;
  business_phone?: string;
  business_email?: string;
  payment_methods: string[];
}

interface RevenueSummary {
  summary: {
    total_revenue: number;
    total_orders: number;
    total_invoices: number;
    paid_invoices: number;
    pending_invoices: number;
    average_order_value: number;
    growth_rate: number;
  };
  daily_revenue: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  payment_breakdown: {
    cash: number;
    card: number;
    upi: number;
    other: number;
  };
}

const BillingDashboardEnhanced: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [revenueSummary, setRevenueSummary] = useState<RevenueSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState<string | null>(null);
  
  // Manual invoice creation state
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [createInvoiceData, setCreateInvoiceData] = useState({
    customer_id: '',
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    items: [{ name: '', price: 0, quantity: 1, description: '' }],
    notes: '',
    payment_method: 'cash'
  });
  const [isCreating, setIsCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  // Fetch data from API
  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    try {
      const token = localStorage.getItem('canteen_token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch all billing data
      const [invoicesRes, settingsRes, revenueRes] = await Promise.all([
        fetch('http://localhost:8000/api/billing/invoices', { headers }),
        fetch('http://localhost:8000/api/billing/settings', { headers }),
        fetch('http://localhost:8000/api/billing/revenue/summary', { headers })
      ]);

      if (invoicesRes.ok) {
        const invoicesData = await invoicesRes.json();
        setInvoices(invoicesData);
      }

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings(settingsData);
      }

      if (revenueRes.ok) {
        const revenueData = await revenueRes.json();
        setRevenueSummary(revenueData);
      }

    } catch (err) {
      setError('Failed to fetch billing data');
      console.error('Error fetching billing data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create manual invoice
  const createManualInvoice = async () => {
    setIsCreating(true);
    try {
      const token = localStorage.getItem('canteen_token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Calculate totals
      const subtotal = createInvoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const taxRate = settings?.tax_rate || 18;
      const taxAmount = subtotal * (taxRate / 100);
      const totalAmount = subtotal + taxAmount;

      const invoicePayload = {
        customer_id: parseInt(createInvoiceData.customer_id),
        customer_name: createInvoiceData.customer_name,
        customer_email: createInvoiceData.customer_email,
        customer_phone: createInvoiceData.customer_phone,
        items: createInvoiceData.items.filter(item => item.name && item.price > 0),
        subtotal,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        notes: createInvoiceData.notes,
        payment_method: createInvoiceData.payment_method
      };

      const response = await fetch('http://localhost:8000/api/billing/invoices', {
        method: 'POST',
        headers,
        body: JSON.stringify(invoicePayload)
      });

      if (response.ok) {
        const newInvoice = await response.json();
        setInvoices([newInvoice, ...invoices]);
        setCreateSuccess(true);
        setIsCreateDialogOpen(false);
        
        // Reset form
        setCreateInvoiceData({
          customer_id: '',
          customer_name: '',
          customer_email: '',
          customer_phone: '',
          items: [{ name: '', price: 0, quantity: 1, description: '' }],
          notes: '',
          payment_method: 'cash'
        });
        
        // Refresh data
        fetchBillingData();
        
        // Hide success message after 3 seconds
        setTimeout(() => setCreateSuccess(false), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to create invoice');
      }
    } catch (err) {
      setError('Failed to create invoice');
      console.error('Error creating invoice:', err);
    } finally {
      setIsCreating(false);
    }
  };

  // Add item to invoice
  const addInvoiceItem = () => {
    setCreateInvoiceData({
      ...createInvoiceData,
      items: [...createInvoiceData.items, { name: '', price: 0, quantity: 1, description: '' }]
    });
  };

  // Update invoice item
  const updateInvoiceItem = (index: number, field: string, value: any) => {
    const updatedItems = [...createInvoiceData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setCreateInvoiceData({ ...createInvoiceData, items: updatedItems });
  };

  // Remove invoice item
  const removeInvoiceItem = (index: number) => {
    if (createInvoiceData.items.length > 1) {
      setCreateInvoiceData({
        ...createInvoiceData,
        items: createInvoiceData.items.filter((_, i) => i !== index)
      });
    }
  };

  // Calculate invoice totals
  const calculateInvoiceTotals = () => {
    const subtotal = createInvoiceData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = settings?.tax_rate || 18;
    const taxAmount = subtotal * (taxRate / 100);
    const totalAmount = subtotal + taxAmount;
    return { subtotal, taxAmount, totalAmount };
  };

  // Quick actions for invoices
  const markInvoiceAsPaid = async (invoiceId: string) => {
    try {
      const token = localStorage.getItem('canteen_token');
      if (!token) return;

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const response = await fetch(`http://localhost:8000/api/billing/invoices/${invoiceId}/mark-paid`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ payment_method: 'cash' })
      });

      if (response.ok) {
        // Update local state
        setInvoices(invoices.map(inv => 
          inv.id === invoiceId 
            ? { ...inv, status: 'paid', paid_date: new Date().toISOString() }
            : inv
        ));
        fetchBillingData(); // Refresh data
      }
    } catch (err) {
      console.error('Error marking invoice as paid:', err);
    }
  };

  const sendPaymentReminder = async (invoiceId: string) => {
    try {
      const token = localStorage.getItem('canteen_token');
      const response = await fetch(`http://localhost:8000/api/billing/invoices/${invoiceId}/send-reminder`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Payment reminder sent: ${data.message}`);
        fetchBillingData();
      } else {
        alert('Failed to send payment reminder');
      }
    } catch (error) {
      alert('Error sending payment reminder');
    }
  };

  const viewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowViewDialog(true);
  };

  const downloadInvoice = async (invoice: Invoice) => {
    try {
      const token = localStorage.getItem('canteen_token');
      const response = await fetch(`http://localhost:8000/api/billing/invoices/${invoice.id}/export`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${invoice.invoice_number}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Failed to download invoice');
      }
    } catch (error) {
      alert('Error downloading invoice');
    }
  };

  const deleteInvoice = async (invoiceId: string) => {
    try {
      const token = localStorage.getItem('canteen_token');
      const response = await fetch(`http://localhost:8000/api/billing/invoices/${invoiceId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        alert(result.message || 'Invoice deleted successfully');
        setShowDeleteDialog(false);
        fetchBillingData();
      } else {
        const errorData = await response.json();
        alert(`Failed to delete invoice: ${errorData.detail || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Error deleting invoice. Please try again.');
    }
  };

  const fetchUserData = async (userId: string) => {
    try {
      const token = localStorage.getItem('canteen_token');
      const response = await fetch(`http://localhost:8000/api/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const userData = await response.json();
        return userData.fullname || userData.name || `User ${userId}`;
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
    return `User ${userId}`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      case 'cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'overdue': return <AlertCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = revenueSummary?.summary?.total_revenue || 0;
  const totalInvoices = revenueSummary?.summary?.total_invoices || 0;
  const paidInvoices = revenueSummary?.summary?.paid_invoices || 0;
  const pendingInvoices = revenueSummary?.summary?.pending_invoices || 0;
  const averageOrderValue = revenueSummary?.summary?.average_order_value || 0;
  const growthRate = revenueSummary?.summary?.growth_rate || 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600">Loading billing data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <AlertCircle className="w-8 h-8 text-red-500" />
        <span className="ml-2 text-red-600">{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Success Message */}
      {createSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
          <span className="text-green-800">Invoice created successfully!</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Billing Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage invoices, payments, and revenue analytics</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={fetchBillingData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Customer Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customer_id">Customer ID *</Label>
                    <Input
                      id="customer_id"
                      type="number"
                      placeholder="Enter customer ID"
                      value={createInvoiceData.customer_id}
                      onChange={(e) => setCreateInvoiceData({...createInvoiceData, customer_id: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer_name">Customer Name *</Label>
                    <Input
                      id="customer_name"
                      placeholder="Enter customer name"
                      value={createInvoiceData.customer_name}
                      onChange={(e) => setCreateInvoiceData({...createInvoiceData, customer_name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer_email">Email</Label>
                    <Input
                      id="customer_email"
                      type="email"
                      placeholder="customer@example.com"
                      value={createInvoiceData.customer_email}
                      onChange={(e) => setCreateInvoiceData({...createInvoiceData, customer_email: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="customer_phone">Phone</Label>
                    <Input
                      id="customer_phone"
                      placeholder="+91 9876543210"
                      value={createInvoiceData.customer_phone}
                      onChange={(e) => setCreateInvoiceData({...createInvoiceData, customer_phone: e.target.value})}
                    />
                  </div>
                </div>

                {/* Invoice Items */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label>Invoice Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addInvoiceItem}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {createInvoiceData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 border rounded-lg">
                        <div>
                          <Label>Item Name *</Label>
                          <Input
                            placeholder="Item name"
                            value={item.name}
                            onChange={(e) => updateInvoiceItem(index, 'name', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Price *</Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={item.price || ''}
                            onChange={(e) => updateInvoiceItem(index, 'price', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <Label>Quantity *</Label>
                          <Input
                            type="number"
                            min="1"
                            placeholder="1"
                            value={item.quantity}
                            onChange={(e) => updateInvoiceItem(index, 'quantity', parseInt(e.target.value) || 1)}
                          />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Input
                            placeholder="Optional description"
                            value={item.description}
                            onChange={(e) => updateInvoiceItem(index, 'description', e.target.value)}
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeInvoiceItem(index)}
                            disabled={createInvoiceData.items.length === 1}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Invoice Summary */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Invoice Summary</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>₹{calculateInvoiceTotals().subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax ({settings?.tax_rate || 18}%):</span>
                      <span>₹{calculateInvoiceTotals().taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span>₹{calculateInvoiceTotals().totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="payment_method">Payment Method</Label>
                    <Select value={createInvoiceData.payment_method} onValueChange={(value) => setCreateInvoiceData({...createInvoiceData, payment_method: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="net_banking">Net Banking</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Additional notes for this invoice"
                      value={createInvoiceData.notes}
                      onChange={(e) => setCreateInvoiceData({...createInvoiceData, notes: e.target.value})}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={createManualInvoice} 
                    disabled={isCreating || !createInvoiceData.customer_id || !createInvoiceData.customer_name || createInvoiceData.items.every(item => !item.name)}
                  >
                    {isCreating ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Create Invoice
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{totalRevenue.toLocaleString()}</div>
            <div className="flex items-center mt-2 text-blue-100">
              {growthRate >= 0 ? (
                <ArrowUpRight className="w-4 h-4 mr-1" />
              ) : (
                <ArrowDownRight className="w-4 h-4 mr-1" />
              )}
              <span className="text-sm">
                {growthRate >= 0 ? '+' : ''}{growthRate.toFixed(1)}% from last month
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Total Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalInvoices}</div>
            <div className="flex items-center mt-2 text-green-100">
              <CheckCircle className="w-4 h-4 mr-1" />
              <span className="text-sm">{paidInvoices} paid</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingInvoices}</div>
            <div className="flex items-center mt-2 text-yellow-100">
              <AlertTriangle className="w-4 h-4 mr-1" />
              <span className="text-sm">Awaiting payment</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Avg Order Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{averageOrderValue.toFixed(0)}</div>
            <div className="flex items-center mt-2 text-purple-100">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span className="text-sm">Per transaction</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="invoices" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search invoices..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="min-w-[150px]">
                  <Label htmlFor="status">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Invoices List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Invoices ({filteredInvoices.length})
                </span>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredInvoices.map((invoice) => (
                  <div key={invoice.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(invoice.status)}
                          <span className="font-medium">{invoice.invoice_number}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <User className="w-4 h-4" />
                          <span>{invoice.customer_name || invoice.customer_email || `User ${invoice.customer_id}`}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(invoice.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-semibold">₹{invoice.total_amount.toFixed(2)}</div>
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setExpandedInvoice(expandedInvoice === invoice.id ? null : invoice.id)}
                          >
                            {expandedInvoice === invoice.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => viewInvoice(invoice)}
                            title="View Invoice"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => downloadInvoice(invoice)}
                            title="Download Invoice"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          {invoice.status === 'pending' && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => markInvoiceAsPaid(invoice.id)}
                              className="text-green-600 hover:text-green-700"
                              title="Mark as Paid"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => sendPaymentReminder(invoice.id)}
                              className="text-blue-600 hover:text-blue-700"
                              title="Send Reminder"
                            >
                              <Mail className="w-4 h-4" />
                            </Button>
                          )}
                          <div className="relative">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => setShowMoreMenu(showMoreMenu === invoice.id ? null : invoice.id)}
                              title="More Options"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                            {showMoreMenu === invoice.id && (
                              <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-[120px]">
                                <button
                                  onClick={() => {
                                    setSelectedInvoice(invoice);
                                    setShowDeleteDialog(true);
                                    setShowMoreMenu(null);
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Expandable Details */}
                    {expandedInvoice === invoice.id && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Subtotal:</span>
                            <div className="font-medium">₹{invoice.subtotal.toFixed(2)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Tax:</span>
                            <div className="font-medium">₹{invoice.tax_amount.toFixed(2)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Discount:</span>
                            <div className="font-medium">₹{invoice.discount_amount.toFixed(2)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Payment Method:</span>
                            <div className="font-medium">{invoice.payment_method || 'N/A'}</div>
                          </div>
                        </div>
                        {invoice.notes && (
                          <div className="mt-3">
                            <span className="text-gray-600">Notes:</span>
                            <div className="text-sm mt-1">{invoice.notes}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                
                {filteredInvoices.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>No invoices found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100">Total Revenue</p>
                    <p className="text-2xl font-bold">₹{(revenueSummary?.summary?.total_revenue || 0).toLocaleString()}</p>
                    <div className="flex items-center mt-1 text-sm">
                      <ArrowUpRight className="w-4 h-4 mr-1" />
                      <span>+12.5%</span>
                    </div>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100">Paid Invoices</p>
                    <p className="text-2xl font-bold">{revenueSummary?.summary?.paid_invoices || 0}</p>
                    <div className="flex items-center mt-1 text-sm">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      <span>{((revenueSummary?.summary?.paid_invoices || 0) / (revenueSummary?.summary?.total_invoices || 1) * 100).toFixed(1)}% rate</span>
                    </div>
                  </div>
                  <FileText className="w-8 h-8 text-green-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100">Pending</p>
                    <p className="text-2xl font-bold">{revenueSummary?.summary?.pending_invoices || 0}</p>
                    <div className="flex items-center mt-1 text-sm">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Need attention</span>
                    </div>
                  </div>
                  <AlertCircle className="w-8 h-8 text-orange-200" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100">Avg Order</p>
                    <p className="text-2xl font-bold">₹{((revenueSummary?.summary?.total_revenue || 0) / (revenueSummary?.summary?.total_invoices || 1)).toFixed(0)}</p>
                    <div className="flex items-center mt-1 text-sm">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      <span>+8.2%</span>
                    </div>
                  </div>
                  <Target className="w-8 h-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Revenue Trend
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    Last 7 days
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Revenue chart visualization</p>
                    <p className="text-sm">Daily revenue trend analysis</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <PieChart className="w-5 h-5 mr-2" />
                    Payment Methods Distribution
                  </div>
                  <div className="text-sm text-gray-500">
                    {revenueSummary?.summary?.total_invoices || 0} transactions
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Cash', amount: revenueSummary?.payment_breakdown?.cash || 0, color: 'bg-green-500', icon: <IndianRupee className="w-4 h-4" /> },
                    { name: 'Card', amount: revenueSummary?.payment_breakdown?.card || 0, color: 'bg-blue-500', icon: <CreditCard className="w-4 h-4" /> },
                    { name: 'UPI', amount: revenueSummary?.payment_breakdown?.upi || 0, color: 'bg-purple-500', icon: <Smartphone className="w-4 h-4" /> },
                    { name: 'Other', amount: revenueSummary?.payment_breakdown?.other || 0, color: 'bg-gray-500', icon: <Wallet className="w-4 h-4" /> }
                  ].map((method) => {
                    const total = revenueSummary?.payment_breakdown ? 
                      Object.values(revenueSummary.payment_breakdown).reduce((a, b) => a + b, 0) : 1;
                    const percentage = total > 0 ? (method.amount / total * 100).toFixed(1) : 0;
                    
                    return (
                      <div key={method.name} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 ${method.color} rounded-full mr-2`}></div>
                            <span className="flex items-center gap-1">
                              {method.icon}
                              {method.name}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{method.amount.toLocaleString()}</div>
                            <div className="text-sm text-gray-500">{percentage}%</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${method.color} h-2 rounded-full transition-all duration-300`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Activity className="w-5 h-5 mr-2" />
                  Performance Metrics
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <Award className="w-4 h-4 mr-1" />
                  This month
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-600">+24.5%</div>
                  <div className="text-sm text-gray-600">Revenue Growth</div>
                  <div className="text-xs text-green-600 mt-1">↑ vs last month</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">89.2%</div>
                  <div className="text-sm text-gray-600">Payment Rate</div>
                  <div className="text-xs text-green-600 mt-1">↑ 5.3% improvement</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-full mx-auto mb-2">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-orange-600">2.3 days</div>
                  <div className="text-sm text-gray-600">Avg Payment Time</div>
                  <div className="text-xs text-green-600 mt-1">↓ 0.5 day faster</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mx-auto mb-2">
                    <Star className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-purple-600">4.8</div>
                  <div className="text-sm text-gray-600">Customer Rating</div>
                  <div className="text-xs text-green-600 mt-1">↑ 0.3 points</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Recent Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Payment history will be displayed here</p>
                <p className="text-sm">Payment tracking implementation needed</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Billing Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              {settings && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="tax_rate">Tax Rate (%)</Label>
                      <Input
                        id="tax_rate"
                        type="number"
                        value={settings.tax_rate}
                        onChange={(e) => setSettings({...settings, tax_rate: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="currency">Currency</Label>
                      <Select value={settings.currency} onValueChange={(value) => setSettings({...settings, currency: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="INR">INR (₹)</SelectItem>
                          <SelectItem value="USD">USD ($)</SelectItem>
                          <SelectItem value="EUR">EUR (€)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="invoice_prefix">Invoice Prefix</Label>
                      <Input
                        id="invoice_prefix"
                        value={settings.invoice_prefix}
                        onChange={(e) => setSettings({...settings, invoice_prefix: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="business_name">Business Name</Label>
                      <Input
                        id="business_name"
                        value={settings.business_name || ''}
                        onChange={(e) => setSettings({...settings, business_name: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button>Save Settings</Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Invoice Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Invoice Number</Label>
                  <div className="font-medium">{selectedInvoice.invoice_number}</div>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={getStatusColor(selectedInvoice.status)}>
                    {selectedInvoice.status}
                  </Badge>
                </div>
                <div>
                  <Label>Customer</Label>
                  <div className="font-medium">{selectedInvoice.customer_name || selectedInvoice.customer_email || `User ${selectedInvoice.customer_id}`}</div>
                </div>
                <div>
                  <Label>Created Date</Label>
                  <div className="font-medium">{new Date(selectedInvoice.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Invoice Items</h4>
                {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                  <div className="space-y-2">
                    {selectedInvoice.items.map((item, index) => (
                      <div key={index} className="flex justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-600">{item.description}</div>
                          <div className="text-sm">Qty: {item.quantity}</div>
                        </div>
                        <div className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500">No items found</div>
                )}
              </div>
              
              <div className="border-t pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{selectedInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>₹{selectedInvoice.tax_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>₹{selectedInvoice.discount_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>₹{selectedInvoice.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              {selectedInvoice.notes && (
                <div>
                  <Label>Notes</Label>
                  <div className="text-sm bg-gray-50 p-2 rounded">{selectedInvoice.notes}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this invoice? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedInvoice && (
              <div className="bg-gray-50 p-3 rounded">
                <div className="font-medium">{selectedInvoice.invoice_number}</div>
                <div className="text-sm text-gray-600">₹{selectedInvoice.total_amount?.toFixed(2) || '0.00'}</div>
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => selectedInvoice && deleteInvoice(selectedInvoice.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BillingDashboardEnhanced;
