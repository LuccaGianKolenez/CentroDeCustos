import express from "express";
import cors from "cors";
import morgan from "morgan";
import router from "./router.js";
import { errorHandler, notFound } from "../middlewares/errors.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", router);
app.use(notFound);
app.use(errorHandler);

export default app;
