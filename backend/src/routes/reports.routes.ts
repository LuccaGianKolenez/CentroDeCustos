import { Router } from "express";
import { csvReport, pdfReport } from "../controllers/reports.controller.js";
const r = Router();
r.get("/csv", csvReport);
r.get("/pdf", pdfReport);
export default r;
