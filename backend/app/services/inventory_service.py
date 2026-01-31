from sqlalchemy.orm import Session
from app.models.inventory import Inventory, InventoryLog
from fastapi import HTTPException


def check_stock(db: Session, menu_item_id: int, quantity: int):
    inventory = db.query(Inventory).filter(
        Inventory.menu_item_id == menu_item_id
    ).first()

    if not inventory or inventory.stock_quantity < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")

    return inventory


def deduct_stock(db: Session, menu_item_id: int, quantity: int):
    inventory = check_stock(db, menu_item_id, quantity)
    inventory.stock_quantity -= quantity

    log = InventoryLog(
        menu_item_id=menu_item_id,
        quantity_used=quantity
    )

    db.add(log)
    db.commit()

def create_inventory(db: Session, menu_item_id: int, stock_quantity: int):
    existing = db.query(Inventory).filter(
        Inventory.menu_item_id == menu_item_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Inventory already exists for this item"
        )

    inventory = Inventory(
        menu_item_id=menu_item_id,
        stock_quantity=stock_quantity
    )

    db.add(inventory)
    db.commit()
    db.refresh(inventory)
    return inventory


def update_inventory_stock(db: Session, menu_item_id: int, stock_quantity: int):
    inventory = db.query(Inventory).filter(
        Inventory.menu_item_id == menu_item_id
    ).first()

    if not inventory:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    inventory.stock_quantity = stock_quantity
    db.commit()
    db.refresh(inventory)
    return inventory


def get_all_inventory(db: Session):
    return db.query(Inventory).all()
