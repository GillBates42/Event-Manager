import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Die Variable wird _req statt req gennant, um anzuzeigen, dass sie nicht verwendet wird
app.get("/events", (_req, res) => {
  res.json([{ id: 1, title: "Workshop", date: "2025-10-15" }]);
});

app.listen(3000, () => console.log("Backend läuft auf http://localhost:3000/events"));
