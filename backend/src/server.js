import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";

import { connectDB } from "./config/db.js";
import routes from "./router.js";
import RateLimiter from "./middleware/RateLimiter.js";

dotenv.config();
const port = process.env.PORT || 3000;
const __dirname = path.resolve();

const app = express();

if (process.env.NODE_ENV === "development") {
  app.use(cors({ origin: "http://localhost:5173" }));
}

app.use(express.json());
app.use(RateLimiter);

app.use((req, res, next) => {
  console.log(`API Being called for ${req.method} ${req.url}`);
  next();
});

app.use("/api", routes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}

connectDB().then(() => {
  app.listen(port, () => {
    console.log("Server is running on port " + port);
  });
});
