import "dotenv/config";
import express from "express";

import { apiRouter } from "./api/router.js";

const app = express();

app.use(express.json());
app.use("/api", apiRouter);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Minimal error handler to keep API responses JSON-only.
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    // eslint-disable-next-line no-console
    console.error("API error:", err);
    res.status(500).json({ error: "Internal server error" });
  },
);

const port = Number(process.env.PORT ?? "") || 3001;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`RelayCRM backend listening on http://localhost:${port}`);
});
