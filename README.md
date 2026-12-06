# CivicPulse – Smart City Issue Reporting and Tracking Dashboard

CivicPulse is a React-based smart city dashboard designed to make civic issue reporting and tracking easier. It provides an interactive interface to report local issues, manage complaints, visualize their locations, and monitor issue statistics.

**Live Demo:** https://civicpulse-smoky-delta.vercel.app/

**GitHub Repository:** https://github.com/laxmiraju0910/CivicPulse

## Features

- **Dashboard Overview:** View complaint statistics and recent reported issues.
- **Report an Issue:** Submit complaints with a title, description, category, location, priority, and optional image.
- **Issue Management:** Edit, delete, search, filter, sort, and update the status of complaints.
- **Interactive Map:** Visualize reported issues using Leaflet and OpenStreetMap.
- **Current Location:** Use browser geolocation to identify your current location on the map.
- **Admin Analytics:** Explore issue distributions, status breakdowns, monthly trends, and priority analysis.
- **Local Data Persistence:** Store complaint data in browser LocalStorage so it remains available after refreshing the page.

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic |
| React | Component-based user interface |
| Vite | Development server and build tool |
| React Leaflet | Interactive maps |
| OpenStreetMap | Map tiles |
| Recharts | Analytics and data visualization |
| LocalStorage | Browser-side data persistence |

## Getting Started

Follow these steps to run CivicPulse locally.

### Prerequisites

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/laxmiraju0910/CivicPulse.git
   ```

2. Navigate to the project directory:

   ```bash
   cd CivicPulse
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

### Production Build

To generate the production build:

```bash
npm run build
```

The generated production files are placed in the `dist` directory.

## Project Structure

```text
CivicPulse/
├── public/
├── src/
│   ├── components/
│   ├── config/
│   ├── data/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Data Storage and Limitations

CivicPulse currently uses browser LocalStorage for complaint persistence. This means reports are stored locally in the user's browser and are not transmitted to a central server or municipal authority.

The current version is a frontend prototype. A backend and database would be needed for shared complaint management, user authentication, and real-world administrative workflows.

## Deployment

The application is deployed using Vercel.

**Live Application:** https://civicpulse-smoky-delta.vercel.app/

## Future Improvements

- Backend and database integration
- User authentication and role-based access
- Centralized complaint management
- Real-time complaint status updates
- Notifications for complaint progress
- Administrative dashboard for authorized city officials

---

*Built as a frontend-focused smart city project exploring civic technology, interactive mapping, and data visualization.*
