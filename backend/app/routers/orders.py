from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import time

from app.database.session import get_db
from app.schemas.order import OrderCreate, OrderResponse
from app.core.dependencies import get_current_user
from app.orchestrator.order_orchestrator import place_order
from app.services.order_service import (
    get_user_orders_with_items, 
    get_order_with_items,
    update_order_status,
    get_order_time_summary,
    update_orders_queue,
    delete_order
)

router = APIRouter(prefix="/api/orders", tags=["Orders"])

# Simple rate limiting for status updates
last_update_times = {}
RATE_LIMIT_SECONDS = 2  # Allow max 1 update per 2 seconds per order

def check_rate_limit(order_id: int):
    """Simple rate limiting to prevent rapid consecutive updates"""
    current_time = time.time()
    last_time = last_update_times.get(order_id, 0)
    
    if current_time - last_time < RATE_LIMIT_SECONDS:
        raise HTTPException(
            status_code=429, 
            detail=f"Rate limit exceeded. Please wait {RATE_LIMIT_SECONDS - (current_time - last_time):.1f} seconds before updating this order again."
        )
    
    last_update_times[order_id] = current_time


@router.post("/", response_model=OrderResponse)
def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    USER places an order with current timestamp.
    """
    order = place_order(
        db,
        user.id,
        data.items,
        data.available_time
    )
    
    # Return order with menu item details and dynamic time
    return get_order_with_items(db, order.id, user.id)


@router.get("/", response_model=List[OrderResponse])
def get_user_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    USER fetches all their orders with dynamic wait times.
    """
    return get_user_orders_with_items(db, user.id)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    USER fetches their own order with dynamic time calculations.
    """
    return get_order_with_items(db, order_id, user.id)


@router.put("/{order_id}/status")
def update_order_status_endpoint(
    order_id: int,
    status: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Update order status with timestamp tracking and concurrent update protection.
    This endpoint handles staff updates to order status safely with rate limiting.
    """
    try:
        # Apply rate limiting
        check_rate_limit(order_id)
        
        print(f"Updating order {order_id} to status '{status}'")
        order = update_order_status(db, order_id, status)
        
        if order:
            print(f"Order {order_id} update successful - Status: {order.status}, Started: {order.started_preparation_at}, Ready: {order.ready_at}, Completed: {order.completed_at}")
            
            return {
                "message": f"Order {order_id} status updated to {status}", 
                "order_id": order_id,
                "new_status": order.status,
                "predicted_wait_time": order.predicted_wait_time,
                "queue_position": order.queue_position,
                "updated_at": time.time(),
                "debug": {
                    "started_preparation_at": order.started_preparation_at.isoformat() if order.started_preparation_at else None,
                    "ready_at": order.ready_at.isoformat() if order.ready_at else None,
                    "completed_at": order.completed_at.isoformat() if order.completed_at else None
                }
            }
        else:
            raise HTTPException(status_code=404, detail="Order not found")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating order {order_id} status: {e}")
        raise HTTPException(status_code=500, detail="Failed to update order status. Please try again.")


@router.get("/{order_id}/time-summary")
def get_order_time_summary_endpoint(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Get comprehensive time summary for an order.
    """
    summary = get_order_time_summary(db, order_id)
    if summary:
        return summary
    else:
        return {"error": "Order not found"}, 404


@router.post("/update-queue")
def update_queue_endpoint(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Update queue positions and recalculate wait times for all pending orders.
    This should be called periodically in production.
    """
    try:
        updated_count = update_orders_queue(db)
        return {"message": f"Updated {updated_count} orders in queue", "updated_count": updated_count}
    except Exception as e:
        print(f"Error updating queue: {e}")
        raise HTTPException(status_code=500, detail="Failed to update queue")


@router.post("/bulk-status-update")
def bulk_status_update_endpoint(
    updates: List[Dict[str, Any]],
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Bulk update multiple order statuses at once.
    This is optimized for staff dashboard operations.
    """
    try:
        results = []
        errors = []
        
        # Process updates in order to maintain consistency
        for update in sorted(updates, key=lambda x: x.get('order_id', 0)):
            order_id = update.get('order_id')
            new_status = update.get('status')
            
            if not order_id or not new_status:
                errors.append(f"Invalid update data: {update}")
                continue
            
            try:
                # Apply rate limiting for bulk updates (more lenient)
                check_rate_limit(order_id)
                
                order = update_order_status(db, order_id, new_status)
                if order:
                    results.append({
                        "order_id": order_id,
                        "old_status": order.status,
                        "new_status": new_status,
                        "predicted_wait_time": order.predicted_wait_time,
                        "queue_position": order.queue_position,
                        "success": True
                    })
                else:
                    errors.append(f"Order {order_id} not found")
                    
            except Exception as e:
                errors.append(f"Order {order_id}: {str(e)}")
        
        return {
            "message": f"Processed {len(updates)} updates",
            "successful_updates": len(results),
            "errors": len(errors),
            "results": results,
            "errors": errors
        }
        
    except Exception as e:
        print(f"Error in bulk status update: {e}")
        raise HTTPException(status_code=500, detail="Failed to process bulk updates")


@router.post("/force-queue-refresh")
def force_queue_refresh_endpoint(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Force refresh all queue positions and recalculate all wait times.
    Use this when queue positions appear incorrect.
    """
    try:
        # Get all orders and recalculate everything
        from app.models.order import Order
        
        all_orders = db.query(Order).all()
        updated_count = 0
        
        for order in all_orders:
            old_wait_time = order.predicted_wait_time
            new_wait_time = update_orders_queue(db)
            
            if old_wait_time != new_wait_time:
                updated_count += 1
        
        return {
            "message": f"Force refreshed queue positions",
            "total_orders": len(all_orders),
            "updated_orders": updated_count
        }
        
    except Exception as e:
        print(f"Error in force queue refresh: {e}")
        raise HTTPException(status_code=500, detail="Failed to refresh queue")


@router.delete("/{order_id}")
def delete_order_endpoint(
    order_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    """
    Delete an order. Only completed orders can be deleted by users.
    Staff can delete any order.
    """
    try:
        # Check if order exists and belongs to user (or user is staff)
        from app.models.order import Order
        
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Users can only delete their own completed orders
        # Staff can delete any order
        if user.role not in ['ADMIN', 'SUPER_ADMIN', 'STAFF']:
            if order.user_id != user.id:
                raise HTTPException(status_code=403, detail="You can only delete your own orders")
            if order.status != 'completed':
                raise HTTPException(status_code=400, detail="Only completed orders can be deleted")
        
        # Delete the order (this will cascade delete order items)
        success = delete_order(db, order_id)
        
        if success:
            return {
                "message": f"Order {order_id} deleted successfully",
                "order_id": order_id,
                "deleted_by": user.email,
                "deleted_at": time.time()
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to delete order")
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting order {order_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete order")
