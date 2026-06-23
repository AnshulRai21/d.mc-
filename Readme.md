# Gamingstore

A minimal full-stack e-commerce platform for gaming, featuring a game catalog, shopping cart, orders, and user wallets.

## Features

- **Store & Catalog**: Browse and search games with filters.
- **Shopping Cart & Orders**: Add games to the cart and checkout securely.
- **User Authentication**: Register and log in users securely.
- **Wallet System**: User wallets with balance tracking and transaction history.
- **Product Management**: Manage inventory, SKUs, sales, and pricing for games.

## Tech Stack

### Frontend
- **React 18** for building the user interfaces
- **React Router DOM** for client-side routing
- **Tailwind CSS** for modern and robust styling
- **Lucide React** for beautiful iconography
- **Vite** for fast, optimized builds

### Backend
- **Node.js & Express.js** for handling the API infrastructure
- **MongoDB & Mongoose** for the database schema and queries
- **JSON Web Tokens (JWT)** for stateless authentication
- **bcrypt** for strong password hashing

## Environment Variables

Make sure your environment variables are configured. For reference, check out `.env.example`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

## Running the Application

### Installation
1. Install the required dependencies:
   ```bash
   npm install
   ```

### Development
Start the full-stack development server running both the Node backend and Vite React frontend middleware on port 3000:
```bash
npm run dev
```

### Production Build
1. Build the Vite application strictly for production usage:
   ```bash
   npm run build
   ```
2. Start the compiled production server:
   ```bash
   npm run start
   ```
