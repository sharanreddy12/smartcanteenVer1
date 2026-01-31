import joblib
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor

MODEL_PATH = Path(__file__).parent / "wait_time_model.pkl"


def train_model(csv_path: str):
    """
    CSV must contain:
    queue_position, total_items, total_quantity,
    hour_of_day, day_of_week, actual_wait_time
    """

    df = pd.read_csv(csv_path)

    X = df[
        [
            "queue_position",
            "total_items",
            "total_quantity",
            "hour_of_day",
            "day_of_week",
        ]
    ]

    y = df["actual_wait_time"]

    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42,
    )

    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)
    print("✅ Wait time model trained and saved.")


if __name__ == "__main__":
    train_model("training_data.csv")
