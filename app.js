import express from "express"
import cors from "cors";

// import routes from "./routes/index.js";

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// API Routes
app.use("/health", (req,res) => {
    res.status(200).send("Server Upp");
});

export default app;
