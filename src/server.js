import express from "express";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(express.json());

// ใช้ route admin
app.use("/api/admin", adminRoutes);

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});





