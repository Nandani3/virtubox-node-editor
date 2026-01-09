# Notes App

A modern, full-stack Note Taking application built with Node.js, Express, and Vanilla JavaScript. This project demonstrates a complete CRUD application with authentication, secure data handling, and a responsive, animated user interface.

## 🚀 Features

-   **User Authentication**: Secure Sign Up and Login using JWT (JSON Web Tokens) and bcrypt for password hashing.
-   **Create Notes**: Add new notes with titles and content.
-   **Read Notes**: View all your notes in a responsive Grid or List view.
-   **Update Notes**: Edit existing notes seamlessly with a modal interface.
-   **Delete Notes**: Remove unwanted notes with confirmation and smooth animations.
-   **Modern UI/UX**:
    -   Glassmorphism effects and colorful gradients.
    -   Smooth animations for all interactions (pop-ins, slide-ups, fade-outs).
    -   Responsive design for all device sizes.
    -   Dynamic view switching (Grid/List).

## 🛠️ Tech Stack

### Backend
-   **Node.js**: Runtime environment.
-   **Express.js**: Web framework for handling API routes and middleware.
-   **NeDB**: Embedded persistent database (similar API to MongoDB) for storing users and items locally.
-   **JSON Web Token (JWT)**: For secure stateless authentication.
-   **Bcryptjs**: For hashing passwords before storage.

### Frontend
-   **HTML5**: Semantic markup.
-   **CSS3**: Custom styling with CSS Variables, Flexbox, Grid, and Keyframe animations.
-   **JavaScript (Vanilla)**: DOM manipulation, Fetch API for backend communication, and state management.
-   **FontAwesome**: For UI icons.

## 📂 Project Structure

```
virtubox-assessment/
├── data/               # Database files (users.db, items.db)
├── public/             # Frontend assets
│   ├── index.html      # Main entry point
│   ├── style.css       # All styles and animations
│   └── client.js       # Frontend logic and API calls
├── src/                # Backend source code
│   ├── middleware/     # Auth middleware
│   ├── routes/         # API routes (auth.js, items.js)
│   ├── storage/        # Database initialization
│   ├── utils/          # Helpers (validation, errors)
│   ├── app.js          # Express app setup
│   └── server.js       # Server entry point
├── package.json        # Dependencies and scripts
└── README.md           # Project documentation
```

## 🔧 How It Works

1.  **Authentication Flow**:
    -   User signs up; password is hashed and saved to `data/users.db`.
    -   On login, server verifies credentials and issues a JWT.
    -   The JWT is stored in `localStorage` on the client and sent in the `Authorization` header for subsequent requests.

2.  **Data Management**:
    -   Notes are linked to the logged-in user's ID.
    -   The backend ensures users can only access and modify their own notes.

3.  **Frontend Interactivity**:
    -   `client.js` handles all UI events and communicates with the REST API.
    -   The UI updates dynamically without page reloads (SPA-like feel).

## 🏃‍♂️ Running the Project

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Server**:
    ```bash
    npm start
    ```
    The server will start on port 3000 (or 3001 if 3000 is busy).

3.  **Open in Browser**:
    Visit `http://localhost:3000` (or the port shown in the terminal).

## 📝 License

This project is created for the VirtuBox Assessment.
