const express = require("express");
const mongoose = require("mongoose");
const WorkOrder = require("../models/WorkOrder");
const Equipment = require("../models/Equipment");
const router = express.Router();

const workOrderStatuses = ["Pending", "In Progress", "Completed"];
const maxSearchLength = 100;

function isRequestBody(body) {
  return body !== null && typeof body === "object" && !Array.isArray(body);
}

router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search === undefined ? "" : req.query.search;
    const status = req.query.status === undefined ? "" : req.query.status;
    if (typeof search !== "string" || search.length > maxSearchLength) {
      return res.status(400).json({ success: false, message: `Search must be a string of at most ${maxSearchLength} characters.` });
    }
    if (typeof status !== "string" || (status && !workOrderStatuses.includes(status))) {
      return res.status(400).json({ success: false, message: "Invalid work-order status filter." });
    }
    const filter = {};
    if (status) filter.status = status;
    let records = await WorkOrder.find(filter).populate("equipment", "name assetCode location").sort({ createdAt: -1 });
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      records = records.filter(w => [w.title, w.type, w.priority, w.assignedTo, w.equipment?.name, w.equipment?.assetCode].some(v => String(v || "").toLowerCase().includes(q)));
    }
    res.json({ success: true, count: records.length, data: records });
  } catch (error) { next(error); }
});
router.post("/", async (req, res, next) => {
  try {
    if (!isRequestBody(req.body) || Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: "A non-empty JSON object is required." });
    }
    if (!mongoose.isValidObjectId(req.body.equipment)) return res.status(400).json({ success: false, message: "Select valid equipment." });
    const exists = await Equipment.exists({ _id: req.body.equipment });
    if (!exists) return res.status(404).json({ success: false, message: "Selected equipment not found." });
    const record = await WorkOrder.create(req.body);
    await record.populate("equipment", "name assetCode location");
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const record = await WorkOrder.findById(req.params.id).populate("equipment", "name assetCode location");
    if (!record) return res.status(404).json({ success: false, message: "Work order not found." });
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.put("/:id", async (req, res, next) => {
  try {
    if (!isRequestBody(req.body) || Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: "A non-empty JSON object is required." });
    }
    if (req.body.equipment !== undefined) {
      if (!mongoose.isValidObjectId(req.body.equipment)) {
        return res.status(400).json({ success: false, message: "Select valid equipment." });
      }
      const exists = await Equipment.exists({ _id: req.body.equipment });
      if (!exists) return res.status(404).json({ success: false, message: "Selected equipment not found." });
    }
    const record = await WorkOrder.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("equipment", "name assetCode location");
    if (!record) return res.status(404).json({ success: false, message: "Work order not found." });
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const record = await WorkOrder.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Work order not found." });
    res.json({ success: true, message: "Work order deleted." });
  } catch (error) { next(error); }
});
module.exports = router;
