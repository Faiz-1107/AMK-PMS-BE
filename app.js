
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv"); //Check if this is unnecessary
const connectDB = require("./config/db");
const userRoutes = require("./Routes/userRoutes");

dotenv.config();
const app = express();

connectDB(process.env.MONGO_URI);

app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);


module.exports = app;
