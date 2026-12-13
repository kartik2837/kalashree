// import express from "express";
// import {
//   delhiveryWebhook,
// } from "../controllers/webhookController.js";

// const router = express.Router();

// // ============================================================
// // DELHIVERY WEBHOOK
// // POST /api/webhook/delhivery
// // ============================================================

// router.post("/delhivery", delhiveryWebhook);

// export default router;
















// routes/webhookRoutes.js

import express from "express";

import {
  delhiveryWebhook,
} from "../controllers/webhookController.js";

const router = express.Router();

// ============================================================
// DELIVERY ONE / DELHIVERY WEBHOOK
//
// POST:
// http://localhost:5000/api/webhook/delhivery
// ============================================================

router.post(
  "/delhivery",
  delhiveryWebhook
);

export default router;