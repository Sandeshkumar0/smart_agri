import { Router } from "express";
import authRoutes from "./auth.routes.js";
import farmRoutes from "./farm.routes.js";
import frontendRoutes from "./frontend.routes.js";
import scannerRoutes from "./scanner.routes.js";
import weatherRoutes from "./weather.routes.js";
import { initializeDatabase, isUsingPostgres, readDb } from "../config/db.js";

const router = Router();

router.get("/health", async (_req, res) => {
  try {
    await initializeDatabase();
    await readDb();

    const usingPostgres = isUsingPostgres();
    const weatherProviders = {
      openweather: Boolean(process.env.OPENWEATHER_API_KEY),
      weatherbit: Boolean(process.env.WEATHERBIT_API_KEY),
      indianWeather: Boolean(process.env.INDIAN_WEATHER_API_KEY),
    };

    res.json({
      status: "ok",
      service: "smart-agri-api",
      dependencies: {
        database: {
          status: "available",
          mode: usingPostgres ? "postgres" : "json",
        },
        weather: {
          status: Object.values(weatherProviders).some(Boolean) ? "configured" : "not_configured",
          providers: weatherProviders,
        },
        gemini: {
          status: process.env.GEMINI_API_KEY ? "configured" : "not_configured",
        },
      },
    });
  } catch (_error) {
    res.status(503).json({
      status: "degraded",
      service: "smart-agri-api",
      dependencies: {
        database: { status: "unavailable", mode: "unknown" },
        weather: { status: "unknown", providers: {} },
        gemini: { status: "unknown" },
      },
    });
  }
});

router.use("/auth", authRoutes);
router.use("/farm", farmRoutes);
router.use("/frontend", frontendRoutes);
router.use("/scanner", scannerRoutes);
router.use("/weather", weatherRoutes);

export default router;
