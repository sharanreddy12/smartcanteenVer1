# Smart Canteen Management System

A state-of-the-art canteen management solution powered by Artificial Intelligence to optimize operations, reduce wait times, and provide real-time insights.

## 🚀 Key Features

### 🧠 AI-Powered Insights
- **Demand Forecasting**: Uses XGBoost and Scikit-learn to predict meal demand for various time horizons (next hours, tomorrow, next 7 days).
- **Queue Optimization**: Real-time wait time estimation to help students and staff plan their visits.
- **Inventory Recommendations**: Automated stock level suggestions based on predicted demand.

### 🍱 User Experience
- **Dynamic Menu**: Time-constrained menu filtering ensuring users only see what's available now.
- **Real-time Orders**: Instant status updates on order progress (Pending, Preparing, Ready, Completed).
- **User Profile**: Track order history and account details.

### 👨‍💼 Administrative Tools
- **Management Dashboards**: Comprehensive tools for user and menu management.
- **Automated Billing**: Integrated invoicing system for seamless financial tracking.
- **Advanced Analytics**: Detailed historical reports on revenue, trends, and item performance.

### 🍳 Kitchen Display System (KDS)
- **Status Workflow**: Drag-and-drop or click-to-update order statuses for kitchen efficiency.
- **Kitchen Analytics**: At-a-glance metrics for queue length and preparation times.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React.js with Vite
- **UI Components**: Shadcn/UI & Radix UI
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Charts**: Recharts

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT (JSON Web Tokens) with OAuth2
- **Real-time**: WebSockets for live status updates

### AI / Machine Learning
- **Models**: XGBoost, Scikit-learn
- **Data Processing**: Pandas, NumPy

---

## 🏃‍♂️ Getting Started

### Prerequisites
- Python 3.9+
- Node.js (Latest LTS recommended)
- npm or yarn

### Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   python -m uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📄 License

This project is proprietary and confidential. Unauthorized copying of this file, via any medium, is strictly prohibited.
