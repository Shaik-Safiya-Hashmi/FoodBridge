# 🍃 FoodBridge – Food Redistribution Platform

### Turning Surplus Food into Timely Community Support

FoodBridge is a web-based food redistribution platform that connects food donors, recipient organizations and volunteers to reduce food wastage and improve food accessibility.

The platform provides a centralized system for managing surplus food donations, searching and reserving available food, coordinating pickups and tracking deliveries.

---

## 📌 About the Project

Every day, restaurants, supermarkets and other food businesses generate surplus food, while many communities continue to face food shortages. The lack of an organized coordination system makes it difficult to connect available food with people who need it.

FoodBridge aims to bridge this gap through a technology-driven food redistribution system.

By bringing donors, NGOs, community kitchens and volunteers together, the platform helps make food donation and distribution more organized, transparent and efficient.

## 🎯 Problem Statement

The absence of an efficient food redistribution system leads to unnecessary food wastage and difficulties in connecting food donors with recipient organizations.

FoodBridge addresses this challenge by providing a centralized platform for food listing, reservation, pickup scheduling, volunteer coordination and delivery verification.

## 💡 Our Solution

FoodBridge creates a digital connection between food donors, recipient organizations and volunteers.

- Donors can list surplus food with quantity, category, location and expiry details.
- Recipient organizations can discover available food and reserve the required quantity.
- Volunteers can manage assigned pickups and update collection and delivery progress.
- Administrators can verify organizations, monitor activities and manage complaints.

## ✨ Key Features

### 1. Food Donation Management
- Create and manage surplus food listings.
- Add food quantity, category and expiry information.
- Edit or remove existing listings.
- Track donation status.

### 2. Food Discovery and Reservation
- Search and filter available food.
- View food details and availability.
- Reserve the required food quantity.
- Propose suitable pickup schedules.

### 3. Volunteer and Delivery Management
- View assigned pickups.
- Access pickup and delivery details.
- Update collection and delivery progress.
- Upload proof of handover.

### 4. Admin Management
- Manage users and organizations.
- Verify donor and recipient organizations.
- Monitor food listings and deliveries.
- Handle complaints and reports.
- View platform impact reports.

### 5. Notifications and Tracking
- Receive reservation and booking updates.
- Track donation and delivery status.
- Maintain donation and reservation history.

## 👥 User Roles

| User Role | Responsibilities |
|---|---|
| Donor | Lists and manages surplus food donations. |
| Recipient Organization | Searches, reserves and receives food. |
| Volunteer / Driver | Collects and delivers donated food. |
| Admin | Manages users, verifies organizations and monitors platform activities. |

## 🔄 Application Workflow

1. **Registration & Login:** Users register and access the platform according to their roles.
2. **Food Listing:** Donors upload surplus food details.
3. **Food Discovery:** Recipient organizations search for available donations.
4. **Reservation:** Organizations reserve the required food quantity.
5. **Pickup Scheduling:** Donors and recipients coordinate suitable pickup times.
6. **Collection:** Volunteers collect the assigned food.
7. **Delivery:** Food is delivered to the recipient organization.
8. **Handover Verification:** Delivery is confirmed and recorded.
9. **Impact Reporting:** Donation and distribution records are maintained for impact analysis.

## 🛠️ Technology Stack

FoodBridge uses modern web development technologies to build a scalable and reliable application.

| Component | Technology |
|---|---|
| Frontend | React.js |
| Backend | Java Spring Boot |
| Backend APIs | Spring Boot REST APIs |
| Database | MySQL |
| API Communication | HTTP / REST |
| Version Control | Git & GitHub |
| Development Tools | VS Code, IntelliJ IDEA, Postman |

### Backend Development – Spring Boot

The backend of FoodBridge is being developed using **Java Spring Boot**.

It is responsible for:
- Implementing REST APIs for frontend-backend communication.
- Managing user registration and authentication.
- Handling food listings and donation operations.
- Processing food reservations and pickup scheduling.
- Managing volunteer assignments and delivery status.
- Connecting the application with the MySQL database.
- Implementing role-based access and administrative operations.

The React frontend communicates with the Spring Boot backend through REST APIs, while MySQL is used for persistent data storage.

## 🏗️ System Architecture

FoodBridge follows a layered architecture consisting of three major layers:

**1. Frontend Layer – React.js**
- Provides interactive user interfaces.
- Displays dashboards for different user roles.
- Handles food searching, reservations and donation management.

**2. Backend Layer – Java Spring Boot**
- Handles application business logic.
- Provides RESTful APIs.
- Processes requests from the frontend.
- Manages authentication, authorization and database operations.

**3. Database Layer – MySQL**
- Stores user and organization information.
- Maintains food listings and donation records.
- Stores reservations, pickup details and delivery information.

**Architecture Flow:**

```text
        Users / Actors
              |
              v
       React Frontend
              |
         REST APIs
              |
              v
     Java Spring Boot
        Backend
              |
              v
         MySQL DB
```

## 🚀 Innovation & Future Enhancements

FoodBridge can be further enhanced with intelligent features to improve food redistribution and delivery efficiency.

| Proposed Feature | Description |
|---|---|
| AI-Based Smart Food Matching | Automatically matches available food with nearby organizations based on their requirements. |
| Food Expiry Alerts | Prioritizes donations approaching their expiry deadlines. |
| QR Code-Based Handover | Uses unique QR codes to verify food collection and delivery. |
| Smart Route Optimization | Suggests efficient pickup and delivery routes for volunteers. |
| AI-Based Demand Prediction | Predicts food requirements using historical donation data. |
| Live Volunteer Tracking | Provides real-time visibility of pickup and delivery activities. |
| AI Chatbot | Helps users search for available food and understand platform operations. |
| Multilingual Support | Makes the platform accessible to users in different languages. |

## 🌍 Social Impact

FoodBridge aims to contribute towards the following United Nations Sustainable Development Goals:

- **SDG 2 – Zero Hunger:** Supporting food accessibility by connecting surplus food with communities in need.
- **SDG 12 – Responsible Consumption and Production:** Reducing food wastage through responsible food redistribution.

The platform encourages collaboration between food businesses, NGOs, community kitchens and volunteers to create a more sustainable food distribution ecosystem.

## 💻 Getting Started

### Prerequisites

Install the following tools before running the application:

- Node.js and npm
- Java JDK
- MySQL Server
- Git
- Maven (if Maven Wrapper is not available)

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd FoodBridge
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

### 3. Database Setup

Create the MySQL database:

```sql
CREATE DATABASE foodbridge;
```

### 4. Backend Setup – Spring Boot

Navigate to the backend project directory.

Configure the database connection in `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/foodbridge
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

Run the Spring Boot application using Maven:

```bash
mvn spring-boot:run
```

Make sure the frontend API configuration points to the correct backend URL.

*Note: These instructions assume the frontend and backend are maintained in separate directories. Update commands according to your actual project structure.*

## 📁 Project Structure

```text
FoodBridge/
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── README.md
└── .gitignore
```

*The structure above is a suggested layout and can be adjusted to match the actual repository.*

## 🤝 Contribution

We welcome suggestions and contributions to improve FoodBridge.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push the branch.
5. Submit a pull request.

## 👩‍💻 Project Team

**FoodBridge Development Team**

Developed with the aim of reducing food wastage and improving food accessibility through technology.

---

### 🍃 FoodBridge – Every Meal Matters. Every Donation Counts.

**Connecting Surplus Food with Those Who Need It Most.**