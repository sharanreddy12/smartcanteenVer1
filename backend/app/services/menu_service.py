import logging

from sqlalchemy.orm import Session
from app.models.menu import MenuItem

logger = logging.getLogger(__name__)


def get_menu(db: Session):
    return db.query(MenuItem).filter(MenuItem.is_available == True).all()


def create_menu_item(db: Session, data, admin_id: int):
    try:
        payload = data.dict()
        logger.info(f"Creating menu item with payload: {payload}")
        item = MenuItem(**payload)
        db.add(item)
        db.commit()
        db.refresh(item)
        logger.info(f"Created menu item: {item.id} - {item.name}")
        return item
    except Exception as exc:
        logger.exception("create_menu_item failed", exc_info=exc)
        raise exc


def update_menu_item(db: Session, item_id: int, data):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        return None

    for key, value in data.dict(exclude_unset=True).items():
        setattr(item, key, value)

    db.commit()
    db.refresh(item)   # IMPORTANT
    return item        # IMPORTANT

def delete_menu_item(db: Session, item_id: int):
    item = db.query(MenuItem).get(item_id)
    if not item:
        return False

    item.is_available = False
    db.commit()
    return True
