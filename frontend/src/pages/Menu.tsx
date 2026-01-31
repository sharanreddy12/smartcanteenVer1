import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useOrders } from '@/contexts/OrderContext';
import { MenuItem } from '@/contexts/OrderContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  UtensilsCrossed,
  ShoppingCart,
  Search,
  Clock,
  Flame,
  Plus,
  Minus,
  LogOut,
  User,
  Timer,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ProfileButton } from '@/components/ui/Profile';
import { AIRecommendations } from '@/components/ai/AIRecommendations';
import { AIRecommendationProvider } from '@/contexts/AIRecommendationContext';
import OrderBilling from '@/components/billing/OrderBilling';

export default function Menu() {
  const { user, logout } = useAuth();
  const { cart, addToCart, removeFromCart, updateQuantity, getCartTotal, placeOrder, clearCart, fetchOrders } = useOrders();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeConstraint, setTimeConstraint] = useState<number | null>(null);
  const [showCart, setShowCart] = useState(false);
  
  // Billing state
  const [showBilling, setShowBilling] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/menu/');
        if (!response.ok) throw new Error('Failed to fetch menu');
        const data = await response.json();
        const items: MenuItem[] = data.map((item: any) => ({
          id: item.id.toString(),
          name: item.name,
          description: item.description || '',
          price: item.price,
          prepTime: item.base_prep_time || 10,
          calories: item.calories || 0,
          category: item.category || 'Main Course',
          image: item.image_url || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
          available: item.is_available ?? true,
        }));
        setMenuItems(items);
        const cats = ['All', ...new Set(items.map(i => i.category).filter(Boolean))];
        setCategories(cats);
      } catch (err) {
        setError('Unable to load menu. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMenu();

    const handleMenuUpdate = () => fetchMenu();
    window.addEventListener('menu-updated', handleMenuUpdate);
    return () => window.removeEventListener('menu-updated', handleMenuUpdate);
  }, []);

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTime = timeConstraint === null || item.prepTime <= timeConstraint;
    return matchesCategory && matchesSearch && matchesTime && item.available;
  });

  const cartTotal = getCartTotal();
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const getCartItemQuantity = (itemId: string) => {
    const item = cart.find(i => i.menuItem.id === itemId);
    return item?.quantity || 0;
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      toast.error('Please login to place an order');
      return;
    }

    try {
      const orderData = {
        items: cart.map(item => ({
          menu_item_id: parseInt(item.menuItem.id),
          quantity: item.quantity
        })),
        available_time: null
      };

      console.log('Placing order with data:', orderData);
      console.log('User token:', localStorage.getItem('canteen_token') ? 'Present' : 'Missing');

      const response = await fetch('http://localhost:8000/api/orders/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('canteen_token')}`
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Order API Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        
        // Don't throw error immediately, try to understand the issue
        if (response.status === 401) {
          toast.error('Authentication failed. Please login again.');
          return;
        } else if (response.status === 422) {
          toast.error('Invalid order data. Please check your cart.');
          return;
        } else {
          toast.error(`Order failed: ${errorData.detail || 'Server error'}`);
          return;
        }
      }

      const order = await response.json();
      console.log('Order placed successfully:', order);
      
      // Store the order and show billing dialog
      setPlacedOrder(order);
      setShowBilling(true);
      
      // Don't clear cart yet - wait for payment completion
      // Don't navigate yet - wait for payment completion
      
      toast.success(`Order placed! Please complete payment for Order #${order.id}`);
    } catch (error) {
      console.error('Order error:', error);
      
      // Only show network errors, don't fallback to local placement
      if (error instanceof TypeError && error.message.includes('fetch')) {
        toast.error('Network error. Please check your connection.');
      } else {
        toast.error(`Failed to place order: ${error.message}`);
      }
    }
  };

  const handlePaymentComplete = (paymentMethod: string) => {
    // Clear cart after successful payment
    clearCart();
    setShowCart(false);
    setShowBilling(false);
    
    // Refresh orders to show the new order
    fetchOrders();
    
    // Navigate to orders page
    navigate('/orders');
    
    toast.success(`Payment completed via ${paymentMethod}!`);
  };

  const handleBillingClose = () => {
    setShowBilling(false);
    // If billing is closed without payment, we might want to handle this
    // For now, we'll keep the order in the system
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AIRecommendationProvider>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b shadow-soft">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 gradient-primary rounded-xl">
                  <UtensilsCrossed className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-bold text-lg text-foreground">Smart Canteen</h1>
                <p className="text-xs text-muted-foreground">Hi, {user?.fullname}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="relative"
                onClick={() => setShowCart(!showCart)}
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full gradient-secondary text-xs text-primary-foreground flex items-center justify-center font-bold">
                    {cartItemCount}
                  </span>
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate('/orders')}
              >
                <Package className="h-5 w-5" />
              </Button>

              <ProfileButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col gap-4">
          {/* AI Recommendations Section */}
          <AIRecommendations 
            onAddToCart={(item) => {
              const menuItem = menuItems.find(mi => mi.id === item.menu_item_id.toString());
              if (menuItem) {
                addToCart(menuItem);
              }
            }}
            maxItems={6}
          />
          
          {/* Main Content - Full Width */}
          <div className="w-full">
            {/* Search and Filter */}
            <div className="space-y-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Search menu..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>
                <div className="flex items-center gap-2 bg-card border rounded-lg px-3">
                  <Timer className="h-5 w-5 text-primary" />
                  <Input
                    type="number"
                    placeholder="Time limit (min)"
                    value={timeConstraint || ''}
                    onChange={(e) => setTimeConstraint(e.target.value ? parseInt(e.target.value) : null)}
                    className="w-32 border-0 focus-visible:ring-0"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "whitespace-nowrap transition-all",
                      selectedCategory === category && "gradient-primary text-primary-foreground"
                    )}
                  >
                    {category}
                  </Button>
                ))}
              </div>

              {timeConstraint && (
                <div className="flex items-center gap-2 p-3 bg-accent rounded-lg">
                  <Clock className="h-4 w-4 text-accent-foreground" />
                  <span className="text-sm text-accent-foreground">
                    Showing items ready in {timeConstraint} minutes or less
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTimeConstraint(null)}
                    className="ml-auto text-xs"
                  >
                    Clear
                  </Button>
                </div>
              )}
            </div>

            {/* Menu Grid */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="mt-4 text-muted-foreground">Loading menu...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <UtensilsCrossed className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No items available. Please check back later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filteredItems.map((item, index) => {
                const quantity = getCartItemQuantity(item.id);

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card rounded-2xl overflow-hidden border shadow-soft hover:shadow-card transition-all duration-300 group"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 flex gap-2">
                        <Badge
                          variant="secondary"
                          className="bg-muted/90 text-foreground border border-border/60 shadow-sm transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground"
                        >
                          <Clock className="h-3 w-3 mr-1" />
                          {item.prepTime} min
                        </Badge>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-foreground">{item.name}</h3>
                        <span className="font-bold text-primary">₹{item.price.toFixed(2)}</span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Flame className="h-4 w-4 text-secondary" />
                          {item.calories} cal
                        </div>

                        {quantity === 0 ? (
                          <Button
                            size="sm"
                            onClick={() => addToCart(item)}
                            className="gradient-primary text-primary-foreground"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                          </Button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(item.id, quantity - 1)}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-semibold w-6 text-center">{quantity}</span>
                            <Button
                              size="icon"
                              className="h-8 w-8 gradient-primary text-primary-foreground"
                              onClick={() => addToCart(item)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            )}
            </div>
          </div>

          {/* Cart Sidebar - Right Drawer */}
          <motion.div
            initial={false}
            animate={{
              x: showCart ? 0 : 400,
              opacity: showCart ? 1 : 0
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
              "fixed right-0 top-0 h-full w-full md:w-96 bg-card shadow-2xl z-50 overflow-hidden",
              !showCart && "pointer-events-none"
            )}
          >
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg text-foreground">Your Order</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCart(false)}
                >
                  ✕
                </Button>
              </div>
            </div>

            <div className="flex flex-col h-[calc(100vh-64px)]">
              {/* Scrollable Items Area */}
              <div className="flex-1 overflow-y-auto p-4">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-3 pb-2">
                    {cart.map((item) => (
                      <div key={item.menuItem.id} className="flex items-center gap-3 p-2 bg-muted/50 rounded-lg">
                        <img
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-foreground truncate">{item.menuItem.name}</h4>
                          <p className="text-sm text-primary font-semibold">
                            ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => addToCart(item.menuItem)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sticky Footer - Always Visible */}
              <div className="flex-shrink-0 border-t bg-card/95 backdrop-blur-sm p-4">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">₹{cartTotal.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Est. time</span>
                    <span className="font-medium">{cartTotal.time} min</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Calories</span>
                    <span className="font-medium">{cartTotal.calories} cal</span>
                  </div>
                </div>

                <Button
                  className="w-full h-12 gradient-primary text-primary-foreground font-semibold shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handlePlaceOrder}
                  disabled={cart.length === 0}
                >
                  {cart.length === 0 ? 'Cart is Empty' : `Place Order - ₹${cartTotal.price.toFixed(2)}`}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Order Billing Dialog */}
      {showBilling && placedOrder && (
        <OrderBilling
          order={placedOrder}
          cartItems={cart}
          totalAmount={cartTotal.price}
          onPaymentComplete={handlePaymentComplete}
          onClose={handleBillingClose}
        />
      )}
    </AIRecommendationProvider>
  );
}
