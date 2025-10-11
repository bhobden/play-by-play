/**
 * API route for fetching the latest broadcast-style commentaries.
 * @module api/latest
 */
import express from "express";
import { getLatest } from "../memory/index.js";

const router = express.Router();

/**
 * GET /latest - Returns the latest 100 broadcast-style commentaries.
 * @name GET/api/latest
 * @function
 * @returns {string[]} Array of formatted commentary strings.
 */
router.get("/", async (req, res) => {
  try {
    const latestPlays = await getLatest();
    if (!latestPlays.length) {
      return res.status(200).send("No plays in memory.");
    }
    const broadcastStyles = latestPlays.map(p => {
      if (p.commentary && p.commentary.broadcastStyle) {
        const period = p.period ? `Q${p.period}` : "";
        const clock = p.clock || "";
        return `${period} ${clock} - ${p.commentary.broadcastStyle}`.trim();
      }
      return null;
    }).filter(Boolean);
    res.json(broadcastStyles);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing play data.");
  }
});

export default router;
