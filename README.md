# Mental Health Resque

**Mental Health Resque** is a full-stack **MERN** web platform for mental health support. Clients can connect with psychologists, chat with them in real time, submit reports about how they're feeling, share posts with the community and explore well-being activities and resources.

## Features

- **Authentication:** sign up and sign in with JWT; passwords hashed with bcrypt
- **Two user roles:** **Client** and **Psychologist**
- **Psychologist directory:** browse psychologists and start a conversation
- **Real-time chat** with **Socket.IO**
  - One-to-one chats and group chats (create and rename groups)
  - Live message delivery
- **Notifications:** real-time message notifications with read/unread status
- **Condition reports:** clients submit reports about their mental condition; psychologists can view all reports
- **Community posts (vlogs):** write posts and like or unlike them; view your own posts
- **Well-being activities:** meditation, self-care, breathing exercises, journaling, healthy recipes and exercise tips
- **Education / resources hub**
- Responsive UI with Tailwind CSS and toast notifications

## Tech Stack

| Part | Technology |
|------|------------|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS, React Icons, React Toastify, socket.io-client |
| Backend | Node.js, Express 4, Socket.IO |
| Database | MongoDB + Mongoose |
| Auth | JWT, bcrypt |

## Project Structure

```
├── backend/
│   ├── app.js              # Express server and Socket.IO setup (port 3003)
│   ├── middleware/
│   │   └── handleusers.js  # JWT auth middleware
│   ├── model/              # Mongoose models: user, chat, message, report, post, notification
│   └── routes/             # auth, users, chats, messages, reports, blogs, notifications
└── frontend/
    └── src/
        ├── components/     # Navbar, sidebar, chat UI, posts, reports, notifications
        ├── contex/         # Login context
        └── screens/        # Home, Activity, Education, Psychologist, Report, Chat, Login, Signup
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone

```bash
git clone https://github.com/Al-Amin14/Mental-Health-Resque.git
cd Mental-Health-Resque
```

### 2. Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
Mongo_Url=your_mongodb_connection_string
jwt_secret=your_jwt_secret
```

Start the server:

```bash
node app.js
```

The API and Socket.IO server run on `http://localhost:3003`.

### 3. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Main API Routes

| Area | Examples |
|------|----------|
| Auth | `POST /singup`, `POST /singin` |
| Users | `GET /usersDetails` |
| Chats | `POST /accessChat`, `GET /fetchAllchat`, `POST /createGrouphs`, `PUT /renameGrouph` |
| Messages | `GET /:chatid`, message send routes |
| Reports | `/reports/submitReport`, `/reports/myReports`, `/reports/totalreports` |
| Posts | `/vlogs/blogspost`, `/vlogs/getblogspost`, `/vlogs/likePost`, `/vlogs/unlikePost` |
| Notifications | `/notifying/createNotification`, `/notifying/allnotificationMy`, `/notifying/updatenotification` |

## Socket.IO Events

| Event | Description |
|-------|-------------|
| `setup` | Join the user's personal room |
| `join chat` | Join a chat room |
| `new message` | Send a message to the other chat members |

## Disclaimer

This is a student project and doesn't replace professional mental health care. If you're in crisis, contact your local emergency services or a mental health helpline.
