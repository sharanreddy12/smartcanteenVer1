from pydantic import BaseModel, Field

class MenuCreate(BaseModel):
    name: str
    description: str | None = None
    price: float = Field(..., gt=0)
    category: str = "Main Course"
    image_url: str | None = None
    base_prep_time: int = Field(..., gt=0)
    calories: int = Field(0, ge=0)
    is_vegetarian: bool = True
    is_spicy: bool = False
    is_available: bool = True
    present_stocks: int = Field(0, ge=0)

class MenuResponse(MenuCreate):
    id: int

    class Config:
        from_attributes = True
