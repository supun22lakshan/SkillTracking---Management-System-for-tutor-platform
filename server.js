const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const publicDirectory = path.join(__dirname, "public");

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));
app.use(express.static(publicDirectory, { extensions: ["html"] }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "SkillTracking demo is running",
    mode: "portfolio-demo"
  });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(publicDirectory, "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error("Request error:", err);
  res.status(500).json({ success: false, message: "Unexpected server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SkillTracking demo listening on port ${PORT}`);
});