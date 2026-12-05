# Website Uptime Monitor

A web-based monitoring dashboard that tracks website availability, measures response times, calculates uptime percentages, and uses AI to explain possible causes of website failures.

The application helps users monitor multiple websites from a single dashboard and quickly identify potential performance or availability issues.

## Features

- **Website Management:** Add and remove websites that need to be monitored.
- **Real-Time Status Monitoring:** View the current status of each website as UP, SLOW, or DOWN.
- **Uptime Tracking:** Calculate and display the uptime percentage of monitored websites.
- **Response Time Monitoring:** Measure website response times and visualize performance through charts.
- **Automated Monitoring:** Automatically check monitored websites at regular intervals.
- **AI-Powered Diagnosis:** Generate simple explanations of possible causes behind website failures and errors.
- **Dashboard Overview:** View important monitoring statistics and website health information in one place.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| HTTP Requests | Axios |
| Automated Monitoring | Node-Cron |
| AI Integration | Groq API |
| AI Model | openai/gpt-oss-20b |
| Version Control | Git, GitHub |

## Getting Started

Follow these steps to run the project locally.

### 1. Prerequisites

Make sure you have the following installed:

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas account)
- Git
- A Groq API key

### 2. Clone the Repository

```bash
git clone (https://github.com/Anagha-Thampi/PulseWatch-.git)
cd <PROJECT_FOLDER>
```

### 3. Set Up the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your MongoDB connection string and Groq API key.

Start the backend:

```bash
npm run dev
```

The backend should run at:

`http://localhost:5000`

### 4. Set Up the Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## How It Works

1. **Adding Websites:** Users enter the website name and URL through the dashboard.
2. **Monitoring:** The backend periodically sends HTTP requests to each registered website.
3. **Status Detection:** The application evaluates the response status code and response time to determine website health.
4. **Data Storage:** Each monitoring result is stored in MongoDB, including the status, response time, status code, error information, and timestamp.
5. **Dashboard Updates:** The frontend displays website statuses, uptime percentages, and response-time information.
6. **AI Diagnosis:** When a website encounters an issue, the AI integration generates a simple explanation of possible causes based on the available error information.

## Monitoring Logic

The application classifies websites into three main statuses:

| Status | Meaning |
|---|---|
| UP | The website responds successfully within the defined response-time threshold. |
| SLOW | The website responds, but its response time exceeds the defined threshold. |
| DOWN | The website returns a server error (HTTP 5xx) or the monitoring request fails. |

**Current monitoring configuration:**

- Monitoring interval: 1 minute.
- Slow response threshold: 1000 milliseconds.
- Request timeout: 10 seconds.
- Maximum redirects: 5.
- Uptime calculation: Based on the latest 100 recorded checks.

## Design Choices

The dashboard uses a **Sandstone + Terracotta** colour palette to create a premium, polished, and visually comfortable interface.

The design focuses on clarity and usability, ensuring that important monitoring information can be understood quickly.

Key design decisions include:

- **Warm Neutral Backgrounds:** Sandstone and cream tones create a clean, less distracting interface.
- **Terracotta Accent Colour:** Used for primary actions and important interface elements to establish a consistent visual identity.
- **Status-Based Colours:** Green, amber, and red distinguish healthy, slow, and unavailable websites.
- **Card-Based Dashboard:** Website information and monitoring statistics are organized into separate cards for easy navigation.
- **Data Visualization:** Response-time charts make it easier to identify performance fluctuations.
- **Responsive Layout:** The interface is designed to adapt to different screen sizes.

## AI Tools and Integration

### Groq API

The project integrates the Groq API to provide AI-powered website issue explanations.

The model used is `openai/gpt-oss-20b`.

When monitoring detects a website issue, the application can use the available monitoring information, such as HTTP status codes and error messages, to generate a human-readable explanation of possible causes.

For example, an error related to a failed SSL connection may be explained as a possible SSL certificate or secure connection issue.

The purpose of this feature is to make technical monitoring information easier to understand, particularly for users who may not be familiar with server errors.

### AI-Assisted Development

AI tools were also used during development to support implementation, troubleshoot errors, and improve the project structure and user interface.

The AI diagnosis feature provides possible explanations rather than guaranteed root-cause identification. Actual causes may require further investigation.

## Project Structure

```text
Website-Uptime-Monitor/
│
├── client/
│   ├── src/
│   │   ├── assets
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├──index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   │   ├── Website.js
│   │   └── Check.js
│   ├── routes/
│   ├── services/
│   │   └── monitorService.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Future Improvements

Although the application provides essential website monitoring functionality, several improvements could make it more reliable and comprehensive:

- **Email Notifications:** Notify users when a monitored website goes down or recovers.
- **Historical Analytics:** Provide longer-term uptime reports and performance trends.
- **Incident Tracking:** Maintain a history of downtime incidents, including their start and recovery times.
- **Advanced SSL Monitoring:** Track SSL certificate validity and expiration dates.
- **More Accurate Root-Cause Analysis:** Enhance AI diagnosis using additional information such as DNS errors, SSL failures, HTTP headers, and server responses.
- **Custom Monitoring Intervals:** Allow users to configure how frequently each website is checked.
- **Authentication:** Introduce user accounts so individuals can manage their own monitoring dashboards.
- **Deployment:** Deploy the application so users can access the monitoring dashboard online.

## Security Notes

- API keys and database credentials are stored in environment variables.
- The `.env` file should never be committed to GitHub.
- A `.gitignore` file should exclude environment files and dependency folders.
- Production deployments should use secure environment-variable configuration.

## Author

Developed as a project to explore full-stack web development, automated website monitoring, database management, data visualization, and AI integration.

