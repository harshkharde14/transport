const cors = require("cors");
require("dotenv").config();

const express = require("express");
const connectDB = require("./db");

const academicYearRoutes = require("./routes/academicYearRoutes");
const schoolRoutes = require("./routes/schoolRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const classRoutes = require("./routes/classRoutes");
const sectionRoutes = require("./routes/sectionRoutes");
const parentRoutes = require("./routes/parentRoutes");
const userRoutes = require("./routes/userRoutes");
const admissionApplicationRoutes = require("./routes/admissionApplicationRoutes");

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// Middleware
app.use(express.json());

// API Routes
app.use("/api", academicYearRoutes);
app.use("/api", schoolRoutes);
app.use("/api", shiftRoutes);
app.use("/api", classRoutes);
app.use("/api", sectionRoutes);
app.use("/parents", parentRoutes);
app.use("/api", userRoutes);
app.use("/api", admissionApplicationRoutes);

// Database Connection and Server
connectDB()
  .then(() => {
    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
  });
