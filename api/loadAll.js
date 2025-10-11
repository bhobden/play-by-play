import express from "express";
import { loadAllPlaysAndCommentary } from "../utils/backgroundLoader.js";

const router = express.Router();

// GET /load-all - Triggers loading all plays and commentary
router.get("/", async (req, res) => {
  try {
    await loadAllPlaysAndCommentary();
    res.send("All plays loaded and commentary generated.");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading all plays.");
  }
});

export default router;
