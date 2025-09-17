import mongoose from "mongoose";
const AnalyticsSchema = new mongoose.Schema({
  url: { type: mongoose.Schema.Types.ObjectId, ref: "Url", required: true },
  device: String,
  browser: String,
  os: String,
  
});

export default mongoose.model("Analytics", AnalyticsSchema);
