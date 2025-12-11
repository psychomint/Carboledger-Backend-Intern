import express from "express"
import cors from "cors";
import tenateRouter from "./routes/tenantRoutes.js";
import materialRouter from "./routes/materialRoutes.js";

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// API Routes
app.use("/health", (req,res) => {
    res.status(200).send("Server Upp");
});

app.use("/api",tenateRouter);
app.use("/api/materials",materialRouter);

export default app;
