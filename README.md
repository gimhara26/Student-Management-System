# 🎓 Student Management System

A web-based **Student Management System (SMS)** developed using **Next.js, React, Spring Boot, and PostgreSQL** to manage student records, courses, enrolments, and attendance efficiently.

---

## 📌 Project Overview

The Student Management System is designed to simplify academic administration by providing a centralized platform to manage student information, course details, enrolments, and attendance records.

The system uses a modern frontend, a RESTful backend, and a relational database to support organized and efficient data management.

## ✨ Features

- **Dashboard** – View an overview of the system.
- **Student Management** – Add, view, update, and delete student records.
- **Course Management** – Manage courses, course codes, levels, and durations.
- **Enrolment Management** – Enrol students in courses and manage enrolment records.
- **Attendance Management** – Record and manage student attendance.
- **Authentication** – Login and access control.
- **Database Management** – Store and manage data using PostgreSQL.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | User interface development |
| Tailwind CSS | Frontend styling |
| Java | Backend programming language |
| Spring Boot | Backend development and REST APIs |
| Spring Data JPA | Database operations |
| PostgreSQL | Relational database |
| Maven | Backend build and dependency management |
| Git & GitHub | Version control |

## 🏗️ System Architecture

```text
┌──────────────────────────────┐
│        Frontend              │
│      Next.js / React         │
└──────────────┬───────────────┘
               │ REST API
               ▼
┌──────────────────────────────┐
│          Backend             │
│         Spring Boot          │
└──────────────┬───────────────┘
               │ JPA / Hibernate
               ▼
┌──────────────────────────────┐
│          Database            │
│         PostgreSQL           │
└──────────────────────────────┘
```

## 📂 Project Structure

```text
Student-Management-System/
│
├── frontend/                 # Next.js frontend application
│
├── applebay.backend/         # Spring Boot backend application
│
├── database/                 # SQL scripts and database resources
│
└── README.md                 # Project documentation
```

## 🗄️ Database

The system uses PostgreSQL to store and manage academic information.

Main database tables:

- `students` – Student information
- `courses` – Course information
- `enrolments` – Student course enrolments
- `attendance` – Student attendance records
- `app_users` – User authentication information

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/gimhara26/Student-Management-System.git
```

### 2. Navigate to the project folder

```bash
cd Student-Management-System
```

### 3. Setup the PostgreSQL database

1. Open PostgreSQL and pgAdmin.
2. Create a database named `applebay_db`.
3. Execute the database schema SQL file.
4. Execute the sample data SQL file if available.

### 4. Run the Backend

Navigate to the backend folder:

```bash
cd applebay.backend
```

Run the Spring Boot application using Maven:

```bash
mvn spring-boot:run
```

Backend API:

```text
http://localhost:8080
```

### 5. Run the Frontend

Open a new terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:3000
```

## 🔗 API Endpoints

The backend provides REST APIs for managing the system data.

| Module | Endpoint | Method |
|---|---|---|
| Students | `/api/students` | GET, POST |
| Students | `/api/students/{id}` | PUT, DELETE |
| Courses | `/api/courses` | GET, POST |
| Courses | `/api/courses/{id}` | PUT, DELETE |
| Enrolments | `/api/enrolments` | GET, POST |
| Attendance | `/api/attendance` | GET, POST |

## 🎯 Project Objectives

- Digitize student record management.
- Manage courses and student enrolments.
- Track student attendance.
- Reduce manual administrative work.
- Provide a centralized academic management platform.

## 🔮 Future Enhancements

- Role-based access for administrators, lecturers, and students.
- Academic reports and analytics.
- Export reports to PDF and Excel.
- Automated database backup.
- Enhanced dashboard analytics.

## 👩‍💻 Developer

**Developer:** Gimhara Kalpani

GitHub: [@gimhara26](https://github.com/gimhara26)

## 📄 License

This project was developed for educational purposes.

---

⭐ If you find this project interesting, feel free to explore the repository.
