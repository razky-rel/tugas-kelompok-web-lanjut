const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/log_konser_db")
  .then(() => console.log("MongoDB Connected for Event Logging!"))
  .catch(err => console.error("MongoDB Connection Error:", err));

const Log = mongoose.model("Log", {
  message: String,
  time: { type: Date, default: Date.now }
});

module.exports = Log;