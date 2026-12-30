# TraceOps – Application Monitoring & Incident Management Platform

TraceOps is a full-stack application monitoring platform built to monitor service health, track response times, manage incidents, and generate uptime reports through a centralized dashboard.

It helps developers monitor their applications, identify service failures, and keep track of system availability.

## 🚀 Live Demo

- **Frontend:** [TraceOps Dashboard](https://main-traceops-rohits-workspace.light-cloud.io/)
- **Backend:** [TraceOps API](https://main-traceops-rohits-workspace.light-cloud.io/)
- **Health Check:** [Actuator Health](https://main-traceops-rohits-workspace.light-cloud.io/actuator/health)

> Replace the frontend link with your actual Vercel URL before publishing.

## ✨ Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Role-Based Access Control:** Separate access permissions for users and administrators.
- **Service Management:** Add, view, update, and manage monitored services.
- **Automated Health Monitoring:** Periodically checks registered services.
- **Incident Management:** Automatically tracks service failures and recovery.
- **Health History:** View historical health-check records.
- **Uptime Reports:** Generate uptime reports for different time ranges.
- **Response Time Monitoring:** Track and visualize service response times.
- **Dashboard:** Centralized overview of services, incidents, and monitoring statistics.
- **Health Endpoint:** Spring Boot Actuator integration for backend health checks.

## 🛠️ Tech Stack

### Backend
- Java 25
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Spring Boot Actuator
- Maven

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- Lucide React

### Database
- PostgreSQL
- Neon PostgreSQL

### Deployment
- Vercel – Frontend
- Light Cloud – Backend
- Neon – Database

## 🏗️ Architecture

```text
              User
               |
               v
       React Frontend
         (Vercel)
               |
          Axios + JWT
               |
               v
      Spring Boot REST API
        (Light Cloud)
               |
       Spring Security
               |
               v
       Service Layer
               |
               v
       Spring Data JPA
               |
               v
       PostgreSQL
          (Neon)

    Scheduled Health Monitoring
               |
               v
       External Services
               |
               v
      Health Check History
               |
               v
       Incident Management
```

## 📊 Main Modules

| Module | Description |
|---|---|
| Dashboard | Displays monitoring statistics |
| Services | Manages monitored applications |
| Incidents | Tracks service failures and recovery |
| Health History | Stores historical health-check data |
| Uptime Reports | Generates uptime statistics |
| Response Time | Visualizes service response times |
| Settings | Manages application settings |

## ⚙️ Local Setup

### Prerequisites

- Java 25
- Maven
- Node.js and npm
- PostgreSQL

### 1. Clone the Repository

```bash
git clone https://github.com/Rohitzzx/TraceOps.git
cd TraceOps
```

> Adjust the repository URL and folder names if your frontend and backend are maintained in separate repositories.

### 2. Backend Setup

Navigate to the backend project directory.

Configure your environment variables:

```properties
DB_PASSWORD=your_database_password
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Configure your PostgreSQL database connection in the appropriate Spring profile.

Run the backend:

```bash
mvn spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

### 3. Frontend Setup

Navigate to the frontend project directory.

Install dependencies:

```bash
npm install
```

Configure the backend API URL in `src/api.js`:

```javascript
baseURL: "http://localhost:8080/api"
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## 🔐 Security

- JWT-based authentication.
- Password-based user authentication.
- Role-based authorization.
- Protected REST API endpoints.
- Environment variables for sensitive configuration.
- Bearer token authorization through Axios interceptors.

## 📌 Future Improvements

- Advanced monitoring analytics.
- Improved incident notification management.
- More detailed uptime and performance reports.
- Enhanced dashboard visualizations.

## 👨‍💻 Developer

**Rohit Birajdar**

- GitHub: [@Rohitzzx](https://github.com/Rohitzzx)
- LinkedIn: [Rohit Birajdar](https://www.linkedin.com/in/rohit-birajdar-a22bb8275/)

---

⭐ If you find this project interesting, consider giving it a star!
