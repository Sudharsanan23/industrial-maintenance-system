const express = require("express");
const Equipment = require("../models/Equipment");
const router = express.Router();

const equipmentFields = new Set([
  "assetCode",
  "name",
  "category",
  "location",
  "manufacturer",
  "installationDate",
  "status",
  "notes"
]);
const maxSearchLength = 100;

function isRequestBody(body) {
  return body !== null && typeof body === "object" && !Array.isArray(body);
}

function validateEquipmentBody(body, partial = false) {
  if (!isRequestBody(body) || Object.keys(body).length === 0) {
    return "A non-empty JSON object is required.";
  }
  const unknownFields = Object.keys(body).filter(field => !equipmentFields.has(field));
  if (unknownFields.length) return `Unknown equipment field: ${unknownFields[0]}.`;
  if (!partial) {
    const requiredFields = ["assetCode", "name", "category", "location"];
    const missingField = requiredFields.find(field => body[field] === undefined || body[field] === null || body[field] === "");
    if (missingField) return `${missingField} is required.`;
  }
  return null;
}

router.get("/", async (req, res, next) => {
  try {
    const rawSearch = req.query.search === undefined ? "" : req.query.search;
    if (typeof rawSearch !== "string" || rawSearch.length > maxSearchLength) {
      return res.status(400).json({ success: false, message: `Search must be a string of at most ${maxSearchLength} characters.` });
    }
    const search = rawSearch.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = search ? { $or: [
      { name: { $regex: search, $options: "i" } },
      { assetCode: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } }
    ] } : {};
    const records = await Equipment.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: records.length, data: records });
  } catch (error) { next(error); }
});
router.post("/", async (req, res, next) => {
  try {
    const bodyError = validateEquipmentBody(req.body);
    if (bodyError) return res.status(400).json({ success: false, message: bodyError });
    const record = await Equipment.create(req.body);
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const record = await Equipment.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Equipment not found." });
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.put("/:id", async (req, res, next) => {
  try {
    const bodyError = validateEquipmentBody(req.body, true);
    if (bodyError) return res.status(400).json({ success: false, message: bodyError });
    const record = await Equipment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ success: false, message: "Equipment not found." });
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const record = await Equipment.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Equipment not found." });
    await require("../models/WorkOrder").deleteMany({ equipment: record._id });
    res.json({ success: true, message: "Equipment and its work orders deleted." });
  } catch (error) { next(error); }
});
module.exports = router;
