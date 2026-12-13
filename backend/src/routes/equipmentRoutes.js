const express = require("express");
const Equipment = require("../models/Equipment");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const search = (req.query.search || "").trim();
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
