/**
 * Fetches all play items from the feed, handling pagination and errors.
 * @param {number} [pageSize=100] - Number of items per page.
 * @returns {Promise<Object[]>} Array of play items (may be empty on error).
 */
import fetch from "node-fetch";
import config from "../config.js";

export async function fetchAllPlaysFromFeed(pageSize = 100) {
  try {
    const firstRes = await fetch(config.getFeedUrl(pageSize, 1));
    const firstData = await firstRes.json();
    const pageCount = firstData.pageCount || 1;
    let allPlays = firstData.items ? [...firstData.items] : [];
    for (let page = 2; page <= pageCount; page++) {
      try {
        const res = await fetch(config.getFeedUrl(pageSize, page));
        const data = await res.json();
        const plays = data.items || [];
        allPlays = allPlays.concat(plays);
      } catch (err) {
        console.error(`[fetchAllPlaysFromFeed] Error fetching page ${page}:`, err);
      }
    }
    return allPlays;
  } catch (err) {
    console.error("[fetchAllPlaysFromFeed] Error fetching first page:", err);
    return [];
  }
}
