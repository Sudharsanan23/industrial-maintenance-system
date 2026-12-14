require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const equipmentRoutes = require("./src/routes/equipmentRoutes");
const workOrderRoutes = require("./src/routes/workOrderRoutes");
const { notFound, errorHandler } = require("./src/middleware/errorMiddleware");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Industrial Maintenance API is running" });
});
app.use("/api/equipment", equipmentRoutes);
app.use("/api/work-orders", workOrderRoutes);

app.get("/api/dashboard", async (_req, res, next) => {
  try {
    const Equipment = require("./src/models/Equipment");
    const WorkOrder = require("./src/models/WorkOrder");
    const [equipmentCount, openBreakdowns, openWorkOrders, recentWorkOrders] = await Promise.all([
      Equipment.countDocuments(),
      WorkOrder.countDocuments({ type: "Breakdown", status: { $ne: "Completed" } }),
      WorkOrder.countDocuments({ status: { $ne: "Completed" } }),
      WorkOrder.find().sort({ createdAt: -1 }).limit(5).populate("equipment", "name assetCode")
    ]);
    res.json({ success: true, data: { equipmentCount, openBreakdowns, openWorkOrders, recentWorkOrders } });
  } catch (error) { next(error); }
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`API server running at http://localhost:${PORT}`)))
  .catch((error) => {
    console.error("Could not start API. Check that MongoDB Server is running and MONGODB_URI is correct.");
    const details = `${error.name || "Error"}${error.code ? ` (${error.code})` : ""}`;
    console.error(`Startup failure: ${details}`);
    process.exit(1);
  });
