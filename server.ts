import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import fs from "fs";
import Database from "better-sqlite3";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("cinema.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    avatarUrl TEXT,
    subscribers INTEGER DEFAULT 0,
    joinedDate TEXT,
    bio TEXT,
    profession TEXT,
    country TEXT
  );

  CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    title TEXT,
    director TEXT,
    synopsis TEXT,
    trailerUrl TEXT,
    posterUrl TEXT,
    genre TEXT,
    year TEXT,
    rating TEXT,
    language TEXT,
    cast TEXT,
    runtime TEXT,
    isCommunity INTEGER DEFAULT 1,
    views INTEGER DEFAULT 0,
    creatorId TEXT,
    category TEXT,
    type TEXT,
    crew TEXT,
    FOREIGN KEY(creatorId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    videoId TEXT,
    userId TEXT,
    text TEXT,
    timestamp TEXT,
    FOREIGN KEY(videoId) REFERENCES videos(id),
    FOREIGN KEY(userId) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  // Ensure uploads directory exists
  if (!fs.existsSync(path.join(__dirname, "uploads"))) {
    fs.mkdirSync(path.join(__dirname, "uploads"));
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "-" + file.originalname);
    },
  });

  const upload = multer({ storage });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Users
  app.post("/api/users", (req, res) => {
    const { id, name, email, avatarUrl, joinedDate } = req.body;
    try {
      const stmt = db.prepare("INSERT OR IGNORE INTO users (id, name, email, avatarUrl, joinedDate) VALUES (?, ?, ?, ?, ?)");
      stmt.run(id, name, email, avatarUrl, joinedDate);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get("/api/users/:id", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (user) res.json(user);
    else res.status(404).json({ error: "User not found" });
  });

  app.put("/api/users/:id", (req, res) => {
    const { name, email, avatarUrl, bio, profession, country } = req.body;
    try {
      const stmt = db.prepare("UPDATE users SET name = ?, email = ?, avatarUrl = ?, bio = ?, profession = ?, country = ? WHERE id = ?");
      stmt.run(name, email, avatarUrl, bio, profession, country, req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Videos
  app.get("/api/videos", (req, res) => {
    const { language, category, searchQuery } = req.query;
    let query = "SELECT * FROM videos WHERE 1=1";
    const params: any[] = [];

    if (language && language !== "Community") {
      query += " AND language = ?";
      params.push(language);
    }
    if (category) {
      query += " AND category = ?";
      params.push(category);
    }
    if (searchQuery) {
      query += " AND (title LIKE ? OR director LIKE ?)";
      params.push(`%${searchQuery}%`, `%${searchQuery}%`);
    }

    query += " ORDER BY views DESC";
    const videos = db.prepare(query).all(...params);
    res.json(videos);
  });

  app.post("/api/videos", upload.fields([{ name: "poster", maxCount: 1 }, { name: "video", maxCount: 1 }]), (req, res) => {
    const { id, title, director, synopsis, trailerUrl, genre, year, language, cast, runtime, creatorId, category, type, crew } = req.body;
    
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const posterUrl = files?.poster ? `/uploads/${files.poster[0].filename}` : req.body.posterUrl;
    const finalVideoUrl = files?.video ? `/uploads/${files.video[0].filename}` : trailerUrl;

    try {
      const stmt = db.prepare(`
        INSERT INTO videos (id, title, director, synopsis, trailerUrl, posterUrl, genre, year, rating, language, cast, runtime, creatorId, category, type, crew)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(id, title, director, synopsis, finalVideoUrl, posterUrl, genre, year, "New", language, cast, runtime, creatorId, category, type, crew);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post("/api/videos/:id/view", (req, res) => {
    try {
      db.prepare("UPDATE videos SET views = views + 1 WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Comments
  app.get("/api/videos/:id/comments", (req, res) => {
    const comments = db.prepare(`
      SELECT c.*, u.name as userName, u.avatarUrl as userAvatar
      FROM comments c
      JOIN users u ON c.userId = u.id
      WHERE c.videoId = ?
      ORDER BY c.timestamp DESC
    `).all(req.params.id);
    res.json(comments);
  });

  app.post("/api/comments", (req, res) => {
    const { id, videoId, userId, text, timestamp } = req.body;
    try {
      db.prepare("INSERT INTO comments (id, videoId, userId, text, timestamp) VALUES (?, ?, ?, ?, ?)").run(id, videoId, userId, text, timestamp);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
