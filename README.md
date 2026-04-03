# 🚀 Smart Support Ticket System (Backend)

A backend system for managing customer support tickets with role-based access control, built using Node.js, Express, MongoDB, and JWT authentication.

## 📌 Features

* 🔐 User Authentication (JWT + Cookies)
* 👤 Role-Based Access Control (User & Admin)
* 🎫 Create Support Tickets
* 🔍 Filter Tickets (status, priority, assigned admin)
* 📄 Get Single Ticket with Ownership Check
* 🛠️ Admin Controls:

  * Update ticket status & priority
  * Assign tickets to admins
* ⚡ Middleware-based route protection

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** MongoDB (Mongoose)
* **Authentication:** JWT (JSON Web Tokens)
* **Security:** bcrypt, cookie-parser



## 🔑 Authentication Flow

1. User signs up
2. User logs in → JWT stored in cookies
3. Middleware verifies token
4. Protected routes can be accessed


## 🔒 Role-Based Access

| Role  | Permissions                                                |
| ----- | ---------------------------------------------------------- |
| User  | Create tickets, view own tickets                           |
| Admin | View all tickets, assign tickets, update status & priority |


Backend Developer (MERN Stack)
