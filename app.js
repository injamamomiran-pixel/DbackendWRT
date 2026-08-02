const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const routes = require("./routes"); 

const app = express();
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API Routes
app.use("/api", routes);

app.get("/", (req, res) => {
  res.send("WebRTC Voice Server Running...");
});

module.exports = app;