function notFound(req, res, _next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}
function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "That asset code already exists." });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ success: false, message: Object.values(error.errors).map(e => e.message).join(", ") });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid record ID." });
  }
  res.status(error.status || 500).json({ success: false, message: error.message || "Server error" });
}
module.exports = { notFound, errorHandler };
