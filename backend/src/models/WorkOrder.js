const mongoose = require("mongoose");

const workOrderSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true },
  type: { type: String, enum: ["Preventive", "Breakdown", "Inspection"], required: true },
  priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  assignedTo: { type: String, trim: true, default: "" },
  dueDate: { type: Date, default: null },
  description: { type: String, trim: true, maxlength: 1000, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("WorkOrder", workOrderSchema);
