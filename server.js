require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const app = express();
const PORT = process.env.PORT || 5000;
const DB_NAME = process.env.DB_NAME || "malaysiaScholarship";
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",").map(x => x.trim()) : "*" }));
app.use(express.json({ limit: "1mb" }));
let client, db;
app.get("/", (_req,res) => res.json({ name:"Malaysia Scholarship API", status:"running" }));
app.get("/api/health", (_req,res) => res.json({ status: db ? "connected" : "not-connected", database: DB_NAME }));
const collection = () => db.collection("scholarships");
app.get("/api/scholarships", async (_req,res) => {
  try { res.json(await collection().find({}).sort({createdAt:-1}).toArray()); }
  catch(e) { console.error(e.message); res.status(500).json({error:"Could not fetch scholarships."}); }
});
app.post("/api/scholarships", async (req,res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return res.status(400).json({error:"Send scholarship JSON."});
    const doc = {...req.body, createdAt:new Date(), updatedAt:new Date()};
    const result = await collection().insertOne(doc);
    res.status(201).json({...doc, _id:result.insertedId});
  } catch(e) { console.error(e.message); res.status(500).json({error:"Could not create scholarship."}); }
});
app.put("/api/scholarships/:id", async (req,res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({error:"Invalid ID."});
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return res.status(400).json({error:"Send updated fields as JSON."});
    const {_id,createdAt,...fields} = req.body;
    const result = await collection().findOneAndUpdate({_id:new ObjectId(req.params.id)},{$set:{...fields,updatedAt:new Date()}},{returnDocument:"after"});
    if (!result) return res.status(404).json({error:"Scholarship not found."});
    res.json(result);
  } catch(e) { console.error(e.message); res.status(500).json({error:"Could not update scholarship."}); }
});
app.delete("/api/scholarships/:id", async (req,res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) return res.status(400).json({error:"Invalid ID."});
    const result = await collection().deleteOne({_id:new ObjectId(req.params.id)});
    if (!result.deletedCount) return res.status(404).json({error:"Scholarship not found."});
    res.json({success:true});
  } catch(e) { console.error(e.message); res.status(500).json({error:"Could not delete scholarship."}); }
});
async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("Missing MONGODB_URI. Create a .env file in the project root and set your MongoDB connection string.");
    process.exit(1);
  }
  if (/\\?<?db_password>?/i.test(process.env.MONGODB_URI)) {
    console.error("MONGODB_URI still contains the <db_password> placeholder. Replace it in your local .env with your MongoDB database user's URL-encoded password.");
    process.exit(1);
  }
  try {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);
    await collection().createIndex({title:1});
    app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}; MongoDB database: ${DB_NAME}`));
  } catch(e) { console.error("Startup failed:",e.message); process.exit(1); }
}
process.on("SIGINT", async () => { if(client) await client.close(); process.exit(0); });
start();
