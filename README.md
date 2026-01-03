# Student Club Manager

A comprehensive web application for managing student clubs, built with React and Firebase. This application enables club administrators to efficiently manage members, organize events, and track attendance.

![React](https://img.shields.io/badge/React-18.2.0-blue)
![Firebase](https://img.shields.io/badge/Firebase-10.14.1-orange)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Firebase Setup](#-firebase-setup)
- [Usage](#-usage)
- [Screenshots](#-screenshots)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)

## ✨ Features

### Authentication

- **User Registration** - Create new accounts with email and password
- **User Login** - Secure authentication using Firebase Auth
- **Protected Routes** - Access control for authenticated users only
- **Session Persistence** - Stay logged in across browser sessions

### Dashboard Overview

- **Statistics Overview** - View total members, events, and upcoming activities
- **Recent Activity** - Quick glance at recent members and upcoming events
- **Quick Navigation** - Easy access to all management features

### Member Management

- **Add Members** - Register new club members with details (name, email, department, joining date)
- **View Members** - List all members with search functionality
- **Delete Members** - Remove members from the club
- **Search & Filter** - Find members quickly using search

### Event Management

- **Create Events** - Schedule new events with title, date, venue, and description
- **View Events** - List all upcoming and past events
- **Delete Events** - Remove events from the system
- **Event Status** - Visual indicators for upcoming, today, and past events

### Attendance Tracking

- **Mark Attendance** - Record member attendance for each event
- **View Attendance** - See who attended specific events
- **Attendance Count** - Track participation statistics

### Demo Mode

- **Offline Testing** - Test the application without Firebase using localStorage
- **Easy Toggle** - Switch between demo and production mode

## 🛠 Tech Stack

| Technology          | Purpose               |
| ------------------- | --------------------- |
| **React 18**        | Frontend framework    |
| **React Router v6** | Client-side routing   |
| **Firebase Auth**   | User authentication   |
| **Cloud Firestore** | NoSQL database        |
| **React Icons**     | Icon library          |
| **CSS3**            | Styling               |

## 📁 Project Structure

```text
student-club-manager/
├── public/
│   └── index.html              # HTML template
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── Login.js        # Login page component
│   │   │   ├── Register.js     # Registration page component
│   │   │   └── PrivateRoute.js # Route protection wrapper
│   │   ├── dashboard/
│   │   │   └── Dashboard.js    # Main dashboard with statistics
│   │   ├── events/
│   │   │   └── Events.js       # Event management component
│   │   ├── layout/
│   │   │   └── Layout.js       # App layout with navigation
│   │   └── members/
│   │       └── Members.js      # Member management component
│   ├── config/
│   │   └── firebase.js         # Firebase configuration
│   ├── contexts/
│   │   └── AuthContext.js      # Authentication context provider
│   ├── styles/
│   │   └── index.css           # Global styles
│   ├── App.js                  # Main app component with routes
│   └── index.js                # Application entry point
├── build/                      # Production build files
├── package.json                # Dependencies and scripts
└── README.md                   # Project documentation
```

## 🚀 Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account (for production mode)

### Steps

1. **Clone the repository**

   ```bash
   git clone https://github.com/Rakeshbjp/student-club-management.git
   cd student-club-management
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure Firebase** (see [Firebase Setup](#-firebase-setup) section)

4. **Start the development server**

   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔥 Firebase Setup

### Option 1: Use Demo Mode (No Firebase Required)

For quick testing, you can use the demo mode which stores data in localStorage:

1. Open `src/config/firebase.js`
2. Set `DEMO_MODE = true`
3. The app will work offline with localStorage

### Option 2: Configure Firebase (Production)

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project" and follow the setup wizard

2. **Enable Authentication**
   - Navigate to Authentication > Sign-in method
   - Enable "Email/Password" provider

3. **Create Firestore Database**
   - Navigate to Firestore Database
   - Click "Create database"
   - Choose "Start in test mode" for development

4. **Get Configuration**
   - Go to Project Settings > General
   - Scroll to "Your apps" and click the web icon (</>)
   - Copy the configuration object

5. **Update Configuration**
   - Open `src/config/firebase.js`
   - Replace the `firebaseConfig` object with your credentials
   - Set `DEMO_MODE = false`

### Firestore Security Rules (Production)

For production, update your Firestore rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /members/{memberId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    match /events/{eventId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

## 📖 Usage

### Getting Started

1. **Register an Account**
   - Navigate to the registration page
   - Enter your email and password
   - Click "Register" to create your account

2. **Login**
   - Enter your credentials
   - Click "Login" to access the dashboard

### Managing Members

1. Click "Members" in the sidebar
2. Click "Add Member" button
3. Fill in member details:
   - Name
   - Email
   - Department
   - Joining Date
4. Click "Add Member" to save

### Managing Events

1. Click "Events" in the sidebar
2. Click "Create Event" button
3. Fill in event details:
   - Title
   - Date
   - Venue
   - Description
4. Click "Create Event" to save

### Tracking Attendance

1. Go to Events page
2. Click "Attendance" on any event
3. Check the box next to attending members
4. Attendance is saved automatically

## 📸 Screenshots

### Main Dashboard

- View statistics and quick overview of club activities

### Members Management Page

- Manage club members with add/search/delete functionality

### Events Management Page

- Create and manage events with attendance tracking

## 📚 API Reference

### Firestore Collections

#### Members Collection

```javascript
{
  id: string,           // Auto-generated document ID
  userId: string,       // Owner's user ID
  name: string,         // Member's full name
  email: string,        // Member's email
  department: string,   // Department/branch
  joiningDate: string,  // ISO date string
  createdAt: string     // ISO timestamp
}
```

#### Events Collection

```javascript
{
  id: string,           // Auto-generated document ID
  userId: string,       // Owner's user ID
  title: string,        // Event title
  date: string,         // Event date (ISO format)
  venue: string,        // Event location
  description: string,  // Event description
  attendance: array,    // Array of member IDs who attended
  createdAt: string     // ISO timestamp
}
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Scripts

| Script      | Description                 |
| ----------- | --------------------------- |
| `npm start` | Start development server    |
| `npm build` | Create production build     |
| `npm test`  | Run tests                   |
| `npm eject` | Eject from Create React App |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

### Rakesh

- GitHub: [@Rakeshbjp](https://github.com/Rakeshbjp)

## 🙏 Acknowledgments

- [Create React App](https://create-react-app.dev/)
- [Firebase](https://firebase.google.com/)
- [React Icons](https://react-icons.github.io/react-icons/)
- [React Router](https://reactrouter.com/)

---

⭐ Star this repository if you find it helpful!
