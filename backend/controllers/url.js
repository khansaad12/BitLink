import { nanoid } from "nanoid";
import { UAParser } from "ua-parser-js";
import Analytics from "../models/analytics.js";
import Url from "../models/url.js";
import QRCode from "qrcode";
const createUrl = async (req, res) => {
    const { url } = req.body;
    // 1. Validate input
    if (!url || typeof url !== "string") {
        return res.status(400).json({ status: "error", message: "A valid URL is required." });
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
        normalizedUrl = `http://${normalizedUrl}`;
    }
    const shortId = nanoid(8);
    const shortUrl = `${req.protocol}://${req.get("host")}/${shortId}`;

    // Generate QR code
    let qrCodeDataUrl;
    try {
        qrCodeDataUrl = await QRCode.toDataURL(shortUrl);
    } catch (err) {
        console.error("QR Code generation error:", err);
        // Continue even if QR code generation fails
        qrCodeDataUrl = null;
    }


    const myurl = new Url({
        full_url: normalizedUrl,
        short_url: shortId,
        qr_code: qrCodeDataUrl // Store QR code data URL if needed
    })
    if(req.user){
        console.log(req.user.name)
        myurl.user = req.user._id
    }
    await myurl.save();
    res.json({
        status: "success",
        message: "Short URL created successfully.",
        short_url: shortUrl,
        original_url: normalizedUrl,
        qr_code: qrCodeDataUrl
    })
}

const getShortUrl = async (req, res) => {
  const { id } = req.params;
  const checkurl = await Url.findOneAndUpdate(
    { short_url: id },
    { $inc: { clicks: 1 } } // ✅ still increment total clicks
  );

  if (checkurl) {
    try {
      // 1. Detect Device & Browser
      const parser = new UAParser(req.headers["user-agent"]);

    const deviceType = parser.getDevice().type || "desktop";
const browser = parser.getBrowser().name || "Unknown";
const os = parser.getOS().name || "Unknown";

      // 2. Save UNIQUE Analytics (per device+browser+os)
      await Analytics.findOneAndUpdate(
        {
          url: checkurl._id,
          device: deviceType,
          browser,
          os
        },
        {}, // nothing to update
        { upsert: true, new: true } // insert if not exists
      );
    } catch (err) {
      console.error("Analytics error:", err);
    }

    return res.redirect(checkurl.full_url);
  } else {
    res.status(404).json({ msg: "page not found" });
  }
};


const getUserUrls = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ status: "error", message: "Unauthorized" });
  }

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const urls = await Url.find({ user: req.user._id }).sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    const total = await Url.countDocuments({ user: req.user._id });
    res.json({
            status: "success",
            data:urls,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
  } catch (err) {
    console.error("Error fetching user URLs:", err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

const createCustomUrl = async (req, res) => {
    try {
        const { url, customSlug } = req.body;
        
        // Validate URL
        if (!url) {
            return res.status(400).json({ error: "URL is required" });
        }
        
        // Normalize URL
        let normalizedUrl = url.trim();
        if (!/^https?:\/\//i.test(normalizedUrl)) {
            normalizedUrl = `https://${normalizedUrl}`;
        }
        
        // Check if custom slug is provided and available
        let shortId;
        if (customSlug) {
            const existingUrl = await Url.findOne({ short_url: customSlug });
            if (existingUrl) {
                return res.status(400).json({ error: "Custom URL is already taken" });
            }
            shortId = customSlug;
        } else {
            shortId = nanoid(8);
        }
        
        // Generate short URL
        const shortUrl = `${req.protocol}://${req.get("host")}/${shortId}`;
        
        // Generate QR code
        const qrCodeDataUrl = await QRCode.toDataURL(shortUrl);
        
        // Create and save URL
        const myurl = new Url({
            full_url: normalizedUrl,
            short_url: shortId,
            qr_code: qrCodeDataUrl,
            user:req.user._id
        });
        
        await myurl.save();
        
        res.json({
            status: "success",
            short_url: shortUrl,
            original_url: normalizedUrl,
            qr_code: qrCodeDataUrl,
            is_custom: !!customSlug
        });
        
    } catch (error) {
        console.error("Error creating short URL:", error);
        res.status(500).json({ error: "Server error" });
    }
};

// Delete a URL by short code
const deleteUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;
        
        // Find the URL
        const url = await Url.findOne({ short_url: shortCode });
        
        // Check if URL exists
        if (!url) {
            return res.status(404).json({ error: "URL not found" });
        }
        
        // Check if user owns the URL
        if (req.user && url.user && url.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Not authorized to delete this URL" });
        }
        
        // Delete the URL
        await Url.findByIdAndDelete(url._id);
        
        res.json({ 
            status: "success", 
            message: "URL deleted successfully" 
        });
        
    } catch (error) {
        console.error("Error deleting URL:", error);
        res.status(500).json({ error: "Server error" });
    }
};
export default { createUrl, getShortUrl, getUserUrls, createCustomUrl, deleteUrl };