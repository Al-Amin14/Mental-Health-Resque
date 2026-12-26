# Mental Health Resque

**Live app: [mental-health-resque.onrender.com](https://mental-health-resque.onrender.com)**

*The first visit can take up to a minute while the free server wakes up.*

**Mental Health Resque** is a full-stack **MERN** web platform for mental health support. Clients can connect with psychologists, chat with them in real time, submit reports about how they're feeling, share posts with the community and explore well-being activities and resources. An AI companion and a mood journal, powered by Google Gemini, offer support between conversations.

## Screenshots

### AI Companion

Talk to Leaf, an AI companion that replies live.

![AI Companion page with a conversation about exam stress](docs/screenshots/ai-companion.png)

### Mood Journal

Track your mood, get an AI reflection and see patterns over time.

![Mood Journal page with an AI reflection, a 14-day mood view and patterns](docs/screenshots/mood-journal.png)

### Real-Time Chat

Message psychologists and groups, with unread counts for new messages.

![Chat page with a chat list, unread badges and an open conversation](docs/screenshots/chat.png)

*Screenshots use demo accounts and made-up messages.*

## Features

- **AI Companion (Leaf):** supportive chat with live replies in the language you write in; conversations aren't saved by the app
- **Mood Journal:** daily mood entries with optional AI reflections, small steps to try, a 14-day view and pattern insights
- **Guided breathing:** an animated breathing exercise
- **Crisis support card:** shows emergency and helpline options when a message suggests someone may be in danger
- **Authentication:** sign up and sign in with JWT; passwords hashed with bcrypt
- **Two user roles:** **Client** and **Psychologist**
- **Psychologist directory:** browse psychologists and start a conversation
- **Real-time chat** with **Socket.IO**
  - One-to-one chats and group chats (create and rename groups)
  - Live message delivery, with unread counts and new chats moved to the top
  - Only a chat's members can read or send its messages
- **Notifications:** live alerts for new messages
- **Condition reports:** clients submit reports about their mental condition; only approved psychologists can view all reports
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
| AI | Google Gemini API |

## Project Structure

```
├── backend/
│   ├── app.js              # Express server and Socket.IO setup (port 3003)
│   ├── middleware/
│   │   └── handleusers.js  # JWT auth middleware
│   ├── model/              # Mongoose models: user, chat, message, report, post, notification, journal
│   └── routes/             # auth, users, chats, messages, reports, blogs, notifications, ai
├── docs/screenshots/       # Images used in this README
└── frontend/
    └── src/
        ├── components/     # Navbar, sidebar, chat UI, posts, reports, notifications, breathing, support card
        ├── contex/         # Login context
        ├── screens/        # Home, AI Companion, Mood Journal, Activity, Education, Psychologist, Report, Chat, Login, Signup
        ├── utils/          # Chat helpers
        └── config.js       # Backend address
```

## Getting Started

### Prerequisites

- Node.js 20.19+
- MongoDB (local or Atlas)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey), for the AI features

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
GEMINI_API_KEY=your_gemini_api_key
```

| Variable | Required | Purpose |
|----------|----------|---------|
| `Mongo_Url` | Yes | MongoDB connection string |
| `jwt_secret` | Yes | Signs login tokens |
| `GEMINI_API_KEY` | For AI features | Google Gemini API key; keep it on the backend only |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite` |
| `GEMINI_BACKUP_MODEL` | No | Used when the main model is busy; defaults to `gemini-3.1-flash-lite` |
| `CLIENT_URL` | When deployed | Frontend address allowed to use live chat; locally, any `localhost` port works |
| `PORT` | No | Defaults to `3003` |

Never commit `backend/.env`.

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

The frontend calls `http://localhost:3003` by default. To use another backend, set `VITE_API_URL` before building (see `frontend/.env.example`).

## Approving Psychologists

Anyone can sign up as a psychologist, so new ones can't read reports until you approve them. After checking who they are, run this from `backend`:

```bash
node approve.js their@email.com
```

Add `remove` at the end to undo it.

## Deploying to Render

| Part | Live address |
|------|--------------|
| Website | https://mental-health-resque.onrender.com |
| API | https://mental-health-resque-api.onrender.com |

Changes merged into `main` are deployed automatically. To set up your own copy:

[`render.yaml`](render.yaml) sets up the backend and frontend together:

1. In Render, choose **New > Blueprint** and select this repository.
2. Enter `Mongo_Url`, `GEMINI_API_KEY`, `VITE_API_URL` (backend address) and `CLIENT_URL` (frontend address).
3. In MongoDB Atlas, open **Network Access** and add the backend's outbound IP ranges, shown in Render under **Connect > Outbound**.

If Render gives a service a different address from the one you entered, correct the value and redeploy.

## Main API Routes

| Area | Examples |
|------|----------|
| Auth | `POST /singup`, `POST /singin` |
| Users | `GET /usersDetails`, `GET /stats` |
| Chats | `POST /accessChat`, `GET /fetchAllchat`, `POST /createGrouphs`, `PUT /renameGrouph` |
| Messages | `GET /:chatid`, `POST /sendmessage`, `PUT /readchat` |
| Reports | `/reports/submitReport`, `/reports/myReports`, `/reports/totalreports` |
| Posts | `/vlogs/blogspost`, `/vlogs/getblogspost`, `/vlogs/likePost`, `/vlogs/unlikePost` |
| Notifications | `GET /notifying/allnotification` |
| AI | `POST /ai/chat`, `GET` and `POST /ai/journal`, `DELETE /ai/journal/:id`, `POST /ai/insight` |

## Socket.IO Events

The client connects with its login token (`auth: { token }`), and the server places each user in their own private room.

| Event | Direction | Description |
|-------|-----------|-------------|
| `message received` | Server to client | A new message in one of the user's chats |
| `report found` | Server to client | Tells approved psychologists that there is a new report |

## AI and Privacy

- Leaf is an AI, not a therapist. It is instructed not to diagnose or give medicine advice, but it can make mistakes.
- Companion messages, and journal entries saved **with** an AI reflection, are sent to Google Gemini, and Google may review them. Entries saved **without** AI stay in the app's database.
- Pattern insights use only entries that were saved with an AI reflection.
- Crisis detection can miss things and must not be relied on as the only safeguard.

## Disclaimer

This is a student project and doesn't replace professional mental health care. If you're in crisis, contact your local emergency services or a mental health helpline.
