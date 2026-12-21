require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/DB");

const { issueCsrfToken, requireCsrf } = require("./utils/csrf");

const app = express();
const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

connectDB();

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// CSRF token endpoint — must be before requireCsrf
app.get("/api/auth/csrf", issueCsrfToken);

// Protect all state-changing API requests
app.use(requireCsrf);

app.use("/api/auth", require("./routes/AuthRoutes"));
app.use("/api/users", require("./routes/UserRoutes"));
app.use("/api/listings", require("./routes/ListingRoutes"));
app.use("/api/providers", require("./routes/ProviderProfileRoutes"));
app.use("/api/contact-stats", require("./routes/ContactRoutes"));
app.use("/api/admin", require("./routes/AdminRoutes"));
app.use("/api/trips", require("./routes/TripRoutes"));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
