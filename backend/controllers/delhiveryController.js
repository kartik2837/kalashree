
// import {
//   delhiveryService,
// } from "../services/delhiveryService.js";

// import Order from "../models/Order.js";

// // ============================================================
// // CHECK SERVICEABILITY
// // ============================================================

// export const checkServiceability =
//   async (req, res) => {

//     try {

//       const {
//         pincode,
//         weight = 500,
//       } = req.query;

//       if (
//         !pincode ||
//         !/^\d{6}$/.test(
//           String(pincode)
//         )
//       ) {

//         return res.status(400).json({
//           success: false,

//           message:
//             "Please enter a valid 6-digit pincode",
//         });
//       }

//       const result =
//         await delhiveryService.checkServiceability(
//           pincode,
//           weight
//         );

//       return res.json({
//         success:
//           result.success !== false,

//         data:
//           result,
//       });

//     } catch (error) {

//       console.error(
//         "❌ Serviceability controller error:",
//         error
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Failed to check delivery",
//       });
//     }
//   };

// // ============================================================
// // CREATE SHIPMENT
// // ============================================================

// export const createShipment =
//   async (req, res) => {

//     try {

//       const {
//         orderId,
//       } = req.body;

//       if (!orderId) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "Order ID is required",
//         });
//       }

//       const order =
//         await Order.findOne({
//           orderId,
//         });

//       if (!order) {

//         return res.status(404).json({

//           success: false,

//           message:
//             "Order not found",
//         });
//       }

//       if (order.awbNumber) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "Shipment already created",

//           data: {

//             awbNumber:
//               order.awbNumber,

//             shipmentId:
//               order.shipmentId,
//           },
//         });
//       }

//       console.log("");
//       console.log(
//         "========================================"
//       );

//       console.log(
//         "🚚 CREATE SHIPMENT"
//       );

//       console.log(
//         "========================================"
//       );

//       console.log(
//         "ORDER:",
//         order.orderId
//       );

//       const result =
//         await delhiveryService.createShipment({

//           orderId:
//             order.orderId,

//           fullName:
//             order.fullName,

//           email:
//             order.email,

//           phone:
//             order.phone,

//           address:
//             order.address,

//           city:
//             order.city,

//           state:
//             order.state,

//           pincode:
//             order.pincode,

//           items:
//             Array.isArray(
//               order.items
//             )
//               ? order.items
//               : [],

//           totalAmount:
//             order.totalAmount,

//           paymentMethod:
//             order.paymentMethod,

//           totalWeight:
//             1000,
//         });

//       if (
//         !result ||
//         !result.success
//       ) {

//         console.error(
//           "❌ Shipment creation failed:",
//           result?.message ||
//           "Unknown Delhivery error"
//         );

//         return res.status(
//           result?.statusCode >= 400
//             ? result.statusCode
//             : 400
//         ).json({

//           success: false,

//           message:
//             result?.message ||
//             "Shipment creation failed",

//           data:
//             result?.data ||
//             null,
//         });
//       }

//       order.awbNumber =
//         result.awb;

//       order.shipmentId =
//         result.shipmentId;

//       order.trackingUrl =
//         result.trackingUrl;

//       order.shipmentStatus =
//         "pending";

//       await order.save();

//       console.log(
//         "✅ AWB SAVED:",
//         order.awbNumber
//       );

//       return res.status(200).json({

//         success: true,

//         message:
//           "Shipment created successfully",

//         data:
//           order,
//       });

//     } catch (error) {

//       console.error(
//         "❌ Create shipment error:",
//         error
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Failed to create shipment",
//       });
//     }
//   };

// // ============================================================
// // GENERATE REAL DELHIVERY LABEL
// // ============================================================

// export const generateLabel =
//   async (req, res) => {

//     try {

//       const {
//         awb,
//       } = req.params;

//       // ------------------------------------------------------
//       // VALIDATE AWB
//       // ------------------------------------------------------

//       if (!awb) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "AWB number is required",
//         });
//       }

//       console.log("");
//       console.log(
//         "========================================"
//       );

//       console.log(
//         "🏷️ GENERATE DELHIVERY LABEL"
//       );

//       console.log(
//         "========================================"
//       );

//       console.log(
//         "AWB:",
//         awb
//       );

//       // ------------------------------------------------------
//       // FIND ORDER
//       // ------------------------------------------------------

//       const order =
//         await Order.findOne({
//           awbNumber:
//             String(awb),
//         }).lean();

//       if (!order) {

//         console.error(
//           "❌ ORDER NOT FOUND FOR AWB:",
//           awb
//         );

//         return res.status(404).json({

//           success: false,

//           message:
//             `Order not found for AWB ${awb}`,
//         });
//       }

//       console.log(
//         "ORDER:",
//         order.orderId
//       );

//       // ------------------------------------------------------
//       // GENERATE LABEL
//       // ------------------------------------------------------

//       const result =
//         await delhiveryService.generateLabel(
//           awb,
//           order
//         );

//       // ------------------------------------------------------
//       // DEBUG
//       // ------------------------------------------------------

//       console.log("");
//       console.log(
//         "========================================"
//       );

//       console.log(
//         "🏷️ LABEL RESULT"
//       );

//       console.log(
//         "========================================"
//       );

//       console.log(
//         "SUCCESS:",
//         result?.success
//       );

//       console.log(
//         "MESSAGE:",
//         result?.message
//       );

//       console.log(
//         "HAS LABEL:",
//         !!result?.label
//       );

//       console.log(
//         "LABEL BUFFER:",
//         Buffer.isBuffer(
//           result?.label
//         )
//       );

//       console.log(
//         "CONTENT TYPE:",
//         result?.contentType
//       );

//       console.log(
//         "PDF URL:",
//         result?.pdfUrl
//       );

//       // ------------------------------------------------------
//       // FAILED
//       // ------------------------------------------------------

//       if (
//         !result ||
//         !result.success
//       ) {

//         const errorMessage =
//           result?.message ||
//           "Unknown Delhivery label generation error";

//         console.error(
//           "❌ Label generation failed:",
//           errorMessage
//         );

//         return res.status(
//           result?.statusCode >= 400
//             ? result.statusCode
//             : 400
//         ).json({

//           success: false,

//           message:
//             errorMessage,

//           data:
//             result?.data ||
//             null,

//           contentType:
//             result?.contentType ||
//             null,
//         });
//       }

//       // ------------------------------------------------------
//       // GET PDF BUFFER
//       // ------------------------------------------------------

//       let pdfBuffer = null;

//       if (
//         Buffer.isBuffer(
//           result.label
//         )
//       ) {

//         pdfBuffer =
//           result.label;

//       } else if (
//         result.label
//       ) {

//         try {

//           pdfBuffer =
//             Buffer.from(
//               result.label
//             );

//         } catch {
//           pdfBuffer =
//             null;
//         }
//       }

//       // ------------------------------------------------------
//       // VALIDATE PDF
//       // ------------------------------------------------------

//       if (
//         !pdfBuffer ||
//         !pdfBuffer.length
//       ) {

//         console.error(
//           "❌ PDF BUFFER EMPTY"
//         );

//         return res.status(500).json({

//           success: false,

//           message:
//             "Delhivery returned success but PDF data is empty",

//           data:
//             result,
//         });
//       }

//       const pdfHeader =
//         pdfBuffer
//           .subarray(
//             0,
//             4
//           )
//           .toString();

//       console.log(
//         "PDF HEADER:",
//         pdfHeader
//       );

//       if (
//         pdfHeader !==
//         "%PDF"
//       ) {

//         console.error(
//           "❌ INVALID PDF DATA"
//         );

//         return res.status(500).json({

//           success: false,

//           message:
//             "Delhivery returned invalid PDF data",

//           data:
//             result,
//         });
//       }

//       console.log("");
//       console.log(
//         "========================================"
//       );

//       console.log(
//         "✅ REAL PDF READY"
//       );

//       console.log(
//         "AWB:",
//         awb
//       );

//       console.log(
//         "SIZE:",
//         pdfBuffer.length,
//         "bytes"
//       );

//       console.log(
//         "========================================"
//       );

//       // ------------------------------------------------------
//       // SEND PDF
//       // ------------------------------------------------------

//       res.status(200);

//       res.setHeader(
//         "Content-Type",
//         "application/pdf"
//       );

//       res.setHeader(
//         "Content-Disposition",
//         `attachment; filename="Delhivery-${awb}.pdf"`
//       );

//       res.setHeader(
//         "Content-Length",
//         pdfBuffer.length
//       );

//       res.setHeader(
//         "Cache-Control",
//         "no-store, no-cache, must-revalidate"
//       );

//       res.setHeader(
//         "Pragma",
//         "no-cache"
//       );

//       return res.end(
//         pdfBuffer
//       );

//     } catch (error) {

//       console.error("");
//       console.error(
//         "========================================"
//       );

//       console.error(
//         "❌ GENERATE LABEL CONTROLLER ERROR"
//       );

//       console.error(
//         "========================================"
//       );

//       console.error(
//         "MESSAGE:",
//         error.message
//       );

//       console.error(
//         "STACK:",
//         error.stack
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Failed to generate Delhivery label",
//       });
//     }
//   };

// // ============================================================
// // TRACK SHIPMENT
// // ============================================================

// export const trackShipment =
//   async (req, res) => {

//     try {

//       const {
//         awb,
//       } = req.params;

//       if (!awb) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "AWB number is required",
//         });
//       }

//       const result =
//         await delhiveryService.trackShipment(
//           awb
//         );

//       if (
//         !result ||
//         !result.success
//       ) {

//         return res.status(
//           result?.statusCode >= 400
//             ? result.statusCode
//             : 400
//         ).json({

//           success: false,

//           message:
//             result?.message ||
//             "Tracking failed",

//           data:
//             result?.data ||
//             null,
//         });
//       }

//       return res.json({

//         success: true,

//         data:
//           result.data,
//       });

//     } catch (error) {

//       console.error(
//         "❌ Track shipment error:",
//         error
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Failed to track shipment",
//       });
//     }
//   };

// // ============================================================
// // CANCEL SHIPMENT
// // ============================================================

// export const cancelShipment =
//   async (req, res) => {

//     try {

//       const {
//         awb,
//       } = req.params;

//       if (!awb) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "AWB number is required",
//         });
//       }

//       const result =
//         await delhiveryService.cancelShipment(
//           awb
//         );

//       if (
//         !result ||
//         !result.success
//       ) {

//         return res.status(
//           result?.statusCode >= 400
//             ? result.statusCode
//             : 400
//         ).json({

//           success: false,

//           message:
//             result?.message ||
//             "Cancellation failed",

//           data:
//             result?.data ||
//             null,
//         });
//       }

//       const order =
//         await Order.findOne({
//           awbNumber:
//             String(awb),
//         });

//       if (order) {

//         order.shipmentStatus =
//           "cancelled";

//         order.orderStatus =
//           "cancelled";

//         await order.save();
//       }

//       return res.json({

//         success: true,

//         message:
//           "Shipment cancelled successfully",

//         data:
//           result.data ||
//           null,
//       });

//     } catch (error) {

//       console.error(
//         "❌ Cancel shipment error:",
//         error
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Failed to cancel shipment",
//       });
//     }
//   };

// // ============================================================
// // DELHIVERY WEBHOOK
// // ============================================================

// export const webhookHandler =
//   async (req, res) => {

//     try {

//       console.log("");
//       console.log(
//         "========================================"
//       );

//       console.log(
//         "📦 DELHIVERY WEBHOOK"
//       );

//       console.log(
//         "========================================"
//       );

//       console.log(
//         JSON.stringify(
//           req.body,
//           null,
//           2
//         )
//       );

//       const payload =
//         req.body || {};

//       const awb =
//         payload.awb ||
//         payload.awb_number ||
//         payload.shipment_id ||
//         payload.waybill ||
//         null;

//       const status =
//         payload.status ||
//         payload.shipment_status ||
//         payload.current_status ||
//         null;

//       const statusDate =
//         payload.status_date ||
//         payload.updated_at ||
//         payload.timestamp ||
//         new Date().toISOString();

//       const details =
//         payload.details ||
//         payload.remarks ||
//         payload.reason ||
//         "";

//       if (
//         !awb ||
//         !status
//       ) {

//         return res.status(400).json({

//           success: false,

//           message:
//             "Missing required fields",
//         });
//       }

//       const order =
//         await Order.findOne({
//           awbNumber:
//             String(awb),
//         });

//       if (!order) {

//         return res.status(404).json({

//           success: false,

//           message:
//             "Order not found",
//         });
//       }

//       const normalizedStatus =
//         String(status)
//           .trim()
//           .toLowerCase()
//           .replace(
//             /[_-]+/g,
//             " "
//           )
//           .replace(
//             /\s+/g,
//             " "
//           );

//       const statusMap = {

//         packed:
//           "packed",

//         picked:
//           "picked",

//         "in transit":
//           "in_transit",

//         "out for delivery":
//           "out_for_delivery",

//         delivered:
//           "delivered",

//         cancelled:
//           "cancelled",

//         canceled:
//           "cancelled",

//         rto:
//           "cancelled",

//         "pickup failed":
//           "cancelled",
//       };

//       const mappedStatus =
//         statusMap[
//           normalizedStatus
//         ] ||
//         normalizedStatus
//           .replace(
//             /\s+/g,
//             "_"
//           );

//       const validShipmentStatuses = [

//         "pending",

//         "packed",

//         "picked",

//         "in_transit",

//         "out_for_delivery",

//         "delivered",

//         "cancelled",

//       ];

//       if (
//         validShipmentStatuses.includes(
//           mappedStatus
//         )
//       ) {

//         order.shipmentStatus =
//           mappedStatus;
//       }

//       if (
//         mappedStatus ===
//         "delivered"
//       ) {

//         order.orderStatus =
//           "delivered";

//         const parsedDate =
//           new Date(
//             statusDate
//           );

//         if (
//           !Number.isNaN(
//             parsedDate.getTime()
//           )
//         ) {

//           order.estimatedDelivery =
//             parsedDate;
//         }
//       }

//       if (
//         mappedStatus ===
//         "cancelled"
//       ) {

//         order.orderStatus =
//           "cancelled";
//       }

//       order.deliveryWebhookData = {

//         status,

//         statusDate,

//         details,

//         raw:
//           payload,

//         receivedAt:
//           new Date(),
//       };

//       order.webhookHistory =
//         order.webhookHistory || [];

//       order.webhookHistory.push({

//         status:
//           String(status),

//         status_date:
//           new Date(
//             statusDate
//           ),

//         details,

//         receivedAt:
//           new Date(),
//       });

//       await order.save();

//       console.log(
//         `✅ Order ${order.orderId} updated to ${mappedStatus}`
//       );

//       return res.status(200).json({

//         success: true,

//         message:
//           "Webhook processed",
//       });

//     } catch (error) {

//       console.error(
//         "❌ Webhook error:",
//         error
//       );

//       return res.status(500).json({

//         success: false,

//         message:
//           error.message ||
//           "Webhook processing failed",
//       });
//     }
//   };



























// // controllers/delhiveryController.js

// import {
//   delhiveryService,
// } from "../services/delhiveryService.js";

// import Order from "../models/Order.js";

// // ============================================================
// // CHECK SERVICEABILITY
// // ============================================================

// export const checkServiceability = async (req, res) => {
//   try {
//     const { pincode, weight = 500 } = req.query;

//     if (!pincode || !/^\d{6}$/.test(String(pincode))) {
//       return res.status(400).json({
//         success: false,
//         message: "Please enter a valid 6-digit pincode",
//       });
//     }

//     const result = await delhiveryService.checkServiceability(pincode, weight);
//     return res.json({
//       success: result.success !== false,
//       data: result,
//     });
//   } catch (error) {
//     console.error("❌ Serviceability controller error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Failed to check delivery",
//     });
//   }
// };

// // ============================================================
// // CREATE SHIPMENT
// // ============================================================

// export const createShipment = async (req, res) => {
//   try {
//     const { orderId } = req.body;

//     if (!orderId) {
//       return res.status(400).json({
//         success: false,
//         message: "Order ID is required",
//       });
//     }

//     const order = await Order.findOne({ orderId });
//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     if (order.awbNumber) {
//       return res.status(400).json({
//         success: false,
//         message: "Shipment already created",
//         data: {
//           awbNumber: order.awbNumber,
//           shipmentId: order.shipmentId,
//         },
//       });
//     }

//     console.log("");
//     console.log("========================================");
//     console.log("🚚 CREATE SHIPMENT");
//     console.log("========================================");
//     console.log("ORDER:", order.orderId);

//     const result = await delhiveryService.createShipment({
//       orderId: order.orderId,
//       fullName: order.fullName,
//       email: order.email,
//       phone: order.phone,
//       address: order.address,
//       city: order.city,
//       state: order.state,
//       pincode: order.pincode,
//       items: Array.isArray(order.items) ? order.items : [],
//       totalAmount: order.totalAmount,
//       paymentMethod: order.paymentMethod,
//       totalWeight: 1000,
//     });

//     if (!result || !result.success) {
//       console.error("❌ Shipment creation failed:", result?.message || "Unknown Delhivery error");
//       return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
//         success: false,
//         message: result?.message || "Shipment creation failed",
//         data: result?.data || null,
//       });
//     }

//     order.awbNumber = result.awb;
//     order.shipmentId = result.shipmentId;
//     order.trackingUrl = result.trackingUrl;
//     order.shipmentStatus = "pending";
//     await order.save();

//     console.log("✅ AWB SAVED:", order.awbNumber);

//     return res.status(200).json({
//       success: true,
//       message: "Shipment created successfully",
//       data: order,
//     });
//   } catch (error) {
//     console.error("❌ Create shipment error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Failed to create shipment",
//     });
//   }
// };

// // ============================================================
// // GENERATE REAL DELHIVERY LABEL  ✅ FIXED
// // ============================================================

// export const generateLabel = async (req, res) => {
//   try {
//     const { awb } = req.params;

//     if (!awb) {
//       return res.status(400).json({
//         success: false,
//         message: "AWB number is required",
//       });
//     }

//     console.log("");
//     console.log("========================================");
//     console.log("🏷️ GENERATE DELHIVERY LABEL");
//     console.log("========================================");
//     console.log("AWB:", awb);

//     // ------------------------------------------------------
//     // Order ढूँढना (सिर्फ लॉगिंग के लिए, Label के लिए ज़रूरी नहीं)
//     // ------------------------------------------------------
//     const order = await Order.findOne({ awbNumber: String(awb) }).lean();
//     if (order) {
//       console.log("ORDER:", order.orderId);
//     } else {
//       console.warn("⚠️ Order not found for AWB:", awb);
//     }

//     // ------------------------------------------------------
//     // ✅ FIX: सिर्फ AWB भेजें – orderData न भेजें
//     // ताकि Delhivery का Native Packing Slip PDF मिले
//     // ------------------------------------------------------
//     const result = await delhiveryService.generateLabel(awb);   // <-- यहाँ बदलाव

//     if (!result || !result.success) {
//       const errorMessage = result?.message || "Unknown Delhivery label generation error";
//       console.error("❌ Label generation failed:", errorMessage);
//       return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
//         success: false,
//         message: errorMessage,
//         data: result?.data || null,
//         contentType: result?.contentType || null,
//       });
//     }

//     // ------------------------------------------------------
//     // PDF Buffer प्राप्त करें
//     // ------------------------------------------------------
//     let pdfBuffer = null;
//     if (Buffer.isBuffer(result.label)) {
//       pdfBuffer = result.label;
//     } else if (result.label) {
//       try {
//         pdfBuffer = Buffer.from(result.label);
//       } catch {
//         pdfBuffer = null;
//       }
//     }

//     if (!pdfBuffer || !pdfBuffer.length) {
//       console.error("❌ PDF BUFFER EMPTY");
//       return res.status(500).json({
//         success: false,
//         message: "Delhivery returned success but PDF data is empty",
//         data: result,
//       });
//     }

//     const pdfHeader = pdfBuffer.subarray(0, 4).toString();
//     if (pdfHeader !== "%PDF") {
//       console.error("❌ INVALID PDF DATA");
//       return res.status(500).json({
//         success: false,
//         message: "Delhivery returned invalid PDF data",
//         data: result,
//       });
//     }

//     console.log("");
//     console.log("========================================");
//     console.log("✅ REAL PDF READY");
//     console.log("AWB:", awb);
//     console.log("SIZE:", pdfBuffer.length, "bytes");
//     console.log("========================================");

//     // ------------------------------------------------------
//     // PDF भेजें
//     // ------------------------------------------------------
//     res.status(200);
//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader("Content-Disposition", `attachment; filename="Delhivery-${awb}.pdf"`);
//     res.setHeader("Content-Length", pdfBuffer.length);
//     res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
//     res.setHeader("Pragma", "no-cache");
//     return res.end(pdfBuffer);
//   } catch (error) {
//     console.error("");
//     console.error("========================================");
//     console.error("❌ GENERATE LABEL CONTROLLER ERROR");
//     console.error("========================================");
//     console.error("MESSAGE:", error.message);
//     console.error("STACK:", error.stack);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Failed to generate Delhivery label",
//     });
//   }
// };

// // ============================================================
// // TRACK SHIPMENT
// // ============================================================

// export const trackShipment = async (req, res) => {
//   try {
//     const { awb } = req.params;

//     if (!awb) {
//       return res.status(400).json({
//         success: false,
//         message: "AWB number is required",
//       });
//     }

//     const result = await delhiveryService.trackShipment(awb);

//     if (!result || !result.success) {
//       return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
//         success: false,
//         message: result?.message || "Tracking failed",
//         data: result?.data || null,
//       });
//     }

//     return res.json({
//       success: true,
//       data: result.data,
//     });
//   } catch (error) {
//     console.error("❌ Track shipment error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Failed to track shipment",
//     });
//   }
// };

// // ============================================================
// // CANCEL SHIPMENT
// // ============================================================

// export const cancelShipment = async (req, res) => {
//   try {
//     const { awb } = req.params;

//     if (!awb) {
//       return res.status(400).json({
//         success: false,
//         message: "AWB number is required",
//       });
//     }

//     const result = await delhiveryService.cancelShipment(awb);

//     if (!result || !result.success) {
//       return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
//         success: false,
//         message: result?.message || "Cancellation failed",
//         data: result?.data || null,
//       });
//     }

//     const order = await Order.findOne({ awbNumber: String(awb) });
//     if (order) {
//       order.shipmentStatus = "cancelled";
//       order.orderStatus = "cancelled";
//       await order.save();
//     }

//     return res.json({
//       success: true,
//       message: "Shipment cancelled successfully",
//       data: result.data || null,
//     });
//   } catch (error) {
//     console.error("❌ Cancel shipment error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Failed to cancel shipment",
//     });
//   }
// };

// // ============================================================
// // DELHIVERY WEBHOOK
// // ============================================================

// export const webhookHandler = async (req, res) => {
//   try {
//     console.log("");
//     console.log("========================================");
//     console.log("📦 DELHIVERY WEBHOOK");
//     console.log("========================================");
//     console.log(JSON.stringify(req.body, null, 2));

//     const payload = req.body || {};
//     const awb = payload.awb || payload.awb_number || payload.shipment_id || payload.waybill || null;
//     const status = payload.status || payload.shipment_status || payload.current_status || null;
//     const statusDate = payload.status_date || payload.updated_at || payload.timestamp || new Date().toISOString();
//     const details = payload.details || payload.remarks || payload.reason || "";

//     if (!awb || !status) {
//       return res.status(400).json({
//         success: false,
//         message: "Missing required fields",
//       });
//     }

//     const order = await Order.findOne({ awbNumber: String(awb) });
//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     const normalizedStatus = String(status)
//       .trim()
//       .toLowerCase()
//       .replace(/[_-]+/g, " ")
//       .replace(/\s+/g, " ");

//     const statusMap = {
//       packed: "packed",
//       picked: "picked",
//       "in transit": "in_transit",
//       "out for delivery": "out_for_delivery",
//       delivered: "delivered",
//       cancelled: "cancelled",
//       canceled: "cancelled",
//       rto: "cancelled",
//       "pickup failed": "cancelled",
//     };

//     const mappedStatus = statusMap[normalizedStatus] || normalizedStatus.replace(/\s+/g, "_");

//     const validShipmentStatuses = [
//       "pending",
//       "packed",
//       "picked",
//       "in_transit",
//       "out_for_delivery",
//       "delivered",
//       "cancelled",
//     ];

//     if (validShipmentStatuses.includes(mappedStatus)) {
//       order.shipmentStatus = mappedStatus;
//     }

//     if (mappedStatus === "delivered") {
//       order.orderStatus = "delivered";
//       const parsedDate = new Date(statusDate);
//       if (!Number.isNaN(parsedDate.getTime())) {
//         order.estimatedDelivery = parsedDate;
//       }
//     }

//     if (mappedStatus === "cancelled") {
//       order.orderStatus = "cancelled";
//     }

//     order.deliveryWebhookData = {
//       status,
//       statusDate,
//       details,
//       raw: payload,
//       receivedAt: new Date(),
//     };

//     order.webhookHistory = order.webhookHistory || [];
//     order.webhookHistory.push({
//       status: String(status),
//       status_date: new Date(statusDate),
//       details,
//       receivedAt: new Date(),
//     });

//     await order.save();

//     console.log(`✅ Order ${order.orderId} updated to ${mappedStatus}`);
//     return res.status(200).json({
//       success: true,
//       message: "Webhook processed",
//     });
//   } catch (error) {
//     console.error("❌ Webhook error:", error);
//     return res.status(500).json({
//       success: false,
//       message: error.message || "Webhook processing failed",
//     });
//   }
// };








// controllers/delhiveryController.js

import {
  delhiveryService,
} from "../services/delhiveryService.js";

import Order from "../models/Order.js";

// ============================================================
// CHECK SERVICEABILITY
// ============================================================

export const checkServiceability = async (req, res) => {
  try {
    const { pincode, weight = 500 } = req.query;

    if (!pincode || !/^\d{6}$/.test(String(pincode))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit pincode",
      });
    }

    const result = await delhiveryService.checkServiceability(pincode, weight);
    return res.json({
      success: result.success !== false,
      data: result,
    });
  } catch (error) {
    console.error("❌ Serviceability controller error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to check delivery",
    });
  }
};

// ============================================================
// CREATE SHIPMENT
// ============================================================

export const createShipment = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.awbNumber) {
      return res.status(400).json({
        success: false,
        message: "Shipment already created",
        data: {
          awbNumber: order.awbNumber,
          shipmentId: order.shipmentId,
        },
      });
    }

    console.log("");
    console.log("========================================");
    console.log("🚚 CREATE SHIPMENT");
    console.log("========================================");
    console.log("ORDER:", order.orderId);

    const result = await delhiveryService.createShipment({
      orderId: order.orderId,
      fullName: order.fullName,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      items: Array.isArray(order.items) ? order.items : [],
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      totalWeight: 1000,
    });

    if (!result || !result.success) {
      console.error("❌ Shipment creation failed:", result?.message || "Unknown Delhivery error");
      return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
        success: false,
        message: result?.message || "Shipment creation failed",
        data: result?.data || null,
      });
    }

    order.awbNumber = result.awb;
    order.shipmentId = result.shipmentId;
    order.trackingUrl = result.trackingUrl;
    order.shipmentStatus = "pending";
    await order.save();

    console.log("✅ AWB SAVED:", order.awbNumber);

    return res.status(200).json({
      success: true,
      message: "Shipment created successfully",
      data: order,
    });
  } catch (error) {
    console.error("❌ Create shipment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create shipment",
    });
  }
};

// ============================================================
// GENERATE LABEL (Custom + Fallback) ✅
// ============================================================

export const generateLabel = async (req, res) => {
  try {
    const { awb } = req.params;

    if (!awb) {
      return res.status(400).json({
        success: false,
        message: "AWB number is required",
      });
    }

    console.log("");
    console.log("========================================");
    console.log("🏷️ GENERATE LABEL");
    console.log("========================================");
    console.log("AWB:", awb);

    // ORDER ढूँढें
    const order = await Order.findOne({ awbNumber: String(awb) }).lean();
    if (order) {
      console.log("ORDER:", order.orderId);
    } else {
      console.warn("⚠️ Order not found for AWB:", awb);
    }

    // पहले Custom Label Try करें, Fail होने पर Native (Fallback)
    let result;
    try {
      result = await delhiveryService.generateLabel(awb, order);
      console.log("🎨 Custom label attempt completed");
    } catch (error) {
      console.warn("⚠️ Custom label error, falling back to native:", error.message);
      result = await delhiveryService.generateLabel(awb);
    }

    if (!result || !result.success) {
      const errorMessage = result?.message || "Unknown label generation error";
      console.error("❌ Label generation failed:", errorMessage);
      return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
        success: false,
        message: errorMessage,
        data: result?.data || null,
        contentType: result?.contentType || null,
      });
    }

    // PDF Buffer
    let pdfBuffer = null;
    if (Buffer.isBuffer(result.label)) {
      pdfBuffer = result.label;
    } else if (result.label) {
      try {
        pdfBuffer = Buffer.from(result.label);
      } catch {
        pdfBuffer = null;
      }
    }

    if (!pdfBuffer || !pdfBuffer.length) {
      console.error("❌ PDF BUFFER EMPTY");
      return res.status(500).json({
        success: false,
        message: "PDF data is empty",
        data: result,
      });
    }

    const pdfHeader = pdfBuffer.subarray(0, 4).toString();
    if (pdfHeader !== "%PDF") {
      console.error("❌ INVALID PDF DATA");
      return res.status(500).json({
        success: false,
        message: "Invalid PDF data",
        data: result,
      });
    }

    console.log("");
    console.log("========================================");
    console.log("✅ PDF READY");
    console.log("AWB:", awb);
    console.log("SIZE:", pdfBuffer.length, "bytes");
    console.log("========================================");

    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="Label-${awb}.pdf"`);
    res.setHeader("Content-Length", pdfBuffer.length);
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    return res.end(pdfBuffer);
  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("❌ GENERATE LABEL CONTROLLER ERROR");
    console.error("========================================");
    console.error("MESSAGE:", error.message);
    console.error("STACK:", error.stack);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate label",
    });
  }
};

// ============================================================
// TRACK SHIPMENT
// ============================================================

export const trackShipment = async (req, res) => {
  try {
    const { awb } = req.params;

    if (!awb) {
      return res.status(400).json({
        success: false,
        message: "AWB number is required",
      });
    }

    const result = await delhiveryService.trackShipment(awb);

    if (!result || !result.success) {
      return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
        success: false,
        message: result?.message || "Tracking failed",
        data: result?.data || null,
      });
    }

    return res.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("❌ Track shipment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to track shipment",
    });
  }
};

// ============================================================
// CANCEL SHIPMENT
// ============================================================

export const cancelShipment = async (req, res) => {
  try {
    const { awb } = req.params;

    if (!awb) {
      return res.status(400).json({
        success: false,
        message: "AWB number is required",
      });
    }

    const result = await delhiveryService.cancelShipment(awb);

    if (!result || !result.success) {
      return res.status(result?.statusCode >= 400 ? result.statusCode : 400).json({
        success: false,
        message: result?.message || "Cancellation failed",
        data: result?.data || null,
      });
    }

    const order = await Order.findOne({ awbNumber: String(awb) });
    if (order) {
      order.shipmentStatus = "cancelled";
      order.orderStatus = "cancelled";
      await order.save();
    }

    return res.json({
      success: true,
      message: "Shipment cancelled successfully",
      data: result.data || null,
    });
  } catch (error) {
    console.error("❌ Cancel shipment error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel shipment",
    });
  }
};

// ============================================================
// DELHIVERY WEBHOOK
// ============================================================

export const webhookHandler = async (req, res) => {
  try {
    console.log("");
    console.log("========================================");
    console.log("📦 DELHIVERY WEBHOOK");
    console.log("========================================");
    console.log(JSON.stringify(req.body, null, 2));

    const payload = req.body || {};
    const awb = payload.awb || payload.awb_number || payload.shipment_id || payload.waybill || null;
    const status = payload.status || payload.shipment_status || payload.current_status || null;
    const statusDate = payload.status_date || payload.updated_at || payload.timestamp || new Date().toISOString();
    const details = payload.details || payload.remarks || payload.reason || "";

    if (!awb || !status) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const order = await Order.findOne({ awbNumber: String(awb) });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const normalizedStatus = String(status)
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ");

    const statusMap = {
      packed: "packed",
      picked: "picked",
      "in transit": "in_transit",
      "out for delivery": "out_for_delivery",
      delivered: "delivered",
      cancelled: "cancelled",
      canceled: "cancelled",
      rto: "cancelled",
      "pickup failed": "cancelled",
    };

    const mappedStatus = statusMap[normalizedStatus] || normalizedStatus.replace(/\s+/g, "_");

    const validShipmentStatuses = [
      "pending",
      "packed",
      "picked",
      "in_transit",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (validShipmentStatuses.includes(mappedStatus)) {
      order.shipmentStatus = mappedStatus;
    }

    if (mappedStatus === "delivered") {
      order.orderStatus = "delivered";
      const parsedDate = new Date(statusDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        order.estimatedDelivery = parsedDate;
      }
    }

    if (mappedStatus === "cancelled") {
      order.orderStatus = "cancelled";
    }

    order.deliveryWebhookData = {
      status,
      statusDate,
      details,
      raw: payload,
      receivedAt: new Date(),
    };

    order.webhookHistory = order.webhookHistory || [];
    order.webhookHistory.push({
      status: String(status),
      status_date: new Date(statusDate),
      details,
      receivedAt: new Date(),
    });

    await order.save();

    console.log(`✅ Order ${order.orderId} updated to ${mappedStatus}`);
    return res.status(200).json({
      success: true,
      message: "Webhook processed",
    });
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Webhook processing failed",
    });
  }
};
