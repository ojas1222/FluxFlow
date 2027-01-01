# FluxFlow
### Intelligent Energy Monitoring & Exchange Platform

FluxFlow is a software platform designed to facilitate energy exchange between users by enabling the monitoring, management, and tracking of surplus energy through a digital energy token system.

It serves as the software layer of a wireless energy-sharing ecosystem, providing an integrated interface for energy management and transaction monitoring.

**Project Status:** Ongoing.

---

## Key Features

- **User Authentication:** User registration, login, logout, and session management.
- **Dashboard:** Centralized interface for user information, energy metrics, and transfer activity.
- **Energy Transfer:** Initiation and management of energy transfer requests between users.
- **Energy Tokens:** Digital energy token management for surplus energy exchange.
- **Transaction Management:** Tracking and monitoring of energy exchange records.
- **Hardware Integration:** Planned integration with ESP32-based wireless energy transfer hardware.

---

## Technology Stack

- JavaScript (Vanilla)
- Vite
- Supabase
- PostgreSQL
- HTML5 & CSS3
- Git & GitHub

---

## Project Structure

```text
FluxFlow/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   ├── lib/
│   ├── counter.js
│   ├── main.js
│   └── style.css
│
├── README.md
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── package-lock.json
```

---

## Application Modules

- **Dashboard:** Overview of user details, energy metrics, and recent activity.
- **Start Transfer:** Interface for initiating energy transfer requests.
- **Energy Tokens:** Management of digital energy tokens associated with surplus energy.
- **Transactions:** Records and tracking of energy exchange activities.

---

## Backend & Database

FluxFlow uses Supabase and PostgreSQL for backend infrastructure, database management, and user authentication.

Core backend functionality includes:

- User authentication and session handling.
- User profile management.
- Database integration and transfer request storage.
- Structured relational data management.

---

## Hardware Integration

The platform is designed to integrate with ESP32-based hardware to enable real-time energy monitoring and communication with the wireless energy transfer system.

Hardware integration and complete system synchronization are currently under development.

---

## How to test:

### Prerequisites

- Node.js (LTS version recommended)
- npm
- Git
- A Supabase project

### Installation & Setup

**1. Clone the repository**

```bash
git clone <repository-url>
```

**2. Navigate to the project directory**

```bash
cd FluxFlow
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the root directory using `.env.example` as a reference.

Add the required Supabase project URL and credentials.

**5. Start the development server**

```bash
npm run dev
```

**6. Open the application**

Visit the local URL displayed.

---

**Note:** FluxFlow is an ongoing Innovation Design Project (IDP). Core software components have been implemented, with further development, integration, and testing in progress.