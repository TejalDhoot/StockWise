# StockWise – Smart Inventory Management System

StockWise is a MERN-stack inventory management application designed to help small businesses manage products, monitor stock levels, organize categories, and track stock movements through a centralized dashboard.

The application provides real-time inventory information, low-stock alerts, stock-in and stock-out operations, and transaction history to make inventory management easier and more efficient.

---

## 1. Features and Functionality

### Dashboard
- View total number of products.
- Monitor total stock units.
- Track total inventory value.
- View low-stock and out-of-stock counts.
- Visualize stock movement over the last seven days.
- View category-wise product distribution.
- Access recent stock transactions.

### Product Management
- Add, view, update, and delete products.
- Assign products to categories.
- Maintain product details such as name, SKU, description, price, quantity, and minimum stock level.
- Search products by name or SKU.
- Filter products by category.
- Automatically identify stock status.

### Category Management
- Create, edit, view, and delete categories.
- Display the number of products in each category.
- Prevent deletion of categories that are assigned to products.

### Stock Management
- Record stock-in operations when new inventory arrives.
- Record stock-out operations when inventory is issued or sold.
- Maintain previous and updated stock quantities.
- Prevent stock-out operations when sufficient inventory is unavailable.
- Store stock movement details in transaction history.

### Inventory Alerts
- Identify products with low stock.
- Identify products that are out of stock.
- Compare current quantities against minimum stock levels.

### Validation and Error Handling
- Validate required fields and numeric inputs.
- Prevent duplicate product SKUs and category names.
- Handle invalid IDs and missing records.
- Use centralized API error handling.
- Maintain stock updates and transaction records using MongoDB transactions.

---

## 2. Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML5, CSS3 |
| UI and Charts | Recharts, Lucide React |
| Routing | React Router DOM |
| API Integration | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API Testing | Postman |
| Version Control | Git, GitHub |
| AI-Assisted Development | CodeZero (Code0) |

---

## 3. Application Architecture

StockWise follows a client-server architecture.

```text
                 STOCKWISE
                     |
          +----------+----------+
          |                     |
     React Frontend         Express Backend
          |                     |
     React Router          API Routes
          |                     |
     Page Components       Controllers
          |                     |
     Axios API Service     Mongoose Models
          |                     |
          +------ REST API -----+
                                |
                         MongoDB Atlas
                                |
                 Products, Categories,
                   Stock Transactions
```

### Backend Folder Structure

```text
server/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── categoryController.js
│   │   ├── dashboardController.js
│   │   ├── productController.js
│   │   └── stockController.js
│   ├── middlewares/
│   │   ├── errorHandler.js
│   │   └── notFoundHandler.js
│   ├── models/
│   │   ├── Category.js
│   │   ├── Product.js
│   │   └── StockTransaction.js
│   ├── routes/
│   │   ├── categoryRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── productRoutes.js
│   │   └── stockRoutes.js
│   └── app.js
├── .env.example
├── package.json
└── server.js
```

### Frontend Folder Structure

```text
client/
├── src/
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Products.jsx
│   │   ├── Categories.jsx
│   │   └── Transactions.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
└── package.json
```

---

## 4. Database Design

StockWise uses MongoDB with three main collections:

**Product**
- Product name
- Unique SKU
- Description
- Category reference
- Price
- Available quantity
- Minimum stock level

**Category**
- Category name
- Description

**StockTransaction**
- Product reference
- Transaction type (IN/OUT)
- Transaction quantity
- Previous quantity
- Updated quantity
- Note
- Timestamp

### Stock Status Logic

| Condition | Stock Status |
|---|---|
| Quantity = 0 | Out of Stock |
| Quantity > 0 and Quantity <= Minimum Stock Level | Low Stock |
| Quantity > Minimum Stock Level | In Stock |

---

## 5. API Endpoints

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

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

---

## 6. Setup and Installation

### Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/TejalDhoot/StockWise.git
cd StockWise
```

### Step 2: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure the environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the MongoDB connection string with your own database connection URI.

### Step 3: Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory using `.env.example` as a reference.

Add:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 7. Running the Application

Both frontend and backend must be running.

### Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### Start the Frontend

From the `client` directory:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

Open the frontend URL in your browser to access StockWise.

---

## 8. Screenshots and Demonstration

### Dashboard

![StockWise Dashboard](screenshot/dashboard.png)

### Category Management

![StockWise Categories](screenshot/categories.png)

### Stock Transactions

![StockWise Transactions](screenshot/transaction%20(1).png)

The screenshots above show the dashboard, category management, and stock transaction functionality.

---

## 9. Testing and Validation

The application was manually tested using Postman and the frontend interface.

Testing covered:

- Product creation, retrieval, updating, and deletion.
- Category creation, updating, and deletion.
- Required-field and invalid-input validation.
- Duplicate SKU and category-name handling.
- Invalid and non-existent IDs.
- Stock-in and stock-out operations.
- Insufficient-stock rejection.
- Stock quantity consistency after transactions.
- Dashboard statistics and stock movement APIs.
- Frontend search and filtering.
- Responsive layouts across desktop, tablet, and mobile screen sizes.

---

## 10. AI Development Experience – CodeZero (Code0)

CodeZero, an AI-powered development assistant integrated into Visual Studio Code, was used during the development of StockWise to support code analysis, architecture planning, and quality improvement.

The tool was used as a development assistant rather than as a replacement for understanding, implementing, and testing the application. Its suggestions were reviewed independently before deciding whether to adopt them.

### Specific Development Tasks Using CodeZero

**1. Backend Architecture Planning**
- Used CodeZero to review and suggest a modular backend folder structure.
- Evaluated the responsibilities of routes, controllers, models, and middleware.
- Independently reviewed the proposed structure and identified a missing dashboard route file.

**2. Product Management API Review**
- Asked CodeZero to review product model and controller validation.
- Examined duplicate SKU handling, invalid category references, and error handling.
- Reviewed suggestions for request-body validation, consistent input validation, and automated testing.
- No files were modified during this review.

**3. Stock Transaction and Concurrency Review**
- Used CodeZero to analyze stock-in and stock-out operations.
- Reviewed negative inventory prevention, MongoDB transaction consistency, and concurrent stock operations.
- Identified improvements related to authentication, safe-integer validation, idempotency, and transaction handling.
- No files were modified during this review.

**4. Frontend Quality and Usability Review**
- Asked CodeZero to review API integration, React state management, and form validation.
- Evaluated loading states, error handling, search and filtering functionality.
- Identified accessibility and responsive-design improvements.
- No files were modified during this review.

### Key Learning

Using CodeZero helped me explore a structured approach to reviewing software, identify potential edge cases, understand security and maintainability concerns, and evaluate code quality.

I independently verified the suggestions against the existing implementation and manual test results before deciding on improvements.

---

## 11. Future Enhancements

- User authentication and role-based access control.
- Supplier management.
- CSV and Excel report export.
- Advanced inventory analytics.
- Automated stock notifications.
- Deployment to a cloud hosting platform.

---

## 12. Author

**Tejal Dhoot**

Computer Engineering Graduate

GitHub: [TejalDhoot](https://github.com/TejalDhoot)

**Project Repository:** [StockWise – Smart Inventory Management System](https://github.com/TejalDhoot/StockWise)

---

*StockWise – Simplifying Inventory Management.*
