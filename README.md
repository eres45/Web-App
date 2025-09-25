# TaskFlow - Scalable Web App with Authentication & Dashboard

🚀 **Frontend Developer Internship Assignment** - A modern, production-ready web application built with React.js and Node.js, featuring JWT authentication, task management dashboard, and guest demo mode.

## 📁 Repository Information

**GitHub Repository:** https://github.com/eres45/Web-App.git  
**Live Demo:** Available via Guest Login (no database required)  
**Assignment Type:** Frontend Developer Internship Application  
**Completion Date:** September 2025

## 🚀 Features

### Frontend (React.js + TailwindCSS)
- ✅ Responsive design with modern UI/UX
- ✅ User authentication (Login/Register) with validation
- ✅ Protected routes and auth guards
- ✅ Dashboard with user profile
- ✅ Task management with CRUD operations
- ✅ Search and filter functionality
- ✅ Logout flow
- 🎭 **Guest Login Mode** - Demo without database dependencies

### Backend (Node.js + Express + MongoDB)
- ✅ RESTful API with JWT authentication
- ✅ User registration and login endpoints
- ✅ Password hashing with bcrypt
- ✅ Profile management APIs
- ✅ Task CRUD operations
- ✅ Authentication middleware
- ✅ Input validation and error handling

### Security & Scalability
- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt
- ✅ Protected API routes
- ✅ Input validation and sanitization
- ✅ Modular code structure for easy scaling
- ✅ Environment-based configuration

## 🛠️ Tech Stack

- **Frontend:** React.js, TailwindCSS, Axios, React Router
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Authentication:** JWT, bcrypt
- **Database:** MongoDB Atlas
- **Development:** Concurrently for running both servers

## 📦 Installation & Setup

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/eres45/Web-App.git
   cd Web-App
   ```

2. **Run the setup script**
   ```bash
   # On Windows
   setup.bat
   
   # On macOS/Linux
   chmod +x setup.sh
   ./setup.sh
   ```

3. **Start MongoDB** (if running locally)
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Ubuntu/Linux
   sudo systemctl start mongod
   
   # Windows
   net start MongoDB
   ```

4. **Seed demo data** (optional)
   ```bash
   cd backend
   npm run seed
   ```
   
   **Demo Accounts:**
   - Email: `john@demo.com` | Password: `Demo123!`
   - Email: `jane@demo.com` | Password: `Demo123!`

### 🎭 Quick Demo (Guest Login)
**No database setup required!** 

1. **Start the application**
   ```bash
   git clone https://github.com/eres45/Web-App.git
   cd Web-App
   npm run install-all
   npm run dev
   ```

2. **Open** http://localhost:3000/login

3. **Click "🎭 Continue as Guest (Demo)"** - Instant access with demo tasks!

### Manual Installation

1. **Install all dependencies**
   ```bash
   npm run install-all
   ```

2. **Environment Setup**
   - Copy `backend/.env.example` to `backend/.env`
   - Update MongoDB connection string and JWT secret
   - Create `frontend/.env` with API URL

3. **Start the services**
   ```bash
   npm run dev
   ```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### User Profile
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

### Tasks
- `GET /api/tasks` - Get all user tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

## 📱 Frontend Routes

- `/` - Landing page
- `/login` - Login form
- `/register` - Registration form
- `/dashboard` - Protected dashboard (requires authentication)
- `/profile` - User profile management

## 🏗️ Project Structure

```
scalable-web-app/
├── frontend/                 # React.js application
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context for state
│   │   ├── utils/          # Utility functions
│   │   └── services/       # API service functions
├── backend/                 # Node.js/Express API
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   └── utils/             # Utility functions
└── docs/                   # Documentation & Postman collection
```

## 🚀 Scaling Considerations

### Frontend Scaling
1. **Component Library:** Extract common components into a shared library
2. **State Management:** Implement Redux/Zustand for complex state management
3. **Code Splitting:** Implement lazy loading for route-based code splitting
4. **CDN Integration:** Serve static assets via CDN
5. **Progressive Web App:** Add PWA capabilities for offline functionality

### Backend Scaling
1. **Microservices:** Split into separate services (auth, user, tasks)
2. **Database Optimization:** Implement indexing and query optimization
3. **Caching:** Add Redis for session management and API caching
4. **Load Balancing:** Implement horizontal scaling with load balancers
5. **API Gateway:** Use API gateway for request routing and rate limiting

### Infrastructure Scaling
1. **Containerization:** Docker containers for consistent deployment
2. **Orchestration:** Kubernetes for container orchestration
3. **CI/CD Pipeline:** Automated testing and deployment
4. **Monitoring:** Implement logging and monitoring solutions
5. **Security:** Add rate limiting, CORS, and security headers

## 🧪 Testing

Run tests for both frontend and backend:
```bash
# Frontend tests
cd frontend && npm test

# Backend tests
cd backend && npm test
```

## 📝 API Documentation

See `docs/postman-collection.json` for complete API documentation and testing collection.

## 🔒 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT token expiration (24 hours)
- Protected API routes with authentication middleware
- Input validation and sanitization
- CORS configuration
- Environment variable protection

---

**Assignment completed for Frontend Developer Intern position**
*Demonstrating modern web development skills with focus on scalability and security*
