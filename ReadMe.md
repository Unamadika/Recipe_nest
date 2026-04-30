# RecipeNest 🍳

A full-stack chef recipe platform built with **React + Node.js + MongoDB.



## Tech Stack

Layer  Technology 

Frontend : React 18, React Router v6, Tailwind CSS, Vite 
Backend : Node.js, Express, JWT Auth, Multer 
Database : MongoDB + Mongoose ODM 




## Quick Start

### 1. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment

Edit `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/recipenest
JWT_SECRET=your-secret-key-change-in-production
PORT=8000
CLIENT_URL=http://localhost:5173
```

> For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates demo accounts and sample recipes.

Demo accounts (password: `password123`):
Role  Email 
Admin : admin@recipenest.com 
Chef : isabella@recipenest.com 
Chef : arjun@recipenest.com 
Food Lover : alex@recipenest.com 

### 4. Run both servers

Terminal 1 — Backend:
```bash
cd server
npm run dev
# Runs on http://localhost:5000
```

Terminal 2 — Frontend:
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.


## Features

### Public
Browse and search recipes with filters (category, sort)
View full recipe details with ingredients & instructions
View chef profiles and directories

### Food Lovers (registered)
Bookmark/save recipes
Rate and review recipes

### Chefs
Full dashboard with stats (views, ratings, reviews)
Create, edit, delete recipes with image upload
Edit public profile (bio, speciality, social links)

### Admin
Platform overview stats
Manage users (view, change roles, delete)
Manage all recipes
Add/delete recipe categories



## API Endpoints

### Auth Method |Route  Access 

POST  /api/auth/register  Public 
POST  /api/auth/login  Public 
GET  /api/auth/me  Private 
PUT  /api/auth/profile  Private 

### Recipes
Method  Route  Access 

GET  /api/recipes  Public 
GET  /api/recipes/:id  Public 
GET  /api/recipes  Chef/Admin 
PUT  /api/recipes/:id  Chef/Admin 
DELETE  /api/recipes/:id  Chef/Admin 
POST  /api/recipes/:id/reviews  Private 
POST  /api/recipes/:id/bookmark  Private 
GET  /api/recipes/bookmarks  Private 
GET  /api/recipes/my  Chef 

### Chefs
Method  Route  Access 

GET  /api/chefs  Public 
GET  /api/chefs/:id  Public 

### Admin
Method  Route  Access 

GET  /api/admin/stats  Admin 
GET  /api/admin/users  Admin 
PUT /api/admin/users/:id/role  Admin 
DELETE  /api/admin/users/:id  Admin 
GET  /api/admin/recipes  Admin 
GET  /api/admin/categories Admin 
POST  /api/admin/categories  Admin 
DELETE  /api/admin/categories/:id  Admin 




