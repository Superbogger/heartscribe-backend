# HeartScribe – Backend

The HeartScribe Backend is a RESTful API server built with Node.js and Express. It provides user authentication, guestbook management, entry submission, and WebSocket-based real-time features for interactive event-based applications.

## Features

- User registration and login (JWT authentication)
- CRUD operations for guestbooks
- Guest entry submission with optional file uploads
- Real-time updates using WebSockets
- MongoDB database integration using Mongoose
- File handling with Multer

## Technologies Used

- Node.js
- Express
- MongoDB (via Mongoose)
- TypeScript
- Socket.IO
- Multer
- dotenv

## Project Structure


.<br/>
├── controllers/       # Logic for handling requests <br/>
├── models/            # Mongoose schemas <br/>
├── routes/            # Express route definitions<br/>
├── middleware/        # Custom auth and error middleware <br/>
├── socket/            # Socket.IO setup and events <br/>
├── uploads/           # Uploaded files directory <br/>
├── app.ts             # Express application setup <br/>
├── server.ts          # Entry point <br/>

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/heartscribe-backend.git
cd heartscribe-backend
```
### 2. Install Dependencies
```bash
npm install
```

### 3. Create and adjust a ".env"-file
```bash
e.g
PORT=3001
NODE_ENV=development
JWT_SECRET=mock-secret-for-now
MONGO_URI=mongodb://localhost:27017/heartscribe
```


### 4. Install Dependencies
```bash
npm run dev
or
npm start
```
