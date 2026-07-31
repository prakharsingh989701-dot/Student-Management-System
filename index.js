const express = require('express');
const cors = require("cors");
const app = express();
const routes = require('./routes/routes');

app.use(cors());
app.use(express.json());
app.use('/', routes);

// Connect to MongoDB
require('dotenv').config();
const connectDB = require('./config/db');
connectDB(process.env.DATABASEURL);
console.log(process.env.DATABASEURL);

app.set("view engine", "ejs");
app.set("views", "./views");
app.use(express.static("public"));

app.get('/', (req, res) => {
  res.render("index");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});