# CoLiving Space Management Platform

A web-based platform designed to simplify property management and room booking for property owners and tenants.

## Project Overview

The CoLiving Space Management Platform provides a common platform where property owners can manage their property listings and tenants can explore available living spaces and submit booking requests.

The application offers separate dashboards for owners and tenants with role-based access.

## Features

### Property Owner
- Owner registration and login.
- Owner dashboard.
- Add and manage property listings.
- View property details.
- Manage tenant booking enquiries.
- Accept or reject booking requests.
- Manage profile information.

### Tenant
- Tenant registration and login.
- Explore available properties.
- Search and filter properties.
- View property details and images.
- Save favourite properties.
- Submit booking requests.
- View booking status.
- Manage profile information.

## Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

**Tools**
- Visual Studio Code
- Git
- GitHub
- MongoDB Atlas

## Project Structure

```text
CoLiving-Space-Platform/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│
├── .gitignore
├── package.json
└── package-lock.json
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/BhavanaJagdale2810/CoLiving-Space-Platform.git
```

### 2. Open the Project

```bash
cd CoLiving-Space-Platform
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Configure your backend environment variables in a `.env` file, including your MongoDB connection string and JWT secret.

Start the backend:

```bash
node server.js
```

Backend runs at:

`http://localhost:5000`

### 4. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

## Application Modules

1. User Authentication
2. Property Management
3. Property Listing and Search
4. Booking Management
5. Saved Properties
6. Owner Dashboard
7. Tenant Dashboard
8. User Profile Management

## Future Enhancements

- Online payment integration.
- Property reviews and ratings.
- Advanced property filters.
- Real-time notifications.
- Map-based property search.

## Author

**Bhavana Jagdale**

GitHub: [BhavanaJagdale2810](https://github.com/BhavanaJagdale2810)

## Repository

[CoLiving Space Management Platform](https://github.com/BhavanaJagdale2810/CoLiving-Space-Platform)

---

*Developed as a web development project using React.js, Node.js, Express.js and MongoDB.*
