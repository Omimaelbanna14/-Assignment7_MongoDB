const express = require("express");
const { connectDB } = require("./config/db");
const collectionRoutes = require("./routes/collection.routes");

const app = express();

app.use(express.json());
app.use(collectionRoutes);

connectDB();

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
