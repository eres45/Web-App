# API Documentation - Scalable Web App

## Overview

This is the complete API documentation for the Scalable Web Application built for the Frontend Developer Internship assignment. The API provides authentication, user management, and task management functionality.

**Base URL:** `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "message": "Response message",
  "data": {
    // Response data
  },
  "errors": [
    // Validation errors (if any)
  ]
}
```

## Endpoints

### Authentication Endpoints

#### 1. Register User
- **URL:** `POST /auth/register`
- **Description:** Register a new user account
- **Access:** Public
- **Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt_token_here"
  }
}
```

#### 2. Login User
- **URL:** `POST /auth/login`
- **Description:** Authenticate user and get JWT token
- **Access:** Public
- **Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  }
}
```

#### 3. Get Current User
- **URL:** `GET /auth/me`
- **Description:** Get current authenticated user details
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "bio": "User bio",
      "avatar": "avatar_url"
    }
  }
}
```

#### 4. Logout User
- **URL:** `POST /auth/logout`
- **Description:** Logout current user
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

#### 5. Refresh Token
- **URL:** `POST /auth/refresh`
- **Description:** Refresh JWT token
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "token": "new_jwt_token"
  }
}
```

### User Profile Endpoints

#### 1. Get User Profile
- **URL:** `GET /user/profile`
- **Description:** Get user profile information
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "bio": "User bio",
      "avatar": "avatar_url",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### 2. Update User Profile
- **URL:** `PUT /user/profile`
- **Description:** Update user profile information
- **Access:** Private
- **Request Body:**
```json
{
  "name": "John Doe Updated",
  "bio": "Updated bio",
  "avatar": "https://example.com/avatar.jpg"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      // Updated user object
    }
  }
}
```

#### 3. Update Password
- **URL:** `PUT /user/password`
- **Description:** Update user password
- **Access:** Private
- **Request Body:**
```json
{
  "currentPassword": "CurrentPassword123",
  "newPassword": "NewPassword123"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

#### 4. Get User Statistics
- **URL:** `GET /user/stats`
- **Description:** Get user account statistics
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 10,
      "completed": 5,
      "pending": 3,
      "inProgress": 2,
      "overdue": 1,
      "joinDate": "2024-01-01T00:00:00.000Z",
      "lastLogin": "2024-01-10T00:00:00.000Z",
      "accountAge": 10
    }
  }
}
```

#### 5. Delete Account
- **URL:** `DELETE /user/account`
- **Description:** Deactivate user account
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "message": "Account deactivated successfully"
}
```

### Task Management Endpoints

#### 1. Get All Tasks
- **URL:** `GET /tasks`
- **Description:** Get all tasks for the authenticated user
- **Access:** Private
- **Query Parameters:**
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `status` (optional): Filter by status (pending, in-progress, completed, cancelled)
  - `priority` (optional): Filter by priority (low, medium, high, urgent)
  - `category` (optional): Filter by category
  - `search` (optional): Search in title, description, category, and tags
  - `sortBy` (optional): Sort field with order (e.g., "createdAt:desc")

- **Response:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "_id": "task_id",
        "title": "Task Title",
        "description": "Task description",
        "status": "pending",
        "priority": "high",
        "category": "work",
        "dueDate": "2024-01-15T23:59:59.000Z",
        "tags": ["react", "nodejs"],
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

#### 2. Get Single Task
- **URL:** `GET /tasks/:id`
- **Description:** Get a specific task by ID
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "task": {
      "_id": "task_id",
      "title": "Task Title",
      "description": "Task description",
      // ... other task fields
    }
  }
}
```

#### 3. Create Task
- **URL:** `POST /tasks`
- **Description:** Create a new task
- **Access:** Private
- **Request Body:**
```json
{
  "title": "New Task",
  "description": "Task description",
  "status": "pending",
  "priority": "medium",
  "category": "work",
  "dueDate": "2024-01-15T23:59:59.000Z",
  "tags": ["react", "project"]
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      // Created task object
    }
  }
}
```

#### 4. Update Task
- **URL:** `PUT /tasks/:id`
- **Description:** Update an existing task
- **Access:** Private
- **Request Body:**
```json
{
  "title": "Updated Task Title",
  "status": "completed",
  "priority": "high"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "task": {
      // Updated task object
    }
  }
}
```

#### 5. Delete Task
- **URL:** `DELETE /tasks/:id`
- **Description:** Delete a task
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

#### 6. Archive Task
- **URL:** `PUT /tasks/:id/archive`
- **Description:** Archive a task
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "message": "Task archived successfully"
}
```

#### 7. Get Task Statistics
- **URL:** `GET /tasks/stats`
- **Description:** Get task statistics for the user
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 10,
      "completed": 5,
      "pending": 3,
      "inProgress": 2,
      "overdue": 1
    }
  }
}
```

#### 8. Get Tasks by Category
- **URL:** `GET /tasks/categories`
- **Description:** Get tasks grouped by category
- **Access:** Private
- **Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "_id": "work",
        "count": 5,
        "tasks": [
          // Array of tasks in this category
        ]
      }
    ]
  }
}
```

### Health Check

#### Health Check
- **URL:** `GET /health`
- **Description:** Check API health status
- **Access:** Public
- **Response:**
```json
{
  "success": true,
  "message": "Server is running healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

## Error Responses

### Validation Errors (400)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Access denied. Invalid token."
}
```

### Forbidden (403)
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Internal server error"
}
```

## Rate Limiting

The API implements rate limiting:
- **Limit:** 100 requests per 15 minutes per IP
- **Headers:** Rate limit info is included in response headers

## Security Features

1. **JWT Authentication:** Secure token-based authentication
2. **Password Hashing:** Bcrypt with 12 rounds
3. **Input Validation:** Server-side validation for all inputs
4. **CORS:** Configured for secure cross-origin requests
5. **Helmet:** Security headers implemented
6. **Rate Limiting:** Protection against abuse

## Testing

Use the provided Postman collection (`docs/postman-collection.json`) to test all endpoints. The collection includes:
- Environment variables for base URL and JWT token
- Pre-request scripts for authentication
- Test scripts for response validation
- Example requests for all endpoints

## Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/scalable-web-app
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=24h
```

---

**Note:** This API was built as part of a Frontend Developer Internship assignment demonstrating full-stack development skills with modern security practices and scalable architecture.
