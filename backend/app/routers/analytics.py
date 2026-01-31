from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
import time
from datetime import datetime

from app.database.session import get_db
from app.core.dependencies import get_current_user
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

# Cache for analytics data (simple in-memory cache)
analytics_cache = {}
CACHE_DURATION = 300  # 5 minutes

def get_cache_key(endpoint: str, params: dict = None) -> str:
    """Generate cache key for analytics endpoints"""
    param_str = str(sorted(params.items())) if params else ""
    return f"{endpoint}_{param_str}"

def get_cached_data(cache_key: str) -> Optional[dict]:
    """Get cached analytics data if available and not expired"""
    if cache_key in analytics_cache:
        data, timestamp = analytics_cache[cache_key]
        if time.time() - timestamp < CACHE_DURATION:
            return data
    return None

def set_cached_data(cache_key: str, data: dict):
    """Cache analytics data with timestamp"""
    analytics_cache[cache_key] = (data, time.time())

@router.get("/overview")
def get_overview_analytics(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get comprehensive overview analytics for SuperAdmin dashboard
    Only accessible by SUPER_ADMIN and ADMIN roles
    """
    if user.role not in ['SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Admin privileges required.")
    
    cache_key = get_cache_key("overview")
    cached_data = get_cached_data(cache_key)
    if cached_data:
        return cached_data
    
    try:
        analytics_data = AnalyticsService.get_overview_metrics(db)
        set_cached_data(cache_key, analytics_data)
        return analytics_data
    except Exception as e:
        print(f"Error in overview analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate overview analytics")

@router.get("/revenue")
def get_revenue_analytics(
    days: int = Query(default=30, ge=1, le=365, description="Number of days for analytics"),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get detailed revenue analytics
    Only accessible by SUPER_ADMIN and ADMIN roles
    """
    if user.role not in ['SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Admin privileges required.")
    
    cache_key = get_cache_key("revenue", {"days": days})
    cached_data = get_cached_data(cache_key)
    if cached_data:
        return cached_data
    
    try:
        analytics_data = AnalyticsService.get_revenue_analytics(db, days)
        set_cached_data(cache_key, analytics_data)
        return analytics_data
    except Exception as e:
        print(f"Error in revenue analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate revenue analytics")

@router.get("/menu")
def get_menu_analytics(
    days: int = Query(default=30, ge=1, le=365, description="Number of days for analytics"),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get menu performance analytics
    Only accessible by SUPER_ADMIN and ADMIN roles
    """
    if user.role not in ['SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Admin privileges required.")
    
    cache_key = get_cache_key("menu", {"days": days})
    cached_data = get_cached_data(cache_key)
    if cached_data:
        return cached_data
    
    try:
        analytics_data = AnalyticsService.get_menu_analytics(db, days)
        set_cached_data(cache_key, analytics_data)
        return analytics_data
    except Exception as e:
        print(f"Error in menu analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate menu analytics")

@router.get("/users")
def get_user_analytics(
    days: int = Query(default=30, ge=1, le=365, description="Number of days for analytics"),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get user behavior analytics
    Only accessible by SUPER_ADMIN and ADMIN roles
    """
    if user.role not in ['SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Admin privileges required.")
    
    cache_key = get_cache_key("users", {"days": days})
    cached_data = get_cached_data(cache_key)
    if cached_data:
        return cached_data
    
    try:
        analytics_data = AnalyticsService.get_user_analytics(db, days)
        set_cached_data(cache_key, analytics_data)
        return analytics_data
    except Exception as e:
        print(f"Error in user analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate user analytics")

@router.get("/orders")
def get_order_analytics(
    days: int = Query(default=30, ge=1, le=365, description="Number of days for analytics"),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get detailed order analytics
    Only accessible by SUPER_ADMIN and ADMIN roles
    """
    if user.role not in ['SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Admin privileges required.")
    
    cache_key = get_cache_key("orders", {"days": days})
    cached_data = get_cached_data(cache_key)
    if cached_data:
        return cached_data
    
    try:
        analytics_data = AnalyticsService.get_order_analytics(db, days)
        set_cached_data(cache_key, analytics_data)
        return analytics_data
    except Exception as e:
        print(f"Error in order analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate order analytics")

@router.get("/dashboard")
async def get_analytics_dashboard(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive analytics dashboard data with modern food industry metrics
    """
    try:
        # Check cache first
        cache_key = get_cache_key("dashboard")
        cached_data = get_cached_data(cache_key)
        if cached_data:
            return cached_data

        # Get comprehensive analytics
        analytics_data = AnalyticsService.get_comprehensive_analytics(db)
        
        # Cache the result
        set_cached_data(cache_key, analytics_data)
        
        return analytics_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching analytics: {str(e)}")

@router.get("/kitchen")
async def get_kitchen_analytics(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get kitchen-specific analytics for operational efficiency
    Accessible by KITCHEN, STAFF, SUPER_ADMIN, and ADMIN roles
    """
    # DEBUG: Log user info
    print(f"DEBUG: User {current_user.email} with role '{current_user.role}' accessing kitchen analytics")
    
    if current_user.role not in ['KITCHEN', 'STAFF', 'SUPER_ADMIN', 'ADMIN']:
        raise HTTPException(status_code=403, detail="Access denied. Kitchen privileges required.")
    
    try:
        # Check cache first
        cache_key = get_cache_key("kitchen")
        cached_data = get_cached_data(cache_key)
        if cached_data:
            return cached_data

        # Get kitchen analytics
        analytics_data = AnalyticsService.get_kitchen_analytics(db)
        
        # Cache the result (shorter cache for real-time operations)
        set_cached_data(cache_key, analytics_data)
        
        return analytics_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching kitchen analytics: {str(e)}")

@router.get("/debug/user")
async def debug_user_info(
    current_user = Depends(get_current_user)
):
    """
    Debug endpoint to check current user info
    """
    return {
        "user_id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "fullname": current_user.fullname,
        "is_active": current_user.is_active
    }

@router.delete("/cache")
def clear_analytics_cache(
    user=Depends(get_current_user)
):
    """
    Clear analytics cache (useful for debugging or force refresh)
    Only accessible by SUPER_ADMIN role
    """
    if user.role != 'SUPER_ADMIN':
        raise HTTPException(status_code=403, detail="Access denied. Super Admin privileges required.")
    
    global analytics_cache
    analytics_cache.clear()
    
    return {
        "message": "Analytics cache cleared successfully",
        "cleared_at": datetime.utcnow().isoformat()
    }

@router.get("/health")
def analytics_health_check():
    """
    Health check endpoint for analytics service
    """
    return {
        "status": "healthy",
        "cache_size": len(analytics_cache),
        "cache_duration": CACHE_DURATION,
        "timestamp": datetime.utcnow().isoformat()
    }
