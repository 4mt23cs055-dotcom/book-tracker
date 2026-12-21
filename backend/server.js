// Local / Render entry point. On Vercel, api/index.js uses app.js directly.
const app = require("./app");
const PORT = process.env.PORT || 5000;

app.connectDB()
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => console.log(`📘 Backend running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
