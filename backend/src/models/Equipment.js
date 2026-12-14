const mongoose = require("mongoose");

const equipmentSchema = new mongoose.Schema({
  assetCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
    minlength: 2,
    maxlength: 30,
    match: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/
  },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  manufacturer: { type: String, trim: true, default: "" },
  installationDate: { type: Date, default: null },
  status: { type: String, enum: ["Operational", "Under Maintenance", "Out of Service"], default: "Operational" },
  notes: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Equipment", equipmentSchema);
