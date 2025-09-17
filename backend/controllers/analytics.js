// controllers/analyticsController.js
import Analytics from "../models/analytics.js";
import Url from "../models/url.js";

const getUrlAnalytics = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ short_url: shortCode });

    if (!url) {
      return res.status(404).json({ error: "URL not found" });
    }

    // Only allow owner to view
    if (url.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const analytics = await Analytics.find({ url: url._id })
      .sort({ _id: -1 });

    res.json({
      status: "success",
      clicks: url.clicks,   // ✅ send total clicks directly
      data: analytics
    });
  } catch (err) {
    console.error("Error fetching analytics:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export default getUrlAnalytics;
