# TaskFlow API Quick Reference

All protected endpoints require the JWT cookie created during login/register.

## Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "password123"
}
```

## Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alex@example.com",
  "password": "password123"
}
```

## Create Task

```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Build REST API",
  "description": "Implement task endpoints",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "dueDate": "2026-09-01"
}
```

## List Tasks

```http
GET /api/tasks?page=1&limit=8&search=api&status=ALL&priority=ALL&sortBy=dueDate&sortOrder=asc
```

## Update Task

```http
PUT /api/tasks/:id
Content-Type: application/json

{
  "title": "Build REST API v2",
  "priority": "MEDIUM"
}
```

## Complete Task

```http
PATCH /api/tasks/:id/status
Content-Type: application/json

{
  "status": "DONE"
}
```

## Delete

```http
DELETE /api/tasks/:id
```

## Analytics

```http
GET /api/analytics
```
