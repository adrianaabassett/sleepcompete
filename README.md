# SleepCompete 

[My Notes](notes.md)

SleepCompete is a personal health application that turns getting a good night's rest into a friendly competition. Users can log their sleep hours and compare them with their friend's data on sleep consistency and duration to see who is the ultimate sleep champion
 
### Elevator pitch 

Have you struggled with sleep? Most Americans get less sleep than they truly need, and with distractions and stress that statistic is not likely to get better. SleepCompete is a sleep tracking app that keeps you accountable to your friends and family. Log your hours, maintain your sleep streaks, and climb the leaderboard to prove who truly gets the best rest!
 
### Design

![Design image](1.png)
![Design image](Friends.png)
![Design image](LogTimes.png) 
![Design image](MyScores.png)
![Design image](MyScores(2).png)
![Design image](SignIn.png)
![Design image](Howtogetmoresleep.png)

## sequenceDiagram
    actor You
    actor Website
    actor Server
    You->>Website: Logs sleep duration (e.g., 8.5 hours)
    Website->>Server: POST /api/sleep 
    Server-->>Website: Returns updated Leaderboard Data
    Website->>You: Displays your new rank
    Server->>Website: WebSocket broadcast to friends: "User just logged 8.5 hours!"

### Key features

- Secure Login: Users can create an account and log in securely.

- Sleep Tracking: A simple interface to manually log hours slept each night.

- Social Connections: Users can find and add friends.

- Dynamic Leaderboard: A ranking system that compares your weekly sleep average with your friends.

- Weekly/Monthly Graph: A graph that compares your weekly/monthly sleep data with your friends.

### Technologies 

I am going to use the required technologies in the following ways.

- **HTML** - Uses correct HTML structural elements to build the application pages. See Above. 
- **CSS** - Styling the application to look clean, modern, and restful. Uses Flexbox/Grid for responsive design on mobile and desktop, similar to my previously made portfolio website.
- **React** - Provides a smooth, single-page application experience. Handles routing between the login, dashboard, and friends list, as well as reactive UI state for leaderboard updates.
- **Service** - Node.js/Express backend service to provide endpoints for user authentication, retrieving sleep data, and logging new sleep entries.
- **DB/Login** - MongoDB database to store user profiles, friend connections, and historical sleep logs. Secure user registration and login using bcrypt for password hashing.
- **WebSocket** - Real-time updates of scores on the leaderboards and graphs. Third API party-integration will also allow notifications reminding people to enter their sleep times and possibly connect to other applications that measure their sleep times. 

## 🚀 Specification Deliverable 

> [!NOTE]
> Fill in this sections as the submission artifact for this deliverable. You can refer to this [example](https://github.com/webprogramming260/startup-example/blob/main/README.md) for inspiration.

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] I completed the prerequisites for this deliverable (Git commit requirement)
- [X] Proper use of Markdown
- [X] A concise and compelling elevator pitch 
- [X] Description of key features
- [X] Description of how you will use each technology including your 3rd party API and use of WebSocket
- [X] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] **Rented EC2 server** - I rented the EC2 server
- [X] **Leased domain name** - I leased the correct domain name for a good price! 
- [X] **Server accessible** from my domain: adrianabassett.com

## 🚀 HTML deliverable 
 
For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed. 

- [X] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [X] **HTML pages** - I made main, login, and dashboard pages. 
- [X] **Proper HTML element usage** - Lots of juicy HTML elements.
- [X] **Links** - Links to other pages and github
- [X] **Text** - Text for the page and sleep advice 
- [X] **3rd party API placeholder** - Added a placeholder for Daily Sleep Tips via an external Health API.
- [X] **Images** - Added and committed `sleepychicken.png` to the repository and referenced it in index.html. 
- [X] **Login placeholder** - Implemented a login form with proper label associations in login.html.
- [X] **DB data placeholder** - Created a table in dashboard.html to represent data stored in the database. 
- [X] **WebSocket placeholder** - Added a notification div in dashboard.html to serve as a placeholder for real-time data. 
  
## 🚀 CSS deliverable
 
For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed. 
 
- [X] **I completed the prerequisites for this deliverable** (Simon deployed, GitHub link, Git commits) - Deployed Simon application, linked the GitHub repository, and committed all local code changes. 
- [X] **Visually appealing colors and layout. No overflowing elements.** - Created a dark-mode palette using CSS custom properties (--background-color, --panel-background, --accent-color) and styled cards with horizontal scroll containers to prevent page overflow.
- [X] **Use of a CSS framework** - Built a lightweight custom utility framework using CSS variables and reusable component classes like .card-style. On line 7 of index.html it says "<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">"
- [X] **All visual elements styled using CSS** - Applied custom layout and typography styles across all UI components including headers, forms, navigation buttons, tables, custom chart bars, and footers.
- [X] **Responsive to window resizing using flexbox and/or grid display** - Employed Flexbox layouts and media queries to ensure navigation, forms, and chart elements adapt seamlessly between mobile and desktop viewport sizes. 
- [X] **Use of a imported font** - Imported Google Fonts' Playfair Display serif font and applied it globally across body text and headings.
- [X] **Use of different types of selectors including element, class, ID, and pseudo selectors** - Utilized element selectors (body, button), class selectors (.card-style, .bar-fill), pseudo-classes (:hover, :active, :first-child, :nth-child), and the :root pseudo-class.

## 🚀 React part 1: Routing deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [X] **Bundled using Vite** - Configured Vite with React plugin and root `index.html`.
- [X] **Components** - Converted legacy HTML pages (`index.html`, `login.html`, `dashboard.html`) into modular `.jsx` components (`Home.jsx`, `Login.jsx`, `Dashboard.jsx`)
- [X] **Router** - Implemented `react-router-dom` using `BrowserRouter`, `Routes`, `Route`, and `NavLink` controls.

## 🚀 React part 2: Reactivity deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [X] **All functionality implemented or mocked out** - Implemented interactive weekly sleep tracking bars, entry form inputs, and dynamic summary calculations for nightly averages and goal completion.
- [X] **Hooks** - Utilized React `useState` and `useEffect` hooks to manage local sleep logs, track selected days, update input fields, and synchronize data on component mount.

## 🚀 Service deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [X] **Node.js/Express HTTP service** - Created `service/index.js` to run an Express server backend on port 4000.
- [X] **Static middleware for frontend** - Configured Express static middleware (`app.use(express.static('public'))`) to serve my bundled React frontend.
- [X] **Calls to third party endpoints** - Implemented a `fetch` call in my frontend `Dashboard.jsx` to retrieve and display daily motivational quotes from `quote.cs260.click`.
- [X] **Backend service endpoints** - Implemented REST API endpoints (`GET /api/sleep/:userName` and `POST /api/sleep`) for tracking sleep data.
- [X] **Frontend calls service endpoints** - Connected frontend components to make `fetch` requests to my backend, utilizing Vite's proxy configuration for local development.
- [X] **Supports registration, login, logout, and restricted endpoint** - Implemented server-side authentication routes (`/api/auth/create`, `/api/auth/login`, `/api/auth/logout`) and middleware (`verifyAuth`) to protect restricted sleep data endpoints using HTTP-only cookies.
- [X] **Uses BCrypt to hash passwords** - Integrated `bcryptjs` in the registration and login endpoints to securely hash and verify user passwords before saving them in memory.

## 🚀 DB deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [X] **Stores data in MongoDB** - I stored both user data and their sleep data in MongoDB for secure keeping
- [X] **Stores credentials in MongoDB** - I secured user credentials in MongoDB
 
## 🚀 WebSocket deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [X] **I completed the prerequisites for this deliverable** - Deployed Simon WebSocket to `https://simon.adrianabassett.com`, prominently linked the GitHub repository (`https://github.com/adrianaabassett/sleepcompete`) on the Home page and footer, documented progress in `notes.md`, and pushed incremental Git commits.
- [X] **Backend listens for WebSocket connection** - Installed the `ws` package in `service/package.json` and initialized a `WebSocketServer` in `service/index.js` attached to the Express HTTP server (`httpService`) with ping/pong keep-alive intervals to maintain active client connections.
- [X] **Frontend makes WebSocket connection** - Added a `useEffect` hook in `src/dashboard/Dashboard.jsx` that opens a `WebSocket` connection to `/ws` using `ws://` in local development (proxied to `ws://localhost:4000` in `vite.config.js`) and `wss://` in production, tracking live connection status in the UI.
- [X] **Data sent over WebSocket connection** - Updated the `POST /api/sleep` endpoint in `service/index.js` to call `broadcastActivity(...)` whenever a user logs sleep hours, pushing JSON messages containing the user's name, hours logged, day, and updated weekly average to all connected WebSocket clients.
- [X] **WebSocket data displayed** - Connected incoming WebSocket messages in `src/dashboard/Dashboard.jsx` to update the **Live Friend Activity** feed in real time and automatically refresh the **Dynamic Leaderboard** with friends' latest weekly sleep averages without requiring a page reload.
- [X] **Application is fully functional** - Replaced all placeholder data and mock lists with full-stack functionality: implemented MongoDB-backed friend management (`service/database.js`, `/api/friends`, `/api/users/search`, `/api/leaderboard/:weekId`), a header `FriendsDropdown` component (`src/components/FriendsDropdown.jsx`) with live user lookup, add, and confirmation-modal removal, a friend-powered Sleep Squad overview on `src/home/Home.jsx`, and switchable Midnight, Night Light, and High Contrast themes in `src/App.jsx` and `src/styles.css`.