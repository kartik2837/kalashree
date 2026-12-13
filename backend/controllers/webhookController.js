// // controllers/webhookController.js

// import Order from "../models/Order.js";

// // ============================================================
// // DELHIVERY WEBHOOK
// // ============================================================

// export const delhiveryWebhook = async (req, res) => {
//   try {
//     console.log("\n");
//     console.log("=================================================");
//     console.log("📦 DELHIVERY WEBHOOK RECEIVED");
//     console.log("=================================================");

//     console.log("📌 METHOD:", req.method);
//     console.log("📌 URL:", req.originalUrl);

//     console.log("📌 HEADERS:");
//     console.log(JSON.stringify(req.headers, null, 2));

//     console.log("📌 BODY:");
//     console.log(JSON.stringify(req.body, null, 2));

//     // ========================================================
//     // BODY
//     // ========================================================

//     const data = req.body || {};

//     // ========================================================
//     // EXTRACT AWB
//     // Delhivery payload ke possible fields
//     // ========================================================

//     const awb =
//       data.awb ||
//       data.AWB ||
//       data.waybill ||
//       data.Waybill ||
//       data.waybill_number ||
//       data.awb_number ||
//       data.shipment?.awb ||
//       data.shipment?.AWB ||
//       data.shipment?.waybill ||
//       data.shipment?.waybill_number ||
//       data.package?.awb ||
//       data.package?.waybill ||
//       null;

//     // ========================================================
//     // EXTRACT STATUS
//     // ========================================================

//     const status =
//       data.status ||
//       data.Status ||
//       data.status_description ||
//       data.StatusDescription ||
//       data.shipment_status ||
//       data.shipmentStatus ||
//       data.shipment?.status ||
//       data.shipment?.Status ||
//       data.shipment?.status_description ||
//       data.scan?.status ||
//       data.scan?.Status ||
//       null;

//     // ========================================================
//     // EXTRACT STATUS TYPE
//     // ========================================================

//     const statusType =
//       data.status_type ||
//       data.statusType ||
//       data.StatusType ||
//       data.shipment?.status_type ||
//       data.shipment?.statusType ||
//       data.scan?.status_type ||
//       data.scan?.statusType ||
//       "";

//     // ========================================================
//     // EXTRACT STATUS LOCATION
//     // ========================================================

//     const location =
//       data.location ||
//       data.Location ||
//       data.scan_location ||
//       data.scanLocation ||
//       data.shipment?.location ||
//       data.scan?.location ||
//       "";

//     // ========================================================
//     // EXTRACT DATE/TIME
//     // ========================================================

//     const scanDate =
//       data.scan_date ||
//       data.scanDate ||
//       data.timestamp ||
//       data.date ||
//       data.shipment?.scan_date ||
//       data.shipment?.timestamp ||
//       null;

//     console.log("-------------------------------------------------");
//     console.log("📦 AWB:", awb);
//     console.log("📊 STATUS:", status);
//     console.log("🏷️ STATUS TYPE:", statusType);
//     console.log("📍 LOCATION:", location);
//     console.log("🕒 DATE:", scanDate);
//     console.log("-------------------------------------------------");

//     // ========================================================
//     // AWB VALIDATION
//     // ========================================================

//     if (!awb) {
//       console.log("❌ AWB NOT FOUND");

//       return res.status(200).json({
//         success: false,
//         message: "AWB not found",
//       });
//     }

//     // ========================================================
//     // STATUS VALIDATION
//     // ========================================================

//     if (!status) {
//       console.log("⚠️ STATUS NOT FOUND");

//       return res.status(200).json({
//         success: false,
//         message: "Status not found",
//         awb,
//       });
//     }

//     // ========================================================
//     // FIND ORDER
//     // ========================================================

//     const order = await Order.findOne({
//       awbNumber: String(awb),
//     });

//     if (!order) {
//       console.log("❌ ORDER NOT FOUND");
//       console.log("AWB:", awb);

//       // Delhivery ko 200 response dena better hai
//       // taaki unnecessary retry na ho
//       return res.status(200).json({
//         success: false,
//         message: "Order not found for AWB",
//         awb: String(awb),
//       });
//     }

//     console.log("✅ ORDER FOUND");
//     console.log("Order ID:", order.orderId);

//     // ========================================================
//     // NORMALIZE STATUS
//     // ========================================================

//     const normalizedStatus = String(status)
//       .trim()
//       .toLowerCase()
//       .replace(/_/g, " ")
//       .replace(/-/g, " ");

//     const normalizedStatusType = String(statusType)
//       .trim()
//       .toUpperCase();

//     console.log("Normalized Status:", normalizedStatus);
//     console.log("Normalized Status Type:", normalizedStatusType);

//     // ========================================================
//     // CURRENT STATUS
//     // ========================================================

//     let shipmentStatus = order.shipmentStatus;
//     let orderStatus = order.orderStatus;

//     // ========================================================
//     // FORWARD SHIPMENT
//     // UD = Shipment update
//     // ========================================================

//     if (normalizedStatusType === "UD") {
//       switch (normalizedStatus) {
//         case "manifested":
//           shipmentStatus = "pending";
//           break;

//         case "not picked":
//         case "not_picked":
//           shipmentStatus = "pending";
//           break;

//         case "in transit":
//         case "intransit":
//           shipmentStatus = "in_transit";
//           break;

//         case "pending":
//           shipmentStatus = "pending";
//           break;

//         case "dispatched":
//           shipmentStatus = "out_for_delivery";
//           break;

//         case "delivered":
//           shipmentStatus = "delivered";
//           orderStatus = "delivered";
//           break;

//         default:
//           console.log(
//             "⚠️ Unknown UD status:",
//             normalizedStatus
//           );
//           break;
//       }
//     }

//     // ========================================================
//     // DELIVERED
//     // DL
//     // ========================================================

//     if (normalizedStatusType === "DL") {
//       if (normalizedStatus === "delivered") {
//         shipmentStatus = "delivered";
//         orderStatus = "delivered";
//       }

//       // RTO
//       else if (normalizedStatus === "rto") {
//         shipmentStatus = "cancelled";
//         orderStatus = "cancelled";
//       }

//       // DTO - reverse shipment
//       else if (normalizedStatus === "dto") {
//         shipmentStatus = "delivered";
//       }
//     }

//     // ========================================================
//     // RETURN SHIPMENT
//     // RT
//     // ========================================================

//     if (normalizedStatusType === "RT") {
//       switch (normalizedStatus) {
//         case "in transit":
//           shipmentStatus = "in_transit";
//           break;

//         case "pending":
//           shipmentStatus = "pending";
//           break;

//         case "dispatched":
//           shipmentStatus = "out_for_delivery";
//           break;

//         case "rto":
//           shipmentStatus = "cancelled";
//           orderStatus = "cancelled";
//           break;

//         default:
//           console.log(
//             "⚠️ Unknown RT status:",
//             normalizedStatus
//           );
//           break;
//       }
//     }

//     // ========================================================
//     // REVERSE PICKUP
//     // PP / PU / CN
//     // ========================================================

//     if (normalizedStatusType === "PP") {
//       switch (normalizedStatus) {
//         case "open":
//           shipmentStatus = "pending";
//           break;

//         case "scheduled":
//           shipmentStatus = "pending";
//           break;

//         case "dispatched":
//           shipmentStatus = "out_for_delivery";
//           break;

//         default:
//           break;
//       }
//     }

//     if (normalizedStatusType === "PU") {
//       switch (normalizedStatus) {
//         case "in transit":
//           shipmentStatus = "in_transit";
//           break;

//         case "pending":
//           shipmentStatus = "pending";
//           break;

//         case "dispatched":
//           shipmentStatus = "out_for_delivery";
//           break;

//         default:
//           break;
//       }
//     }

//     if (normalizedStatusType === "CN") {
//       if (
//         normalizedStatus === "canceled" ||
//         normalizedStatus === "cancelled"
//       ) {
//         shipmentStatus = "cancelled";
//         orderStatus = "cancelled";
//       }

//       if (normalizedStatus === "closed") {
//         shipmentStatus = "cancelled";
//         orderStatus = "cancelled";
//       }
//     }

//     // ========================================================
//     // SAFETY: DELIVERED ALWAYS DELIVERED
//     // ========================================================

//     if (normalizedStatus === "delivered") {
//       shipmentStatus = "delivered";
//       orderStatus = "delivered";
//     }

//     // ========================================================
//     // SAVE WEBHOOK INFORMATION
//     // ========================================================

//     const webhookNote =
//       ` | Delhivery Webhook: ${normalizedStatusType || "N/A"} - ${status}` +
//       `${location ? ` @ ${location}` : ""}` +
//       `${scanDate ? ` (${scanDate})` : ""}`;

//     order.adminNotes =
//       `${order.adminNotes || ""}${webhookNote}`.trim();

//     // ========================================================
//     // UPDATE ORDER
//     // ========================================================

//     order.shipmentStatus = shipmentStatus;
//     order.orderStatus = orderStatus;

//     await order.save();

//     // ========================================================
//     // SUCCESS LOG
//     // ========================================================

//     console.log("\n");
//     console.log("=================================================");
//     console.log("✅ DELHIVERY WEBHOOK PROCESSED");
//     console.log("=================================================");
//     console.log("Order ID:", order.orderId);
//     console.log("AWB:", order.awbNumber);
//     console.log("Status:", status);
//     console.log("Status Type:", statusType);
//     console.log("Shipment Status:", order.shipmentStatus);
//     console.log("Order Status:", order.orderStatus);
//     console.log("=================================================");
//     console.log("\n");

//     // ========================================================
//     // RESPONSE
//     // ========================================================

//     return res.status(200).json({
//       success: true,
//       message: "Delhivery webhook processed successfully",

//       orderId: order.orderId,

//       awb: order.awbNumber,

//       delhiveryStatus: status,

//       statusType: statusType,

//       shipmentStatus: order.shipmentStatus,

//       orderStatus: order.orderStatus,
//     });

//   } catch (error) {
//     console.error("\n");
//     console.error("=================================================");
//     console.error("❌ DELHIVERY WEBHOOK ERROR");
//     console.error("=================================================");
//     console.error(error);
//     console.error("=================================================");

//     return res.status(500).json({
//       success: false,
//       message: "Webhook processing failed",
//       error: error.message,
//     });
//   }
// };













// controllers/webhookController.js

import Order from "../models/Order.js";

// ============================================================
// HELPERS
// ============================================================

const safeString = (value, fallback = "") => {
  if (value === null || value === undefined) {
    return fallback;
  }

  return String(value).trim();
};

// ============================================================
// EXTRACT AWB
// Delivery One / Delhivery payload ke different formats
// ============================================================

const extractAWB = (payload = {}) => {
  return (
    payload.awb ||
    payload.awb_number ||
    payload.waybill ||
    payload.wbn ||
    payload.waybill_number ||
    payload.shipment_id ||
    payload.shipmentId ||
    payload.tracking_number ||
    payload.trackingNumber ||
    payload?.shipment?.awb ||
    payload?.shipment?.waybill ||
    payload?.shipment?.awb_number ||
    payload?.data?.awb ||
    payload?.data?.awb_number ||
    payload?.data?.waybill ||
    payload?.data?.waybill_number ||
    payload?.data?.shipment_id ||
    null
  );
};

// ============================================================
// EXTRACT STATUS
// ============================================================

const extractStatus = (payload = {}) => {
  return (
    payload.status ||
    payload.shipment_status ||
    payload.shipmentStatus ||
    payload.current_status ||
    payload.currentStatus ||
    payload.status_type ||
    payload.statusType ||
    payload.state ||
    payload.event ||
    payload.event_type ||
    payload.eventType ||
    payload?.shipment?.status ||
    payload?.shipment?.shipment_status ||
    payload?.data?.status ||
    payload?.data?.shipment_status ||
    payload?.data?.current_status ||
    payload?.data?.state ||
    null
  );
};

// ============================================================
// EXTRACT STATUS DATE
// ============================================================

const extractStatusDate = (payload = {}) => {
  return (
    payload.status_date ||
    payload.statusDate ||
    payload.updated_at ||
    payload.updatedAt ||
    payload.timestamp ||
    payload.event_time ||
    payload.eventTime ||
    payload?.shipment?.status_date ||
    payload?.data?.status_date ||
    new Date().toISOString()
  );
};

// ============================================================
// EXTRACT DETAILS / REMARK
// ============================================================

const extractDetails = (payload = {}) => {
  return (
    payload.details ||
    payload.remarks ||
    payload.remark ||
    payload.reason ||
    payload.description ||
    payload.message ||
    payload.status_detail ||
    payload.statusDetail ||
    payload?.shipment?.remarks ||
    payload?.shipment?.description ||
    payload?.data?.remarks ||
    payload?.data?.reason ||
    ""
  );
};

// ============================================================
// NORMALIZE DELIVERY STATUS
// ============================================================

const normalizeStatus = (status) => {
  if (!status) {
    return null;
  }

  const original = String(status).trim();

  const normalized = original
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // ==========================================================
  // DELIVERY ONE / DELHIVERY COMMON STATUSES
  // ==========================================================

  const statusMap = {
    // Pending
    pending: "pending",
    created: "pending",
    manifest: "pending",
    manifested: "pending",
    booked: "pending",

    // Packed
    packed: "packed",
    ready: "packed",
    ready_to_ship: "packed",
    "ready to ship": "packed",

    // Pickup
    pickup: "picked",
    picked: "picked",
    "picked up": "picked",
    pickedup: "picked",
    "pickup done": "picked",
    "shipment picked up": "picked",
    "shipment picked": "picked",

    // Transit
    transit: "in_transit",
    "in transit": "in_transit",
    intransit: "in_transit",
    dispatched: "in_transit",
    shipped: "in_transit",
    "shipment dispatched": "in_transit",
    "shipment in transit": "in_transit",
    "in transit to destination": "in_transit",

    // Out for delivery
    "out for delivery": "out_for_delivery",
    outfordelivery: "out_for_delivery",
    ofd: "out_for_delivery",
    "out-for-delivery": "out_for_delivery",

    // Delivered
    delivered: "delivered",
    delivery: "delivered",
    "delivery completed": "delivered",
    "shipment delivered": "delivered",
    "successfully delivered": "delivered",

    // Cancel
    cancelled: "cancelled",
    canceled: "cancelled",
    cancel: "cancelled",
    "shipment cancelled": "cancelled",
    "shipment canceled": "cancelled",

    // RTO
    rto: "cancelled",
    "rto initiated": "cancelled",
    "rto delivered": "cancelled",
    "return to origin": "cancelled",

    // Pickup failed
    "pickup failed": "cancelled",
    "pickup cancelled": "cancelled",
    "pickup canceled": "cancelled",
  };

  if (statusMap[normalized]) {
    return statusMap[normalized];
  }

  // ==========================================================
  // PARTIAL STATUS MATCH
  // ==========================================================

  if (
    normalized.includes("out for delivery") ||
    normalized.includes("outfordelivery")
  ) {
    return "out_for_delivery";
  }

  if (
    normalized.includes("deliver") &&
    !normalized.includes("failed")
  ) {
    return "delivered";
  }

  if (
    normalized.includes("picked") ||
    normalized.includes("pickup done")
  ) {
    return "picked";
  }

  if (
    normalized.includes("transit") ||
    normalized.includes("dispatched") ||
    normalized.includes("shipped")
  ) {
    return "in_transit";
  }

  if (
    normalized.includes("cancel") ||
    normalized.includes("rto")
  ) {
    return "cancelled";
  }

  if (
    normalized.includes("pack") ||
    normalized.includes("ready")
  ) {
    return "packed";
  }

  return normalized.replace(/\s+/g, "_");
};

// ============================================================
// VALID STATUS
// ============================================================

const VALID_SHIPMENT_STATUSES = [
  "pending",
  "packed",
  "picked",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

// ============================================================
// WEBHOOK CONTROLLER
// ============================================================

export const delhiveryWebhook = async (req, res) => {
  try {
    console.log("");
    console.log("========================================");
    console.log("📦 DELIVERY ONE / DELHIVERY WEBHOOK");
    console.log("========================================");

    const payload = req.body || {};

    console.log(
      "📥 WEBHOOK PAYLOAD:"
    );

    console.log(
      JSON.stringify(payload, null, 2)
    );

    // ========================================================
    // EXTRACT DATA
    // ========================================================

    const awb = extractAWB(payload);

    const rawStatus = extractStatus(payload);

    const statusDate = extractStatusDate(payload);

    const details = extractDetails(payload);

    console.log("🔢 AWB:", awb);

    console.log(
      "📌 RAW STATUS:",
      rawStatus
    );

    console.log(
      "📝 DETAILS:",
      details
    );

    // ========================================================
    // VALIDATION
    // ========================================================

    if (!awb) {
      console.error(
        "❌ AWB NOT FOUND IN WEBHOOK"
      );

      return res.status(400).json({
        success: false,
        message: "AWB / waybill not found in webhook payload",
      });
    }

    if (!rawStatus) {
      console.error(
        "❌ STATUS NOT FOUND IN WEBHOOK"
      );

      return res.status(400).json({
        success: false,
        message: "Shipment status not found in webhook payload",
      });
    }

    // ========================================================
    // NORMALIZE STATUS
    // ========================================================

    const mappedStatus =
      normalizeStatus(rawStatus);

    console.log(
      "🔄 MAPPED STATUS:",
      mappedStatus
    );

    // ========================================================
    // FIND ORDER USING AWB
    // ========================================================

    const order = await Order.findOne({
      awbNumber: String(awb),
    });

    if (!order) {
      console.error(
        "❌ ORDER NOT FOUND FOR AWB:",
        awb
      );

      return res.status(404).json({
        success: false,
        message: `Order not found for AWB ${awb}`,
      });
    }

    console.log(
      "✅ ORDER FOUND:",
      order.orderId
    );

    console.log(
      "📌 OLD SHIPMENT STATUS:",
      order.shipmentStatus
    );

    console.log(
      "📌 OLD ORDER STATUS:",
      order.orderStatus
    );

    // ========================================================
    // UPDATE SHIPMENT STATUS
    // ========================================================

    if (
      VALID_SHIPMENT_STATUSES.includes(
        mappedStatus
      )
    ) {
      order.shipmentStatus =
        mappedStatus;
    } else {
      console.warn(
        "⚠️ UNKNOWN DELIVERY STATUS:",
        rawStatus
      );
    }

    // ========================================================
    // ORDER STATUS UPDATE
    // ========================================================

    if (
      mappedStatus === "delivered"
    ) {
      order.orderStatus =
        "delivered";
    }

    if (
      mappedStatus === "cancelled"
    ) {
      order.orderStatus =
        "cancelled";
    }

    // ========================================================
    // DELIVERY DATE
    // ========================================================

    const parsedDate =
      new Date(statusDate);

    if (
      !Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      if (
        mappedStatus === "delivered"
      ) {
        order.estimatedDelivery =
          parsedDate;
      }
    }

    // ========================================================
    // SAVE LAST WEBHOOK DATA
    // ========================================================

    order.deliveryWebhookData = {
      awb: String(awb),
      status: rawStatus,
      normalizedStatus: mappedStatus,
      statusDate,
      details,
      raw: payload,
      receivedAt: new Date(),
    };

    // ========================================================
    // WEBHOOK HISTORY
    // ========================================================

    if (
      !Array.isArray(
        order.webhookHistory
      )
    ) {
      order.webhookHistory = [];
    }

    order.webhookHistory.push({
      status: String(rawStatus),

      status_date:
        !Number.isNaN(
          parsedDate.getTime()
        )
          ? parsedDate
          : new Date(),

      details,

      receivedAt:
        new Date(),
    });

    // ========================================================
    // SAVE ORDER
    // ========================================================

    await order.save();

    console.log("");
    console.log("========================================");
    console.log("✅ WEBHOOK PROCESSED");
    console.log("========================================");

    console.log(
      "📦 ORDER:",
      order.orderId
    );

    console.log(
      "🔢 AWB:",
      order.awbNumber
    );

    console.log(
      "📌 NEW SHIPMENT STATUS:",
      order.shipmentStatus
    );

    console.log(
      "📌 NEW ORDER STATUS:",
      order.orderStatus
    );

    console.log(
      "========================================"
    );

    // ========================================================
    // RESPONSE
    // ========================================================

    return res.status(200).json({
      success: true,

      message:
        "Webhook processed successfully",

      data: {
        orderId:
          order.orderId,

        awb:
          order.awbNumber,

        rawStatus,

        shipmentStatus:
          order.shipmentStatus,

        orderStatus:
          order.orderStatus,
      },
    });

  } catch (error) {
    console.error("");
    console.error(
      "========================================"
    );

    console.error(
      "❌ DELIVERY WEBHOOK ERROR"
    );

    console.error(
      "========================================"
    );

    console.error(
      "MESSAGE:",
      error.message
    );

    console.error(
      "STACK:",
      error.stack
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Webhook processing failed",
    });
  }
};

export default {
  delhiveryWebhook,
};