// index.js
import express from "express";
import fs from "fs";

const app = express();
app.use(express.json());

let keys = JSON.parse(fs.readFileSync("keys.json", "utf8"));

// Check key and bind it
app.get("/verify", (req, res) => {
  const key = req.query.key;
  const robloxId = req.query.robloxId;

  if (!key || !robloxId)
    return res.json({ valid: false, reason: "Missing key or Roblox ID" });

  const entry = keys[key];
  if (!entry) return res.json({ valid: false, reason: "Key not found" });

  // Expiry check
  if (entry.expireAt && Date.now() > entry.expireAt)
    return res.json({ valid: false, reason: "Key expired" });

  // Bind key
  if (!entry.owner) {
    entry.owner = robloxId;
    fs.writeFileSync("keys.json", JSON.stringify(keys, null, 2));
    return res.json({ valid: true, message: "Key bound to new user" });
  }

  // Verify owner
  if (entry.owner !== robloxId)
    return res.json({ valid: false, reason: "Key used by another player" });

  res.json({ valid: true, message: "Key valid for this player" });
});

// Generate new key
app.post("/generate", (req, res) => {
  const { key, days } = req.body;
  const expireAt = days ? Date.now() + days * 86400000 : null;

  keys[key] = { expireAt, owner: null };
  fs.writeFileSync("keys.json", JSON.stringify(keys, null, 2));

  res.json({ created: true, key });
});

app.listen(10000, () => console.log("✅ Key system running on port 10000"));
