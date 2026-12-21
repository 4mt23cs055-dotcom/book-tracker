// Turns Mongoose / unexpected errors into clean JSON responses
module.exports = (err, _req, res, _next) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: errors[0], errors });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "This book is already on your shelf" });
  }
  if (err.name === "MongooseServerSelectionError" || err.name === "MongoServerSelectionError") {
    return res.status(503).json({ message: "Can't connect to the database. Check MONGO_URI and Atlas Network Access." });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
};
