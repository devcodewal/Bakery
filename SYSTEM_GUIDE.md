# Bakery Website System - Implementation Guide

This document provides a complete overview of the system architecture, database design, and implementation details for the Bakery Website.

## 1. Technology Stack
- **Backend:** Laravel 11
- **Admin Panel:** Filament PHP
- **Frontend (Customer):** Inertia.js + React
- **Database:** MySQL
- **Styling:** Tailwind CSS

## 2. Database Structure (ERD)
The system uses the following tables:

1.  **users**: Stores customer and admin data.
2.  **categories**: Product categories (e.g., Bread, Cake).
3.  **products**: Bakery items with price, stock, and image.
4.  **carts**: Temporary shopping cart for users.
5.  **cart_items**: Items within a cart.
6.  **orders**: Finalized transactions.
7.  **order_items**: Items within an order (snapshot of price).
8.  **stock_histories**: Log of all stock movements (in/out).

### Relationships
- `User` 1 -- * `Order`
- `User` 1 -- 1 `Cart`
- `Category` 1 -- * `Product`
- `Product` 1 -- * `CartItem`
- `Product` 1 -- * `OrderItem`
- `Order` 1 -- * `OrderItem`

## 3. Key Features & Implementation

### A. Public Product Catalog
- **Controller:** `App\Http\Controllers\ProductController`
- **Features:** List products, filter by category, search by name.
- **Access:** Public (No login required).

### B. Cart & Checkout (Login Required)
- **Controllers:** `CartController`, `CheckoutController`
- **Logic:**
    1.  User clicks "Add to Cart".
    2.  If not logged in -> Redirect to Login -> Redirect back to Product.
    3.  If logged in -> Add item to `cart_items`.
    4.  Checkout -> Creates `Order` -> Moves items from Cart to Order -> Deducts Stock -> Records History.

### C. Admin Dashboard
- **Tool:** Filament PHP
- **Features:**
    - Manage Products & Categories.
    - View Orders & Update Status.
    - Monitor Stock History.

## 4. Project Structure
The core files generated for this project are:

### Migrations (`database/migrations/`)
- `2024_01_01_000003_create_categories_table.php`
- `2024_01_01_000004_create_products_table.php`
- `2024_01_01_000005_create_carts_table.php`
- `2024_01_01_000006_create_cart_items_table.php`
- `2024_01_01_000007_create_orders_table.php`
- `2024_01_01_000008_create_order_items_table.php`
- `2024_01_01_000009_create_stock_histories_table.php`

### Models (`app/Models/`)
- `Category.php`, `Product.php`, `Cart.php`, `CartItem.php`, `Order.php`, `OrderItem.php`, `StockHistory.php`

### Controllers (`app/Http/Controllers/`)
- `ProductController.php`: Public catalog logic.
- `CartController.php`: Cart management (Auth required).
- `CheckoutController.php`: Transaction processing (Auth required).
- `OrderController.php`: Order history (Auth required).

## 5. Next Steps
1.  **Run Migrations:** `php artisan migrate`
2.  **Install Filament:** `composer require filament/filament` then `php artisan filament:install`
3.  **Setup Frontend:** Install Inertia + React (if not already set up).
## 6. Admin Dashboard (Filament)
The Admin Panel is located at `/admin`.
-   **Resources**:
    -   `CategoryResource`: Manage product categories.
    -   `ProductResource`: Manage products, prices, and images. Includes a `StockHistory` relation manager to view stock movements.
    -   `OrderResource`: View and update order statuses (Pending -> Processing -> Completed).
    -   `UserResource`: Manage customers and admins.

## 7. Public Website (Inertia + React)
The frontend is built with React components in `resources/js/Pages`.
-   **Layout**: `resources/js/Layouts/Layout.jsx` (Navbar & Footer).
-   **Public Pages**:
    -   `Home.jsx`: Landing page.
    -   `Public/Products/Index.jsx`: Product catalog.
    -   `Public/Products/Show.jsx`: Product details & Add to Cart.
-   **Customer Pages** (Auth Required):
    -   `Customer/Cart/Index.jsx`: Shopping cart & Checkout.
    -   `Customer/Orders/Index.jsx`: Order history.
    -   `Customer/Orders/Show.jsx`: Order details.

## 8. Installation & Setup
1.  **Backend**:
    ```bash
    composer install
    php artisan migrate
    php artisan filament:install
    php artisan storage:link
    ```
2.  **Frontend**:
    ```bash
    npm install
    npm run dev
    ```
3.  **User Creation**:
    -   Create an Admin user via `php artisan make:filament-user`.
    -   Register as a Customer via the public website `/register`.

