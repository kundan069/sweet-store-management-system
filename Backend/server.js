const express = require("express");
require("dotenv").config();
const cors = require("cors");
const DB = require("./config/database");
const authRoutes = require("./routes/auth.routes");
const sweetRoutes = require("./routes/sweet.routes");

const app = express();
const PORT = process.env.PORT || 3000;
//const routes = require('./routes');
app.use(express.json());

app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/sweets", sweetRoutes);
app.listen(PORT, async () => {
  try {
    await DB.connect();
    console.log(`Server is running on port ${PORT}`);
  } catch (error) {
    console.error("Database connection failed:", error);
  }
});
