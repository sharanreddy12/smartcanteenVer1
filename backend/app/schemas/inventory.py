from pydantic import BaseModel


class InventoryCreate(BaseModel):
    menu_item_id: int
    stock_quantity: int


class InventoryUpdate(BaseModel):
    stock_quantity: int


class InventoryResponse(BaseModel):
    id: int
    menu_item_id: int
    stock_quantity: int

    class Config:
        from_attributes = True
