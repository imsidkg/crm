import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import { leadsRouter } from "./leads.js";

export const apiRouter: ExpressRouter = Router();

apiRouter.use("/leads", leadsRouter);

