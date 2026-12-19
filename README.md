# StockWise – Smart Inventory Management System

StockWise is a MERN stack-based inventory management application designed to help small businesses manage products, monitor stock levels, organize categories, and track inventory movements efficiently.

It provides a centralized dashboard with inventory statistics, stock movement analytics, and low-stock alerts to support better inventory tracking and decision-making.

## Features

### 1. Dashboard
- Overview of total products and stock units.
- Inventory value calculation.
- Low-stock and out-of-stock statistics.
- Seven-day stock movement chart.
- Category-wise inventory distribution.
- Recent stock transactions.

### 2. Product Management
- Add, view, update, and delete products.
- Manage product details such as name, SKU, category, price, and quantity.
- Search products and filter by category.
- Automatic stock status identification.

### 3. Category Management
- Create, edit, view, and delete categories.
- Display the number of products in each category.
- Prevent deletion of categories associated with existing products.

### 4. Stock Management
- Record stock-in and stock-out operations.
- Automatically update product quantities.
- Prevent stock-out operations when sufficient inventory is unavailable.
- Maintain transaction history with previous and updated quantities.

### 5. Inventory Alerts
- Identify low-stock products.
- Identify out-of-stock products.
- Display stock status based on minimum stock levels.

### 6. Validation and Error Handling
- Validate product and category inputs.
- Prevent duplicate SKUs and category names.
- Handle invalid IDs and missing records.
- Centralized API error handling.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Routing | React Router DOM |
| API Communication | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | CSS |
| API Testing | Postman |
| Development Assistance | CodeZero VS Code Extension |

## Project Structure

```text
StockWise/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── dashboard.png
│   ├── products.png
│   ├── categories.png
│   └── transactions.png
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/TejalDhoot/StockWise.git
cd StockWise
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 3. Start the Backend

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 4. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 5. Start the Frontend

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

## API Endpoints

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/products/low-stock` | Get low-stock products |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Stock Transactions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | Get transaction history |
| POST | `/api/transactions/stock-in` | Record stock-in |
| POST | `/api/transactions/stock-out` | Record stock-out |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/dashboard/stock-movement` | Get stock movement data |

## Stock Status Logic

StockWise determines product availability using the following conditions:

- **Out of Stock:** Quantity = 0
- **Low Stock:** Quantity is greater than 0 and less than or equal to the minimum stock level.
- **In Stock:** Quantity is greater than the minimum stock level.

## Screenshots

### Dashboard
![StockWise Dashboard](screenshot/dashboard.png)

### Categories
![StockWise Categories](screenshot/categories.png)

### Transactions
![StockWise Transactions](screenshot\transaction (1).png)
![StockWise Transactions](screenshot\transaction (2).png)

## Testing

The application was tested for:

- Product and category CRUD operations.
- Input validation and duplicate record handling.
- Stock-in and stock-out calculations.
- Insufficient stock prevention.
- Transaction history and consistency.
- Dashboard statistics and chart APIs.
- API error handling and invalid requests.
- Frontend functionality and responsive layouts.
- Browser console and server startup errors.

## Development Assistance

The CodeZero VS Code extension was used during development for selected development activities, including architecture planning and code-related assistance.

Suggestions were reviewed and independently verified before being incorporated into the application.

## Future Enhancements

- User authentication and role-based access.
- Supplier management.
- Inventory export and reporting.
- Advanced inventory analytics.

## Author

**Tejal Dhoot**

Computer Engineering Graduate

