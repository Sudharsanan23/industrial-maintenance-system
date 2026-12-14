function notFound(req, res, _next) {
  res.status(404).json({ success: false, message: "Route not found." });
}
function redactMongoUri(value) {
  return String(value || "").replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[REDACTED MONGODB URI]");
}
function logError(error) {
  const details = redactMongoUri(error.stack || error.message || "Unknown error");
  console.error(`[${error.name || "Error"}] ${details}`);
}
function errorHandler(error, _req, res, _next) {
  logError(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Malformed JSON request body." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "That asset code already exists." });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ success: false, message: Object.values(error.errors).map(e => e.message).join(", ") });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid record ID." });
  }
  res.status(500).json({ success: false, message: "Internal server error." });
}
module.exports = { notFound, errorHandler };
