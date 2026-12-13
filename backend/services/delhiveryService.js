// // services/delhiveryService.js

// import axios from "axios";
// import dotenv from "dotenv";
// import { generateCustomLabel } from "./customLabelService.js";

// dotenv.config();

// // ============================================================
// // CONFIG
// // ============================================================

// const DELHIVERY_BASE_URL =
//   process.env.DELHIVERY_BASE_URL ||
//   "https://track.delhivery.com";

// const DELHIVERY_API_TOKEN =
//   process.env.DELHIVERY_API_TOKEN;

// const DELHIVERY_PICKUP_LOCATION =
//   process.env.DELHIVERY_PICKUP_LOCATION ||
//   "SHRI KRISHNA SALES";

// // ============================================================
// // HELPERS
// // ============================================================

// const safeString = (value, fallback = "") => {
//   if (value === null || value === undefined) {
//     return fallback;
//   }
//   return String(value).trim();
// };

// const safeNumber = (value, fallback = 0) => {
//   const num = Number(value);
//   return Number.isFinite(num) ? num : fallback;
// };

// // ============================================================
// // PHONE NORMALIZER
// // ============================================================

// const normalizePhone = (value) => {
//   let phone = safeString(value);
//   phone = phone.replace(/\D/g, "");

//   if (phone.startsWith("91") && phone.length === 12) {
//     phone = phone.substring(2);
//   }
//   if (phone.startsWith("0") && phone.length === 11) {
//     phone = phone.substring(1);
//   }
//   if (/^[6-9]\d{9}$/.test(phone)) {
//     return phone;
//   }
//   return "";
// };

// // ============================================================
// // GET CUSTOMER PHONE
// // ============================================================

// const getCustomerPhone = (orderData) => {
//   if (!orderData) {
//     return "";
//   }

//   const possiblePhones = [
//     orderData.phone,
//     orderData.mobile,
//     orderData.mobileNumber,
//     orderData.contactNumber,
//     orderData.customerPhone,
//     orderData.phoneNumber,
//     orderData.contact,

//     orderData.customerMobile,
//     orderData.customer_phone,
//     orderData.user_phone,
//     orderData.userPhone,

//     orderData.billing_phone,
//     orderData.billingPhone,

//     orderData.delivery_phone,
//     orderData.deliveryPhone,

//     orderData.telephone,

//     orderData.customer?.phone,
//     orderData.customer?.mobile,
//     orderData.customer?.phoneNumber,
//     orderData.customer?.mobileNumber,
//     orderData.customer?.contact,
//     orderData.customer?.contactNumber,

//     orderData.user?.phone,
//     orderData.user?.mobile,
//     orderData.user?.phoneNumber,
//     orderData.user?.mobileNumber,
//     orderData.user?.contact,

//     orderData.billingAddress?.phone,
//     orderData.billingAddress?.mobile,
//     orderData.billingAddress?.phoneNumber,
//     orderData.billingAddress?.mobileNumber,
//     orderData.billingAddress?.contact,
//     orderData.billingAddress?.contactNumber,
//     orderData.billingAddress?.telephone,

//     orderData.shippingAddress?.phone,
//     orderData.shippingAddress?.mobile,
//     orderData.shippingAddress?.mobileNumber,
//     orderData.shippingAddress?.contactNumber,
//     orderData.shippingAddress?.phoneNumber,
//     orderData.shippingAddress?.contact,

//     orderData.deliveryAddress?.phone,
//     orderData.deliveryAddress?.mobile,
//     orderData.deliveryAddress?.mobileNumber,
//     orderData.deliveryAddress?.phoneNumber,

//     orderData.address?.phone,
//     orderData.address?.mobile,
//     orderData.address?.phoneNumber,
//     orderData.address?.mobileNumber,
//     orderData.address?.contact,
//   ];

//   for (const value of possiblePhones) {
//     if (value) {
//       const normalized = normalizePhone(value);
//       if (normalized) {
//         return normalized;
//       }
//     }
//   }

//   // Deep search
//   const deepFind = (obj, visited = new Set()) => {
//     if (!obj || typeof obj !== "object") {
//       return null;
//     }
//     if (visited.has(obj)) {
//       return null;
//     }
//     visited.add(obj);

//     for (const key of Object.keys(obj)) {
//       const value = obj[key];
//       const lower = key.toLowerCase();

//       if (
//         lower.includes("phone") ||
//         lower.includes("mobile") ||
//         lower.includes("contact")
//       ) {
//         if (typeof value !== "object") {
//           const normalized = normalizePhone(value);
//           if (normalized) {
//             return normalized;
//           }
//         }
//       }

//       if (typeof value === "object" && value !== null) {
//         const found = deepFind(value, visited);
//         if (found) {
//           return found;
//         }
//       }
//     }
//     return null;
//   };

//   return deepFind(orderData) || "";
// };

// // ============================================================
// // TOKEN
// // ============================================================

// const getToken = () => {
//   if (!DELHIVERY_API_TOKEN) {
//     throw new Error("DELHIVERY_API_TOKEN missing in .env");
//   }
//   return DELHIVERY_API_TOKEN.trim();
// };

// // ============================================================
// // RESPONSE DATA
// // ============================================================

// const readResponseData = (response) => {
//   if (!response) return null;
//   if (response.data === null || response.data === undefined) {
//     return null;
//   }
//   if (Buffer.isBuffer(response.data)) {
//     const text = response.data.toString("utf8");
//     try {
//       return JSON.parse(text);
//     } catch {
//       return text;
//     }
//   }
//   return response.data;
// };

// // ============================================================
// // PDF CHECK
// // ============================================================

// const isPdfBuffer = (buffer) => {
//   if (!Buffer.isBuffer(buffer)) {
//     return false;
//   }
//   if (buffer.length < 4) {
//     return false;
//   }
//   return buffer.subarray(0, 4).toString() === "%PDF";
// };

// // ============================================================
// // SERVICE
// // ============================================================

// export const delhiveryService = {

//   // ==========================================================
//   // CHECK SERVICEABILITY
//   // ==========================================================

//   checkServiceability: async (pincode, weight = 500) => {
//     try {
//       const token = getToken();

//       const finalPincode = safeString(pincode);
//       let finalWeight = safeNumber(weight, 500);
//       if (finalWeight <= 0) finalWeight = 500;

//       if (!/^\d{6}$/.test(finalPincode)) {
//         throw new Error("Valid 6-digit pincode required");
//       }

//       const response = await axios.get(
//         `${DELHIVERY_BASE_URL}/api/cmu/out/json/check_serviceability.php`,
//         {
//           params: { pincode: finalPincode, weight: finalWeight },
//           headers: {
//             Authorization: `Token ${token}`,
//             Accept: "application/json",
//           },
//           timeout: 30000,
//           validateStatus: () => true,
//         }
//       );

//       const data = readResponseData(response);
//       console.log("📍 DELHIVERY SERVICEABILITY:", JSON.stringify(data, null, 2));

//       if (response.status >= 200 && response.status < 300) {
//         if (
//           data?.status_code === 200 &&
//           Array.isArray(data?.available_codes) &&
//           data.available_codes.length > 0
//         ) {
//           const first = data.available_codes[0];
//           return {
//             success: true,
//             serviceable: true,
//             deliveryCharge: safeNumber(first?.charge, 0),
//             estimatedDays: first?.eta_days || first?.tat || "2-3",
//             data,
//           };
//         }
//       }

//       return {
//         success: false,
//         serviceable: false,
//         deliveryCharge: 0,
//         estimatedDays: null,
//         message: data?.message || data?.error || data?.rmk || `HTTP ${response.status}`,
//         data,
//       };
//     } catch (error) {
//       console.error("❌ SERVICEABILITY ERROR:", error.message);
//       return {
//         success: false,
//         serviceable: false,
//         deliveryCharge: 0,
//         estimatedDays: null,
//         message: error.message,
//         data: error.response?.data || null,
//       };
//     }
//   },

//   // ==========================================================
//   // CREATE SHIPMENT  ( ✅ FIXED )
//   // ==========================================================

//   createShipment: async (orderData, logoBase64 = null) => {
//     try {
//       // ======================================================
//       // ✅ FIX 1: अगर Order में पहले से AWB है, तो Reuse करें
//       // ======================================================

//       if (orderData.awbNumber) {
//         console.log("♻️ Order already has AWB, reusing existing shipment:", orderData.awbNumber);
//         return {
//           success: true,
//           awb: orderData.awbNumber,
//           shipmentId: orderData.shipmentId || null,
//           trackingUrl: `https://www.delhivery.com/track/${orderData.awbNumber}`,
//           label: null,
//           message: "Order already has AWB, reusing existing shipment",
//           data: null,
//         };
//       }

//       // ======================================================
//       // बाकी मौजूदा Logic (Delhivery API Call)
//       // ======================================================

//       const token = getToken();
//       if (!orderData) {
//         throw new Error("Order data missing");
//       }

//       console.log("");
//       console.log("========================================");
//       console.log("📦 CREATE DELHIVERY SHIPMENT");
//       console.log("========================================");

//       // ---- Order ID ----
//       const orderId = safeString(
//         orderData.orderId || orderData.order || orderData._id
//       );

//       // ---- Customer Name ----
//       const fullName = safeString(
//         orderData.fullName || orderData.name || orderData.shippingAddress?.fullName,
//         "Customer"
//       );

//       // ---- Phone ----
//       const phone = getCustomerPhone(orderData);
//       console.log("📱 CUSTOMER PHONE:", phone || "NOT FOUND");

//       // ---- Address ----
//       const address = safeString(
//         orderData.address || orderData.add || orderData.shippingAddress?.address
//       );
//       const pincode = safeString(
//         orderData.pincode ||
//           orderData.pin ||
//           orderData.shippingAddress?.postalCode ||
//           orderData.shippingAddress?.pincode
//       );
//       const city = safeString(orderData.city || orderData.shippingAddress?.city);
//       const state = safeString(orderData.state || orderData.shippingAddress?.state);
//       const country = safeString(
//         orderData.country || orderData.shippingAddress?.country,
//         "India"
//       );

//       // ---- Weight ----
//       let weight = safeNumber(orderData.totalWeight || orderData.weight, 500);
//       if (weight <= 0) weight = 500;

//       // ---- Payment ----
//       const paymentMethod = safeString(orderData.paymentMethod).toLowerCase();
//       const paymentMode = paymentMethod === "cod" ? "COD" : "Prepaid";
//       const totalAmount = safeNumber(orderData.totalAmount, 0);
//       const codAmount = paymentMode === "COD" ? totalAmount : 0;

//       // ---- Validation ----
//       if (!orderId) throw new Error("Order ID required");
//       if (!fullName) throw new Error("Customer name required");
//       if (!phone) throw new Error("Valid phone number required");
//       if (!address) throw new Error("Address required");
//       if (!/^\d{6}$/.test(pincode)) throw new Error("Valid 6-digit pincode required");
//       if (!city) throw new Error("City required");
//       if (!state) throw new Error("State required");

//       // ---- Items ----
//       let items = [];
//       if (Array.isArray(orderData.items) && orderData.items.length > 0) {
//         items = orderData.items.map((item) => ({
//           name: safeString(
//             item.name || item.productName || item.title || item.product?.name,
//             "Product"
//           ),
//           qty: safeNumber(item.quantity || item.qty, 1) || 1,
//           price: safeNumber(item.price || item.product?.price, 0),
//         }));
//       } else {
//         items = [{ name: "Product", qty: 1, price: totalAmount || 1 }];
//       }

//       const productsDesc = items
//         .map((item) => `${item.name} x ${item.qty}`)
//         .join(", ")
//         .slice(0, 1000);

//       const totalQuantity = items.reduce((sum, item) => sum + item.qty, 0);

//       // ---- Dimensions ----
//       const length = safeNumber(orderData.length || orderData.shipment_length, 20);
//       const width = safeNumber(orderData.width || orderData.shipment_width, 15);
//       const height = safeNumber(orderData.height || orderData.shipment_height, 10);

//       // ---- Shipment Data ----
//       const shipmentData = {
//         pickup_location: { name: DELHIVERY_PICKUP_LOCATION },
//         shipments: [
//           {
//             name: fullName,
//             phone,
//             add: address,
//             pin: Number(pincode),
//             city,
//             state,
//             country,
//             order: orderId,
//             payment_mode: paymentMode,
//             pickup_location: DELHIVERY_PICKUP_LOCATION,
//             products_desc: productsDesc,
//             quantity: String(totalQuantity),
//             total_amount: String(totalAmount),
//             cod_amount: String(codAmount),
//             weight: String(weight),
//             shipment_length: String(length),
//             shipment_width: String(width),
//             shipment_height: String(height),
//             shipping_mode: "Surface",
//             seller_name: DELHIVERY_PICKUP_LOCATION,
//             seller_add: safeString(orderData.sellerAddress),
//             seller_inv: safeString(orderData.sellerInvoice),
//             return_pin: safeString(orderData.returnPincode),
//             return_city: safeString(orderData.returnCity),
//             return_phone: safeString(orderData.returnPhone),
//             return_add: safeString(orderData.returnAddress),
//             return_state: safeString(orderData.returnState),
//             return_country: safeString(orderData.returnCountry, "India"),
//             hsn_code: safeString(orderData.hsnCode),
//             ewbn: safeString(orderData.ewbn),
//           },
//         ],
//       };

//       console.log("📤 DELHIVERY SHIPMENT DATA:");
//       console.log(JSON.stringify(shipmentData, null, 2));

//       // ---- Form Body ----
//       const formBody = `format=json&data=${encodeURIComponent(
//         JSON.stringify(shipmentData)
//       )}`;

//       // ---- API Call ----
//       const response = await axios.post(
//         `${DELHIVERY_BASE_URL}/api/cmu/create.json`,
//         formBody,
//         {
//           headers: {
//             Authorization: `Token ${token}`,
//             Accept: "application/json",
//             "Content-Type": "application/x-www-form-urlencoded",
//           },
//           timeout: 60000,
//           validateStatus: () => true,
//         }
//       );

//       const data = readResponseData(response);
//       console.log("📥 DELHIVERY CREATE RESPONSE:");
//       console.log(JSON.stringify(data, null, 2));

//       // ---- HTTP Failure ----
//       if (response.status < 200 || response.status >= 300) {
//         return {
//           success: false,
//           message: data?.rmk || data?.message || data?.error || `HTTP ${response.status}`,
//           status: response.status,
//           data,
//         };
//       }

//       // ---- Extract AWB ----
//       let awb = null;
//       if (Array.isArray(data?.packages)) {
//         for (const pkg of data.packages) {
//           awb = pkg?.waybill || pkg?.awb || null;
//           if (awb) break;
//         }
//       }
//       if (!awb && Array.isArray(data?.shipments)) {
//         for (const shipment of data.shipments) {
//           awb = shipment?.waybill || shipment?.awb || null;
//           if (awb) break;
//         }
//       }
//       if (!awb) {
//         awb = data?.waybill || data?.awb || data?.upload_wbn || data?.wbn || null;
//       }

//       if (!awb) {
//         return {
//           success: false,
//           message: data?.rmk || data?.message || "No AWB returned",
//           data,
//         };
//       }

//       // ---- Shipment ID ----
//       const shipmentId =
//         data?.packages?.[0]?.shipment_id ||
//         data?.shipment_id ||
//         data?.job_id ||
//         data?.upload_wbn ||
//         null;

//       console.log("✅ AWB:", awb);
//       console.log("✅ SHIPMENT ID:", shipmentId);

//       // ======================================================
//       // ✅ FIX 2: PDF Generation Skip (ताकि Accept Fail न हो)
//       // ======================================================

//       console.log("🏷️ SKIPPING CUSTOM LABEL DURING ACCEPT (will be generated on demand)");
//       let labelBuffer = null;

//       // (Optional) अगर आप भविष्य में PDF बनाना चाहें तो इस block को uncomment करें,
//       // लेकिन तब भी इसे try-catch में लपेटें ताकि Accept रुके नहीं।
//       /*
//       try {
//         console.log("🏷️ Generating custom label...");
//         labelBuffer = await generateCustomLabel(
//           {
//             orderId,
//             fullName,
//             phone,
//             address,
//             city,
//             state,
//             pincode,
//             paymentMethod,
//             totalAmount,
//             items: Array.isArray(orderData.items) ? orderData.items : [],
//             sellerName: orderData.sellerName || DELHIVERY_PICKUP_LOCATION,
//             sellerAddress: orderData.sellerAddress || "",
//             returnAddress: orderData.returnAddress || "",
//           },
//           String(awb),
//           logoBase64
//         );
//         console.log("✅ CUSTOM LABEL:", labelBuffer?.length || 0, "bytes");
//       } catch (labelErr) {
//         console.warn("⚠️ Label generation failed but order accepted:", labelErr.message);
//         labelBuffer = null;
//       }
//       */

//       // ---- Return ----
//       return {
//         success: true,
//         awb: String(awb),
//         shipmentId,
//         trackingUrl: `https://www.delhivery.com/track/${awb}`,
//         label: labelBuffer, // अभी null है, बाद में डाउनलोड करेंगे
//         contentType: "application/pdf",
//         filename: `Kalashree-Homz-${awb}.pdf`,
//         data,
//       };
//     } catch (error) {
//       console.error("");
//       console.error("========================================");
//       console.error("❌ CREATE SHIPMENT ERROR");
//       console.error("========================================");
//       console.error("MESSAGE:", error.message);
//       console.error("STATUS:", error.response?.status);
//       console.error("DATA:", JSON.stringify(error.response?.data || null, null, 2));
//       console.error("========================================");

//       return {
//         success: false,
//         message: error.message,
//         data: error.response?.data || null,
//       };
//     }
//   },

//   // ==========================================================
//   // GENERATE LABEL (यह अलग से बटन दबाने पर काम करेगा)
//   // ==========================================================

//   generateLabel: async (awbNumber, orderData = null, logoBase64 = null) => {
//     try {
//       const awb = safeString(awbNumber);
//       if (!awb) {
//         throw new Error("AWB required");
//       }

//       // ======================================================
//       // CUSTOM LABEL (अगर orderData दिया गया)
//       // ======================================================

//       if (orderData) {
//         const phone = getCustomerPhone(orderData);
//         const fullName = safeString(
//           orderData.fullName || orderData.name || orderData.shippingAddress?.fullName,
//           "Customer"
//         );
//         const address = safeString(
//           orderData.address || orderData.add || orderData.shippingAddress?.address
//         );
//         const city = safeString(orderData.city || orderData.shippingAddress?.city);
//         const state = safeString(orderData.state || orderData.shippingAddress?.state);
//         const pincode = safeString(
//           orderData.pincode ||
//             orderData.pin ||
//             orderData.shippingAddress?.postalCode ||
//             orderData.shippingAddress?.pincode
//         );
//         const orderId = safeString(orderData.orderId || orderData.order || orderData._id);
//         const paymentMethod = safeString(orderData.paymentMethod, "prepaid");
//         const totalAmount = safeNumber(orderData.totalAmount, 0);
//         const items = Array.isArray(orderData.items) ? orderData.items : [];

//         const labelBuffer = await generateCustomLabel(
//           {
//             orderId,
//             fullName,
//             phone,
//             address,
//             city,
//             state,
//             pincode,
//             paymentMethod,
//             totalAmount,
//             items,
//             sellerName: orderData.sellerName || orderData.seller_name || DELHIVERY_PICKUP_LOCATION,
//             sellerAddress: orderData.sellerAddress || orderData.seller_add || "",
//             returnAddress: orderData.returnAddress || orderData.return_add || "",
//           },
//           awb,
//           logoBase64
//         );

//         return {
//           success: true,
//           label: labelBuffer,
//           contentType: "application/pdf",
//           filename: `Kalashree-Homz-${awb}.pdf`,
//           awb,
//         };
//       }

//       // ======================================================
//       // NATIVE DELHIVERY LABEL (अगर orderData नहीं दिया)
//       // ======================================================

//       const token = getToken();
//       const response = await axios.get(
//         `${DELHIVERY_BASE_URL}/api/p/packing_slip`,
//         {
//           params: { wbns: awb, pdf: "true", pdf_size: "4R" },
//           headers: {
//             Authorization: `Token ${token}`,
//             Accept: "*/*",
//           },
//           responseType: "arraybuffer",
//           timeout: 60000,
//           validateStatus: () => true,
//         }
//       );

//       const buffer = Buffer.from(response.data || []);

//       if (response.status >= 200 && response.status < 300 && isPdfBuffer(buffer)) {
//         return {
//           success: true,
//           label: buffer,
//           contentType: "application/pdf",
//           filename: `Delhivery-${awb}.pdf`,
//           awb,
//         };
//       }

//       const text = buffer.toString("utf8");
//       let json = null;
//       try {
//         json = JSON.parse(text);
//       } catch {
//         json = null;
//       }

//       return {
//         success: false,
//         message: json?.message || json?.error || json?.rmk || `HTTP ${response.status}`,
//         status: response.status,
//         data: json || text,
//       };
//     } catch (error) {
//       console.error("❌ LABEL ERROR:", error.message);
//       return {
//         success: false,
//         message: error.message,
//         status: error.response?.status || null,
//         data: error.response?.data || null,
//       };
//     }
//   },

//   // ==========================================================
//   // TRACK SHIPMENT
//   // ==========================================================

//   trackShipment: async (awbNumber) => {
//     try {
//       const token = getToken();
//       const awb = safeString(awbNumber);
//       if (!awb) {
//         throw new Error("AWB required");
//       }

//       const response = await axios.get(
//         `${DELHIVERY_BASE_URL}/api/cmu/out/json/tracking.php`,
//         {
//           params: { awb },
//           headers: {
//             Authorization: `Token ${token}`,
//             Accept: "application/json",
//           },
//           timeout: 30000,
//           validateStatus: () => true,
//         }
//       );

//       const data = readResponseData(response);
//       console.log("");
//       console.log("========================================");
//       console.log("📍 DELHIVERY TRACK RESPONSE");
//       console.log("========================================");
//       console.log(JSON.stringify(data, null, 2));

//       if (response.status >= 200 && response.status < 300) {
//         return { success: true, awb, data };
//       }

//       return {
//         success: false,
//         message: data?.message || data?.error || data?.rmk || `HTTP ${response.status}`,
//         status: response.status,
//         awb,
//         data,
//       };
//     } catch (error) {
//       console.error("❌ TRACK ERROR:", error.message);
//       return {
//         success: false,
//         message: error.message,
//         status: error.response?.status || null,
//         awb: safeString(awbNumber),
//         data: error.response?.data || null,
//       };
//     }
//   },

//   // ==========================================================
//   // CANCEL SHIPMENT
//   // ==========================================================

//   cancelShipment: async (awbNumber) => {
//     try {
//       const token = getToken();
//       const awb = safeString(awbNumber);
//       if (!awb) {
//         throw new Error("AWB required");
//       }

//       console.log("");
//       console.log("========================================");
//       console.log("🚫 DELHIVERY CANCEL SHIPMENT");
//       console.log("========================================");
//       console.log("AWB:", awb);

//       const apiUrl = `${DELHIVERY_BASE_URL}/api/p/edit`;
//       const requestBody = { waybill: awb, cancellation: "true" };

//       console.log("🌐 API:", apiUrl);
//       console.log("📤 REQUEST BODY:");
//       console.log(JSON.stringify(requestBody, null, 2));

//       const response = await axios.post(apiUrl, requestBody, {
//         headers: {
//           Authorization: `Token ${token}`,
//           Accept: "application/json",
//           "Content-Type": "application/json",
//         },
//         timeout: 30000,
//         validateStatus: () => true,
//       });

//       const data = readResponseData(response);

//       console.log("");
//       console.log("========================================");
//       console.log("📥 DELHIVERY CANCEL RESPONSE");
//       console.log("========================================");
//       console.log("HTTP STATUS:", response.status);
//       console.log("RESPONSE:");
//       console.log(JSON.stringify(data, null, 2));
//       console.log("========================================");

//       if (response.status >= 200 && response.status < 300) {
//         console.log("✅ DELHIVERY CANCELLATION REQUEST ACCEPTED");
//         return {
//           success: true,
//           message: data?.message || data?.rmk || data?.status || data?.success || "Shipment cancellation request accepted",
//           status: response.status,
//           awb,
//           data,
//         };
//       }

//       console.error("❌ DELHIVERY CANCELLATION FAILED");
//       return {
//         success: false,
//         message: data?.message || data?.error || data?.rmk || data?.status || data?.detail || `Delhivery HTTP ${response.status}`,
//         status: response.status,
//         awb,
//         data,
//       };
//     } catch (error) {
//       console.error("");
//       console.error("========================================");
//       console.error("❌ DELHIVERY CANCEL ERROR");
//       console.error("========================================");
//       console.error("MESSAGE:", error.message);
//       console.error("STATUS:", error.response?.status);
//       console.error("DATA:", JSON.stringify(error.response?.data || null, null, 2));
//       console.error("========================================");

//       return {
//         success: false,
//         message: error.message,
//         status: error.response?.status || null,
//         awb: safeString(awbNumber),
//         data: error.response?.data || null,
//       };
//     }
//   },
// };




















// services/delhiveryService.js

import axios from "axios";
import dotenv from "dotenv";
import { generateCustomLabel } from "./customLabelService.js";

dotenv.config();

// ============================================================
// CONFIG
// ============================================================

const DELHIVERY_BASE_URL =
  process.env.DELHIVERY_BASE_URL ||
  "https://track.delhivery.com";

const DELHIVERY_API_TOKEN =
  process.env.DELHIVERY_API_TOKEN;

const DELHIVERY_PICKUP_LOCATION =
  process.env.DELHIVERY_PICKUP_LOCATION ||
  "SHRI KRISHNA SALES";

// ============================================================
// HELPERS
// ============================================================

const safeString = (value, fallback = "") => {
  if (value === null || value === undefined) {
    return fallback;
  }
  return String(value).trim();
};

const safeNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

// ============================================================
// PHONE NORMALIZER
// ============================================================

const normalizePhone = (value) => {
  let phone = safeString(value);
  phone = phone.replace(/\D/g, "");

  if (phone.startsWith("91") && phone.length === 12) {
    phone = phone.substring(2);
  }
  if (phone.startsWith("0") && phone.length === 11) {
    phone = phone.substring(1);
  }
  if (/^[6-9]\d{9}$/.test(phone)) {
    return phone;
  }
  return "";
};

// ============================================================
// GET CUSTOMER PHONE
// ============================================================

const getCustomerPhone = (orderData) => {
  if (!orderData) {
    return "";
  }

  const possiblePhones = [
    orderData.phone,
    orderData.mobile,
    orderData.mobileNumber,
    orderData.contactNumber,
    orderData.customerPhone,
    orderData.phoneNumber,
    orderData.contact,

    orderData.customerMobile,
    orderData.customer_phone,
    orderData.user_phone,
    orderData.userPhone,

    orderData.billing_phone,
    orderData.billingPhone,

    orderData.delivery_phone,
    orderData.deliveryPhone,

    orderData.telephone,

    orderData.customer?.phone,
    orderData.customer?.mobile,
    orderData.customer?.phoneNumber,
    orderData.customer?.mobileNumber,
    orderData.customer?.contact,
    orderData.customer?.contactNumber,

    orderData.user?.phone,
    orderData.user?.mobile,
    orderData.user?.phoneNumber,
    orderData.user?.mobileNumber,
    orderData.user?.contact,

    orderData.billingAddress?.phone,
    orderData.billingAddress?.mobile,
    orderData.billingAddress?.phoneNumber,
    orderData.billingAddress?.mobileNumber,
    orderData.billingAddress?.contact,
    orderData.billingAddress?.contactNumber,
    orderData.billingAddress?.telephone,

    orderData.shippingAddress?.phone,
    orderData.shippingAddress?.mobile,
    orderData.shippingAddress?.mobileNumber,
    orderData.shippingAddress?.contactNumber,
    orderData.shippingAddress?.phoneNumber,
    orderData.shippingAddress?.contact,

    orderData.deliveryAddress?.phone,
    orderData.deliveryAddress?.mobile,
    orderData.deliveryAddress?.mobileNumber,
    orderData.deliveryAddress?.phoneNumber,

    orderData.address?.phone,
    orderData.address?.mobile,
    orderData.address?.phoneNumber,
    orderData.address?.mobileNumber,
    orderData.address?.contact,
  ];

  for (const value of possiblePhones) {
    if (value) {
      const normalized = normalizePhone(value);
      if (normalized) {
        return normalized;
      }
    }
  }

  // Deep search
  const deepFind = (obj, visited = new Set()) => {
    if (!obj || typeof obj !== "object") {
      return null;
    }
    if (visited.has(obj)) {
      return null;
    }
    visited.add(obj);

    for (const key of Object.keys(obj)) {
      const value = obj[key];
      const lower = key.toLowerCase();

      if (
        lower.includes("phone") ||
        lower.includes("mobile") ||
        lower.includes("contact")
      ) {
        if (typeof value !== "object") {
          const normalized = normalizePhone(value);
          if (normalized) {
            return normalized;
          }
        }
      }

      if (typeof value === "object" && value !== null) {
        const found = deepFind(value, visited);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };

  return deepFind(orderData) || "";
};

// ============================================================
// TOKEN
// ============================================================

const getToken = () => {
  if (!DELHIVERY_API_TOKEN) {
    throw new Error("DELHIVERY_API_TOKEN missing in .env");
  }
  return DELHIVERY_API_TOKEN.trim();
};

// ============================================================
// RESPONSE DATA
// ============================================================

const readResponseData = (response) => {
  if (!response) return null;
  if (response.data === null || response.data === undefined) {
    return null;
  }
  if (Buffer.isBuffer(response.data)) {
    const text = response.data.toString("utf8");
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return response.data;
};

// ============================================================
// PDF CHECK
// ============================================================

const isPdfBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer)) {
    return false;
  }
  if (buffer.length < 4) {
    return false;
  }
  return buffer.subarray(0, 4).toString() === "%PDF";
};

// ============================================================
// SERVICE
// ============================================================

export const delhiveryService = {

  // ==========================================================
  // CHECK SERVICEABILITY
  // ==========================================================

  checkServiceability: async (pincode, weight = 500) => {
    try {
      const token = getToken();

      const finalPincode = safeString(pincode);
      let finalWeight = safeNumber(weight, 500);
      if (finalWeight <= 0) finalWeight = 500;

      if (!/^\d{6}$/.test(finalPincode)) {
        throw new Error("Valid 6-digit pincode required");
      }

      const response = await axios.get(
        `${DELHIVERY_BASE_URL}/api/cmu/out/json/check_serviceability.php`,
        {
          params: { pincode: finalPincode, weight: finalWeight },
          headers: {
            Authorization: `Token ${token}`,
            Accept: "application/json",
          },
          timeout: 30000,
          validateStatus: () => true,
        }
      );

      const data = readResponseData(response);
      console.log("📍 DELHIVERY SERVICEABILITY:", JSON.stringify(data, null, 2));

      if (response.status >= 200 && response.status < 300) {
        if (
          data?.status_code === 200 &&
          Array.isArray(data?.available_codes) &&
          data.available_codes.length > 0
        ) {
          const first = data.available_codes[0];
          return {
            success: true,
            serviceable: true,
            deliveryCharge: safeNumber(first?.charge, 0),
            estimatedDays: first?.eta_days || first?.tat || "2-3",
            data,
          };
        }
      }

      return {
        success: false,
        serviceable: false,
        deliveryCharge: 0,
        estimatedDays: null,
        message: data?.message || data?.error || data?.rmk || `HTTP ${response.status}`,
        data,
      };
    } catch (error) {
      console.error("❌ SERVICEABILITY ERROR:", error.message);
      return {
        success: false,
        serviceable: false,
        deliveryCharge: 0,
        estimatedDays: null,
        message: error.message,
        data: error.response?.data || null,
      };
    }
  },

  // ==========================================================
  // CREATE SHIPMENT
  // ==========================================================

  createShipment: async (orderData, logoBase64 = null) => {
    try {
      // अगर Order में पहले से AWB है, तो Reuse करें
      if (orderData.awbNumber) {
        console.log("♻️ Order already has AWB, reusing existing shipment:", orderData.awbNumber);
        return {
          success: true,
          awb: orderData.awbNumber,
          shipmentId: orderData.shipmentId || null,
          trackingUrl: `https://www.delhivery.com/track/${orderData.awbNumber}`,
          label: null,
          message: "Order already has AWB, reusing existing shipment",
          data: null,
        };
      }

      const token = getToken();
      if (!orderData) {
        throw new Error("Order data missing");
      }

      console.log("");
      console.log("========================================");
      console.log("📦 CREATE DELHIVERY SHIPMENT");
      console.log("========================================");

      // ---- Order ID ----
      const orderId = safeString(
        orderData.orderId || orderData.order || orderData._id
      );

      // ---- Customer Name ----
      const fullName = safeString(
        orderData.fullName || orderData.name || orderData.shippingAddress?.fullName,
        "Customer"
      );

      // ---- Phone ----
      const phone = getCustomerPhone(orderData);
      console.log("📱 CUSTOMER PHONE:", phone || "NOT FOUND");

      // ---- Address ----
      const address = safeString(
        orderData.address || orderData.add || orderData.shippingAddress?.address
      );
      const pincode = safeString(
        orderData.pincode ||
          orderData.pin ||
          orderData.shippingAddress?.postalCode ||
          orderData.shippingAddress?.pincode
      );
      const city = safeString(orderData.city || orderData.shippingAddress?.city);
      const state = safeString(orderData.state || orderData.shippingAddress?.state);
      const country = safeString(
        orderData.country || orderData.shippingAddress?.country,
        "India"
      );

      // ---- Weight ----
      let weight = safeNumber(orderData.totalWeight || orderData.weight, 500);
      if (weight <= 0) weight = 500;

      // ---- Payment ----
      const paymentMethod = safeString(orderData.paymentMethod).toLowerCase();
      const paymentMode = paymentMethod === "cod" ? "COD" : "Prepaid";
      const totalAmount = safeNumber(orderData.totalAmount, 0);
      const codAmount = paymentMode === "COD" ? totalAmount : 0;

      // ---- Validation ----
      if (!orderId) throw new Error("Order ID required");
      if (!fullName) throw new Error("Customer name required");
      if (!phone) throw new Error("Valid phone number required");
      if (!address) throw new Error("Address required");
      if (!/^\d{6}$/.test(pincode)) throw new Error("Valid 6-digit pincode required");
      if (!city) throw new Error("City required");
      if (!state) throw new Error("State required");

      // ---- Items ----
      let items = [];
      if (Array.isArray(orderData.items) && orderData.items.length > 0) {
        items = orderData.items.map((item) => ({
          name: safeString(
            item.name || item.productName || item.title || item.product?.name,
            "Product"
          ),
          qty: safeNumber(item.quantity || item.qty, 1) || 1,
          price: safeNumber(item.price || item.product?.price, 0),
        }));
      } else {
        items = [{ name: "Product", qty: 1, price: totalAmount || 1 }];
      }

      const productsDesc = items
        .map((item) => `${item.name} x ${item.qty}`)
        .join(", ")
        .slice(0, 1000);

      const totalQuantity = items.reduce((sum, item) => sum + item.qty, 0);

      // ---- Dimensions ----
      const length = safeNumber(orderData.length || orderData.shipment_length, 20);
      const width = safeNumber(orderData.width || orderData.shipment_width, 15);
      const height = safeNumber(orderData.height || orderData.shipment_height, 10);

      // ---- Shipment Data ----
      const shipmentData = {
        pickup_location: { name: DELHIVERY_PICKUP_LOCATION },
        shipments: [
          {
            name: fullName,
            phone,
            add: address,
            pin: Number(pincode),
            city,
            state,
            country,
            order: orderId,
            payment_mode: paymentMode,
            pickup_location: DELHIVERY_PICKUP_LOCATION,
            products_desc: productsDesc,
            quantity: String(totalQuantity),
            total_amount: String(totalAmount),
            cod_amount: String(codAmount),
            weight: String(weight),
            shipment_length: String(length),
            shipment_width: String(width),
            shipment_height: String(height),
            shipping_mode: "Surface",
            seller_name: DELHIVERY_PICKUP_LOCATION,
            seller_add: safeString(orderData.sellerAddress),
            seller_inv: safeString(orderData.sellerInvoice),
            return_pin: safeString(orderData.returnPincode),
            return_city: safeString(orderData.returnCity),
            return_phone: safeString(orderData.returnPhone),
            return_add: safeString(orderData.returnAddress),
            return_state: safeString(orderData.returnState),
            return_country: safeString(orderData.returnCountry, "India"),
            hsn_code: safeString(orderData.hsnCode),
            ewbn: safeString(orderData.ewbn),
          },
        ],
      };

      console.log("📤 DELHIVERY SHIPMENT DATA:");
      console.log(JSON.stringify(shipmentData, null, 2));

      // ---- Form Body ----
      const formBody = `format=json&data=${encodeURIComponent(
        JSON.stringify(shipmentData)
      )}`;

      // ---- API Call ----
      const response = await axios.post(
        `${DELHIVERY_BASE_URL}/api/cmu/create.json`,
        formBody,
        {
          headers: {
            Authorization: `Token ${token}`,
            Accept: "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 60000,
          validateStatus: () => true,
        }
      );

      const data = readResponseData(response);
      console.log("📥 DELHIVERY CREATE RESPONSE:");
      console.log(JSON.stringify(data, null, 2));

      // ---- HTTP Failure ----
      if (response.status < 200 || response.status >= 300) {
        return {
          success: false,
          message: data?.rmk || data?.message || data?.error || `HTTP ${response.status}`,
          status: response.status,
          data,
        };
      }

      // ---- Extract AWB ----
      let awb = null;
      if (Array.isArray(data?.packages)) {
        for (const pkg of data.packages) {
          awb = pkg?.waybill || pkg?.awb || null;
          if (awb) break;
        }
      }
      if (!awb && Array.isArray(data?.shipments)) {
        for (const shipment of data.shipments) {
          awb = shipment?.waybill || shipment?.awb || null;
          if (awb) break;
        }
      }
      if (!awb) {
        awb = data?.waybill || data?.awb || data?.upload_wbn || data?.wbn || null;
      }

      if (!awb) {
        return {
          success: false,
          message: data?.rmk || data?.message || "No AWB returned",
          data,
        };
      }

      // ---- Shipment ID ----
      const shipmentId =
        data?.packages?.[0]?.shipment_id ||
        data?.shipment_id ||
        data?.job_id ||
        data?.upload_wbn ||
        null;

      console.log("✅ AWB:", awb);
      console.log("✅ SHIPMENT ID:", shipmentId);

      // ---- Skip PDF Generation during Accept ----
      console.log("🏷️ SKIPPING CUSTOM LABEL DURING ACCEPT (will be generated on demand)");

      return {
        success: true,
        awb: String(awb),
        shipmentId,
        trackingUrl: `https://www.delhivery.com/track/${awb}`,
        label: null,
        contentType: "application/pdf",
        filename: `Kalashree-Homz-${awb}.pdf`,
        data,
      };
    } catch (error) {
      console.error("");
      console.error("========================================");
      console.error("❌ CREATE SHIPMENT ERROR");
      console.error("========================================");
      console.error("MESSAGE:", error.message);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", JSON.stringify(error.response?.data || null, null, 2));
      console.error("========================================");

      return {
        success: false,
        message: error.message,
        data: error.response?.data || null,
      };
    }
  },

  // ==========================================================
  // GENERATE LABEL – SMART (S3 link from JSON) ✅
  // ==========================================================

  generateLabel: async (awbNumber, orderData = null, logoBase64 = null) => {
    try {
      const awb = safeString(awbNumber);
      if (!awb) {
        throw new Error("AWB required");
      }

      // ======================================================
      // CUSTOM LABEL (अगर orderData दिया गया – अब हम यहाँ नहीं आते)
      // ======================================================
      if (orderData) {
        const phone = getCustomerPhone(orderData);
        const fullName = safeString(
          orderData.fullName || orderData.name || orderData.shippingAddress?.fullName,
          "Customer"
        );
        const address = safeString(
          orderData.address || orderData.add || orderData.shippingAddress?.address
        );
        const city = safeString(orderData.city || orderData.shippingAddress?.city);
        const state = safeString(orderData.state || orderData.shippingAddress?.state);
        const pincode = safeString(
          orderData.pincode ||
            orderData.pin ||
            orderData.shippingAddress?.postalCode ||
            orderData.shippingAddress?.pincode
        );
        const orderId = safeString(orderData.orderId || orderData.order || orderData._id);
        const paymentMethod = safeString(orderData.paymentMethod, "prepaid");
        const totalAmount = safeNumber(orderData.totalAmount, 0);
        const items = Array.isArray(orderData.items) ? orderData.items : [];

        const labelBuffer = await generateCustomLabel(
          {
            orderId,
            fullName,
            phone,
            address,
            city,
            state,
            pincode,
            paymentMethod,
            totalAmount,
            items,
            sellerName: orderData.sellerName || orderData.seller_name || DELHIVERY_PICKUP_LOCATION,
            sellerAddress: orderData.sellerAddress || orderData.seller_add || "",
            returnAddress: orderData.returnAddress || orderData.return_add || "",
          },
          awb,
          logoBase64
        );

        return {
          success: true,
          label: labelBuffer,
          contentType: "application/pdf",
          filename: `Kalashree-Homz-${awb}.pdf`,
          awb,
        };
      }

      // ======================================================
      // NATIVE DELHIVERY LABEL – pdf=true returns JSON with S3 link
      // ======================================================

      const token = getToken();

      console.log("");
      console.log("========================================");
      console.log("📥 FETCHING DELHIVERY NATIVE LABEL");
      console.log("========================================");
      console.log("AWB:", awb);

      // First call: pdf=true to get JSON with S3 link
      const response = await axios.get(
        `${DELHIVERY_BASE_URL}/api/p/packing_slip`,
        {
          params: {
            wbns: awb,
            pdf: "true",
            pdf_size: "4R",
          },
          headers: {
            Authorization: `Token ${token}`,
            Accept: "*/*",
          },
          responseType: "arraybuffer",
          timeout: 60000,
          validateStatus: () => true,
        }
      );

      const buffer = Buffer.from(response.data || []);
      const status = response.status;

      console.log("HTTP STATUS:", status);
      console.log("BUFFER SIZE:", buffer.length, "bytes");

      // If it's already a PDF, return it directly (fallback)
      if (status >= 200 && status < 300 && isPdfBuffer(buffer)) {
        console.log("✅ VALID PDF RECEIVED DIRECTLY");
        return {
          success: true,
          label: buffer,
          contentType: "application/pdf",
          filename: `Delhivery-${awb}.pdf`,
          awb,
        };
      }

      // Parse response as text/JSON
      let responseText = buffer.toString("utf8");
      let json = null;
      try {
        json = JSON.parse(responseText);
      } catch {
        json = null;
      }

      console.log("RESPONSE PREVIEW (first 500 chars):");
      console.log(responseText.substring(0, 500));

      if (json) {
        console.log("PARSED JSON:", JSON.stringify(json, null, 2));

        // Look for PDF URL in various possible keys
        let pdfUrl = null;

        // First check for 'packages' array (common format)
        if (Array.isArray(json.packages) && json.packages.length > 0) {
          for (const pkg of json.packages) {
            pdfUrl = pkg?.pdf_download_link || pkg?.pdf_url || pkg?.s3_link || pkg?.label_url || null;
            if (pdfUrl) break;
          }
        }

        // If not found, try other top-level keys
        if (!pdfUrl) {
          pdfUrl =
            json?.pdf_download_link ||
            json?.pdf_url ||
            json?.s3_link ||
            json?.label_url ||
            json?.url ||
            json?.link ||
            json?.data?.pdf_download_link ||
            json?.data?.pdf_url ||
            json?.data?.s3_link ||
            null;
        }

        if (pdfUrl && typeof pdfUrl === "string" && pdfUrl.startsWith("http")) {
          console.log("🔗 PDF URL FOUND:", pdfUrl);

          // Download PDF from the URL
          const pdfResponse = await axios.get(pdfUrl, {
            responseType: "arraybuffer",
            timeout: 60000,
          });

          const pdfBuffer = Buffer.from(pdfResponse.data || []);
          if (pdfBuffer.length > 0 && isPdfBuffer(pdfBuffer)) {
            console.log("✅ PDF DOWNLOADED FROM S3 LINK");
            return {
              success: true,
              label: pdfBuffer,
              contentType: "application/pdf",
              filename: `Delhivery-${awb}.pdf`,
              awb,
            };
          } else {
            console.error("❌ DOWNLOADED PDF IS INVALID");
            return {
              success: false,
              message: "Downloaded PDF from S3 is invalid or empty",
              status: pdfResponse.status,
              data: json,
            };
          }
        }

        // No PDF URL found – return the error from JSON
        return {
          success: false,
          message: json?.message || json?.error || json?.rmk || json?.status || "Delhivery returned error (JSON)",
          status: status,
          data: json,
        };
      }

      // If it's HTML or plain text
      const isHtml = responseText.trim().startsWith("<") || responseText.includes("<!DOCTYPE");
      if (isHtml) {
        const match = responseText.match(/<title>(.*?)<\/title>/i);
        const title = match ? match[1] : "HTML error page";
        return {
          success: false,
          message: `Delhivery returned HTML error: ${title}`,
          status: status,
          data: responseText.substring(0, 500),
        };
      }

      // Fallback
      return {
        success: false,
        message: `Unexpected response from Delhivery (HTTP ${status}) – not PDF or JSON`,
        status: status,
        data: responseText.substring(0, 500),
      };
    } catch (error) {
      console.error("❌ LABEL ERROR:", error.message);
      return {
        success: false,
        message: error.message,
        status: error.response?.status || null,
        data: error.response?.data || null,
      };
    }
  },

  // ==========================================================
  // TRACK SHIPMENT
  // ==========================================================

  trackShipment: async (awbNumber) => {
    try {
      const token = getToken();
      const awb = safeString(awbNumber);
      if (!awb) {
        throw new Error("AWB required");
      }

      const response = await axios.get(
        `${DELHIVERY_BASE_URL}/api/cmu/out/json/tracking.php`,
        {
          params: { awb },
          headers: {
            Authorization: `Token ${token}`,
            Accept: "application/json",
          },
          timeout: 30000,
          validateStatus: () => true,
        }
      );

      const data = readResponseData(response);
      console.log("");
      console.log("========================================");
      console.log("📍 DELHIVERY TRACK RESPONSE");
      console.log("========================================");
      console.log(JSON.stringify(data, null, 2));

      if (response.status >= 200 && response.status < 300) {
        return { success: true, awb, data };
      }

      return {
        success: false,
        message: data?.message || data?.error || data?.rmk || `HTTP ${response.status}`,
        status: response.status,
        awb,
        data,
      };
    } catch (error) {
      console.error("❌ TRACK ERROR:", error.message);
      return {
        success: false,
        message: error.message,
        status: error.response?.status || null,
        awb: safeString(awbNumber),
        data: error.response?.data || null,
      };
    }
  },

  // ==========================================================
  // CANCEL SHIPMENT
  // ==========================================================

  cancelShipment: async (awbNumber) => {
    try {
      const token = getToken();
      const awb = safeString(awbNumber);
      if (!awb) {
        throw new Error("AWB required");
      }

      console.log("");
      console.log("========================================");
      console.log("🚫 DELHIVERY CANCEL SHIPMENT");
      console.log("========================================");
      console.log("AWB:", awb);

      const apiUrl = `${DELHIVERY_BASE_URL}/api/p/edit`;
      const requestBody = { waybill: awb, cancellation: "true" };

      console.log("🌐 API:", apiUrl);
      console.log("📤 REQUEST BODY:");
      console.log(JSON.stringify(requestBody, null, 2));

      const response = await axios.post(apiUrl, requestBody, {
        headers: {
          Authorization: `Token ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        timeout: 30000,
        validateStatus: () => true,
      });

      const data = readResponseData(response);

      console.log("");
      console.log("========================================");
      console.log("📥 DELHIVERY CANCEL RESPONSE");
      console.log("========================================");
      console.log("HTTP STATUS:", response.status);
      console.log("RESPONSE:");
      console.log(JSON.stringify(data, null, 2));
      console.log("========================================");

      if (response.status >= 200 && response.status < 300) {
        console.log("✅ DELHIVERY CANCELLATION REQUEST ACCEPTED");
        return {
          success: true,
          message: data?.message || data?.rmk || data?.status || data?.success || "Shipment cancellation request accepted",
          status: response.status,
          awb,
          data,
        };
      }

      console.error("❌ DELHIVERY CANCELLATION FAILED");
      return {
        success: false,
        message: data?.message || data?.error || data?.rmk || data?.status || data?.detail || `Delhivery HTTP ${response.status}`,
        status: response.status,
        awb,
        data,
      };
    } catch (error) {
      console.error("");
      console.error("========================================");
      console.error("❌ DELHIVERY CANCEL ERROR");
      console.error("========================================");
      console.error("MESSAGE:", error.message);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", JSON.stringify(error.response?.data || null, null, 2));
      console.error("========================================");

      return {
        success: false,
        message: error.message,
        status: error.response?.status || null,
        awb: safeString(awbNumber),
        data: error.response?.data || null,
      };
    }
  },
};
