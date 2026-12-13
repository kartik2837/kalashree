
// // controllers/orderController.js
// import Order from '../models/Order.js';
// import Product from '../models/Product.js';
// import { delhiveryService } from '../services/delhiveryService.js';

// // ───────────────────────────────────────────────────────────────
// // CREATE ORDER
// // ───────────────────────────────────────────────────────────────
// export const createOrder = async (req, res) => {
//   try {
//     const {
//       items,
//       totalAmount,
//       shippingAddress,
//       paymentMethod,
//       fullName,
//       email,
//       phone,
//       address,
//       city,
//       state,
//       pincode,
//       subtotal,
//       gst,
//       deliveryFee,
//       couponCode,
//       couponDiscount,
//       couponApplied,
//     } = req.body;

//     if (!items || items.length === 0) {
//       return res.status(400).json({ message: 'No order items' });
//     }

//     // ✅ Enrich items with actual product name from DB (for new orders)
//     const enrichedItems = await Promise.all(
//       items.map(async (item) => {
//         if (item.productId) {
//           try {
//             const product = await Product.findById(item.productId).select('name');
//             if (product) {
//               item.name = product.name; // overwrite with full name
//             }
//           } catch (error) {
//             console.error(`Error fetching product ${item.productId}:`, error);
//           }
//         }
//         return item;
//       })
//     );

//     const orderData = {
//       user: req.user?._id || null,
//       items: enrichedItems,
//       totalAmount,
//       paymentMethod,
//       fullName: fullName || shippingAddress?.fullName || 'Guest',
//       email: email || shippingAddress?.email || '',
//       phone: phone || shippingAddress?.phone || '',
//       address: address || shippingAddress?.address || '',
//       city: city || shippingAddress?.city || '',
//       state: state || shippingAddress?.state || '',
//       pincode: pincode || shippingAddress?.postalCode || '',
//       subtotal: subtotal || 0,
//       gst: gst || 0,
//       deliveryFee: deliveryFee || 0,
//       shipping: deliveryFee || 0,
//       couponCode: couponCode || null,
//       couponDiscount: couponDiscount || 0,
//       couponApplied: couponApplied || false,
//       orderStatus: 'confirmed',
//       shipmentStatus: 'pending',
//     };

//     const order = new Order(orderData);
//     await order.save();

//     if (!order.orderId) {
//       const count = await Order.countDocuments();
//       order.orderId = `ORD${String(count + 1).padStart(6, '0')}`;
//       await order.save();
//     }

//     console.log(`📦 Order created: ${order.orderId}`);
//     res.status(201).json({ success: true, order });
//   } catch (error) {
//     console.error('Create order error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // ACCEPT ORDER → GENERATE AWB + LABEL
// // ───────────────────────────────────────────────────────────────
// export const acceptOrder = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);
//     if (!order) return res.status(404).json({ message: 'Order not found' });
//     if (order.orderStatus !== 'confirmed') {
//       return res.status(400).json({ message: 'Order already processed' });
//     }

//     const orderItems = Array.isArray(order.items) ? order.items : [];

//     // ✅ Enrich items with product name from DB (for old orders too)
//     const enrichedItems = await Promise.all(
//       orderItems.map(async (item) => {
//         if (item.productId) {
//           try {
//             const product = await Product.findById(item.productId).select('name');
//             if (product && product.name) {
//               item.name = product.name; // overwrite with full name
//             }
//           } catch (error) {
//             console.error(`Error fetching product ${item.productId}:`, error);
//           }
//         }
//         return item;
//       })
//     );

//     // ✅ CRITICAL: Save enriched items back to order (so future label downloads get correct names)
//     order.items = enrichedItems;

//     // Create shipment with enriched items
//     const shipmentResult = await delhiveryService.createShipment({
//       orderId: order.orderId,
//       fullName: order.fullName,
//       email: order.email,
//       phone: order.phone,
//       address: order.address,
//       city: order.city,
//       state: order.state,
//       pincode: order.pincode,
//       items: enrichedItems,
//       totalAmount: order.totalAmount,
//       paymentMethod: order.paymentMethod,
//       totalWeight: 1.0,
//     });

//     if (!shipmentResult.success) {
//       return res.status(500).json({ message: 'Failed to generate AWB' });
//     }

//     order.awbNumber = shipmentResult.awb;
//     order.shipmentId = shipmentResult.shipmentId;
//     order.trackingUrl = shipmentResult.trackingUrl;
//     order.shipmentStatus = 'packed';
//     order.orderStatus = 'accepted';
//     order.adminNotes = (order.adminNotes || '') + ' | Order accepted, AWB generated.';

//     // ✅ Save order with enriched items and shipment data
//     await order.save();

//     res.json({
//       success: true,
//       message: 'Order accepted, AWB generated. Tracking updates will come via webhook.',
//       order,
//     });
//   } catch (error) {
//     console.error('Accept order error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // REJECT ORDER
// // ───────────────────────────────────────────────────────────────
// export const rejectOrder = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);
//     if (!order) return res.status(404).json({ message: 'Order not found' });
//     if (order.orderStatus !== 'confirmed') {
//       return res.status(400).json({ message: 'Order already processed' });
//     }

//     order.orderStatus = 'rejected';
//     order.adminNotes = (order.adminNotes || '') + ' | Order rejected.';
//     await order.save();

//     res.json({ success: true, message: 'Order rejected', order });
//   } catch (error) {
//     console.error('Reject order error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // UPDATE SHIPMENT STATUS
// // ───────────────────────────────────────────────────────────────
// export const updateShipmentStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;
//     const valid = ['pending','packed','picked','in_transit','out_for_delivery','delivered','cancelled'];
//     if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status' });

//     const order = await Order.findById(id);
//     if (!order) return res.status(404).json({ message: 'Order not found' });

//     order.shipmentStatus = status;
//     if (status === 'delivered') {
//       order.orderStatus = 'delivered';
//     }
//     await order.save();

//     res.json({ success: true, message: `Status updated to ${status}`, order });
//   } catch (error) {
//     console.error('Update shipment status error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // GET MY ORDERS
// // ───────────────────────────────────────────────────────────────
// export const getMyOrders = async (req, res) => {
//   try {
//     const orders = await Order.find({ user: req.user._id })
//       .populate('items.product', 'name images price')
//       .sort('-createdAt');
//     res.json(orders);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // GET ORDER BY ID
// // ───────────────────────────────────────────────────────────────
// export const getOrderById = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id)
//       .populate('user', 'name email')
//       .populate('items.product', 'name images price');
//     if (!order) return res.status(404).json({ message: 'Order not found' });
//     if (req.user && order.user && order.user._id?.toString() !== req.user._id?.toString() && req.user.role !== 'admin') {
//       return res.status(403).json({ message: 'Not authorized' });
//     }
//     res.json(order);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ───────────────────────────────────────────────────────────────
// // CANCEL ORDER (CUSTOMER)
// // ───────────────────────────────────────────────────────────────
// export const cancelOrderByCustomer = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);
//     if (!order) {
//       return res.status(404).json({ success: false, message: 'Order not found' });
//     }

//     if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
//       return res.status(403).json({ success: false, message: 'Not authorized' });
//     }

//     if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
//       return res.status(400).json({ success: false, message: 'Order cannot be cancelled' });
//     }

//     if (order.awbNumber) {
//       const result = await delhiveryService.cancelShipment(order.awbNumber);
//       if (!result.success) {
//         return res.status(400).json({ success: false, message: result.message });
//       }
//     }

//     order.orderStatus = 'cancelled';
//     order.shipmentStatus = 'cancelled';
//     await order.save();

//     res.json({ success: true, message: 'Order cancelled successfully', order });
//   } catch (error) {
//     console.error('Cancel order error:', error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };






























import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { delhiveryService } from "../services/delhiveryService.js";

// ============================================================
// CREATE ORDER
// ============================================================

export const createOrder = async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      fullName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      subtotal,
      gst,
      deliveryFee,
      couponCode,
      couponDiscount,
      couponApplied,
    } = req.body;

    // ========================================================
    // VALIDATE ITEMS
    // ========================================================

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No order items",
      });
    }

    // ========================================================
    // ENRICH PRODUCTS
    // ========================================================

    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        const updatedItem = {
          ...(item?.toObject?.() || item),
        };

        if (item?.productId) {
          try {
            const product = await Product.findById(
              item.productId
            ).select("name");

            if (product?.name) {
              updatedItem.name = product.name;
            }
          } catch (error) {
            console.error(
              `❌ Product fetch error ${item.productId}:`,
              error.message
            );
          }
        }

        return updatedItem;
      })
    );

    // ========================================================
    // ORDER DATA
    // ========================================================

    const orderData = {
      user: req.user?._id || null,

      items: enrichedItems,

      totalAmount: Number(totalAmount || 0),

      paymentMethod:
        paymentMethod || "prepaid",

      fullName:
        fullName ||
        shippingAddress?.fullName ||
        "Guest",

      email:
        email ||
        shippingAddress?.email ||
        "",

      phone:
        phone ||
        shippingAddress?.phone ||
        "",

      address:
        address ||
        shippingAddress?.address ||
        "",

      city:
        city ||
        shippingAddress?.city ||
        "",

      state:
        state ||
        shippingAddress?.state ||
        "",

      pincode:
        pincode ||
        shippingAddress?.postalCode ||
        shippingAddress?.pincode ||
        "",

      subtotal: Number(subtotal || 0),

      gst: Number(gst || 0),

      deliveryFee: Number(deliveryFee || 0),

      shipping: Number(deliveryFee || 0),

      couponCode:
        couponCode || null,

      couponDiscount:
        Number(couponDiscount || 0),

      couponApplied:
        Boolean(couponApplied),

      // IMPORTANT
      orderStatus: "confirmed",

      shipmentStatus: "pending",
    };

    // ========================================================
    // SAVE
    // ========================================================

    const order = new Order(orderData);

    await order.save();

    // ========================================================
    // ORDER ID
    // ========================================================

    if (!order.orderId) {
      const count = await Order.countDocuments();

      order.orderId =
        `ORD${String(count + 1).padStart(6, "0")}`;

      await order.save();
    }

    console.log("");
    console.log("========================================");
    console.log("📦 ORDER CREATED");
    console.log("========================================");
    console.log("Mongo ID:", order._id);
    console.log("Order ID:", order.orderId);
    console.log("Status:", order.orderStatus);
    console.log("Payment:", order.paymentMethod);
    console.log("========================================");

    return res.status(201).json({
      success: true,
      order,
    });

  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("❌ CREATE ORDER ERROR");
    console.error("========================================");
    console.error(error);
    console.error("========================================");

    return res.status(500).json({
      success: false,
      message:
        error?.message ||
        "Failed to create order",
    });
  }
};

// ============================================================
// ACCEPT ORDER
// CREATE DELHIVERY SHIPMENT
// GENERATE AWB
// ============================================================

export const acceptOrder = async (req, res) => {
  try {
    console.log("");
    console.log("========================================");
    console.log("🚚 ACCEPT ORDER");
    console.log("========================================");

    const mongoOrderId = req.params.id;

    console.log(
      "Mongo Order ID:",
      mongoOrderId
    );

    // ========================================================
    // FIND ORDER
    // ========================================================

    const order = await Order.findById(
      mongoOrderId
    );

    if (!order) {
      console.log("❌ ORDER NOT FOUND");

      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    console.log("");
    console.log("📦 ORDER INFORMATION");
    console.log("----------------------------------------");
    console.log("Mongo ID:", order._id);
    console.log("Order ID:", order.orderId);
    console.log("Order Status:", order.orderStatus);
    console.log(
      "Shipment Status:",
      order.shipmentStatus
    );
    console.log(
      "Existing AWB:",
      order.awbNumber || "NONE"
    );
    console.log("----------------------------------------");

    // ========================================================
    // IMPORTANT
    // ALREADY ACCEPTED ORDER
    // ========================================================

    if (
      order.orderStatus === "accepted" ||
      order.awbNumber
    ) {
      console.log(
        "⚠️ ORDER ALREADY ACCEPTED / AWB EXISTS"
      );

      return res.status(400).json({
        success: false,
        message:
          "Order already accepted or AWB already generated",
        orderStatus:
          order.orderStatus,
        awbNumber:
          order.awbNumber || null,
      });
    }

    // ========================================================
    // ONLY CONFIRMED ORDER CAN BE ACCEPTED
    // ========================================================

    if (
      order.orderStatus !== "confirmed"
    ) {
      console.log("");
      console.log(
        "❌ INVALID ORDER STATUS FOR ACCEPT"
      );

      console.log(
        "Expected:",
        "confirmed"
      );

      console.log(
        "Received:",
        order.orderStatus
      );

      return res.status(400).json({
        success: false,
        message:
          `Order cannot be accepted because current status is "${order.orderStatus}"`,
        orderStatus:
          order.orderStatus,
      });
    }

    // ========================================================
    // VALIDATE CUSTOMER DATA
    // ========================================================

    if (!order.fullName) {
      return res.status(400).json({
        success: false,
        message:
          "Customer name is missing",
      });
    }

    if (!order.phone) {
      return res.status(400).json({
        success: false,
        message:
          "Customer phone is missing",
      });
    }

    if (!order.address) {
      return res.status(400).json({
        success: false,
        message:
          "Customer address is missing",
      });
    }

    if (!order.city) {
      return res.status(400).json({
        success: false,
        message:
          "Customer city is missing",
      });
    }

    if (!order.state) {
      return res.status(400).json({
        success: false,
        message:
          "Customer state is missing",
      });
    }

    if (!order.pincode) {
      return res.status(400).json({
        success: false,
        message:
          "Customer pincode is missing",
      });
    }

    // ========================================================
    // ENRICH ITEMS
    // ========================================================

    const orderItems =
      Array.isArray(order.items)
        ? order.items
        : [];

    const enrichedItems =
      await Promise.all(
        orderItems.map(
          async (item) => {
            const updatedItem = {
              ...(item?.toObject?.() ||
                item),
            };

            if (
              item?.productId
            ) {
              try {
                const product =
                  await Product.findById(
                    item.productId
                  ).select(
                    "name"
                  );

                if (
                  product?.name
                ) {
                  updatedItem.name =
                    product.name;
                }
              } catch (
                productError
              ) {
                console.error(
                  "Product enrichment error:",
                  productError.message
                );
              }
            }

            return updatedItem;
          }
        )
      );

    // ========================================================
    // DELHIVERY REQUEST
    // ========================================================

    const shipmentPayload = {
      orderId:
        order.orderId,

      fullName:
        order.fullName,

      email:
        order.email || "",

      phone:
        order.phone,

      address:
        order.address,

      city:
        order.city,

      state:
        order.state,

      pincode:
        String(order.pincode),

      items:
        enrichedItems,

      totalAmount:
        Number(order.totalAmount || 0),

      paymentMethod:
        order.paymentMethod ||
        "prepaid",

      totalWeight:
        1.0,
    };

    console.log("");
    console.log("========================================");
    console.log("📤 DELHIVERY SHIPMENT REQUEST");
    console.log("========================================");

    console.log(
      JSON.stringify(
        shipmentPayload,
        null,
        2
      )
    );

    // ========================================================
    // CREATE SHIPMENT
    // ========================================================

    let shipmentResult;

    try {
      shipmentResult =
        await delhiveryService.createShipment(
          shipmentPayload
        );
    } catch (delhiveryError) {
      console.error("");
      console.error(
        "❌ DELHIVERY SERVICE THROW ERROR"
      );

      console.error(
        delhiveryError?.message
      );

      console.error(
        delhiveryError?.stack
      );

      return res.status(500).json({
        success: false,
        message:
          delhiveryError?.message ||
          "Delhivery shipment creation failed",
      });
    }

    // ========================================================
    // DELHIVERY RESPONSE
    // ========================================================

    console.log("");
    console.log("========================================");
    console.log("📥 DELHIVERY RESPONSE");
    console.log("========================================");

    console.log(
      JSON.stringify(
        shipmentResult,
        null,
        2
      )
    );

    // ========================================================
    // CHECK RESULT
    // ========================================================

    if (
      !shipmentResult ||
      !shipmentResult.success
    ) {
      console.log(
        "❌ DELHIVERY SHIPMENT FAILED"
      );

      return res.status(500).json({
        success: false,

        message:
          shipmentResult?.message ||
          "Failed to create Delhivery shipment",

        data:
          shipmentResult?.data ||
          null,
      });
    }

    // ========================================================
    // CHECK AWB
    // ========================================================

    if (
      !shipmentResult.awb
    ) {
      console.error(
        "❌ AWB NOT RETURNED BY DELHIVERY"
      );

      return res.status(500).json({
        success: false,

        message:
          "Shipment created but AWB was not returned",

        data:
          shipmentResult,
      });
    }

    // ========================================================
    // SAVE DELHIVERY DATA
    // ========================================================

    order.awbNumber =
      shipmentResult.awb;

    order.shipmentId =
      shipmentResult.shipmentId ||
      null;

    order.trackingUrl =
      shipmentResult.trackingUrl ||
      null;

    order.shipmentStatus =
      "packed";

    order.orderStatus =
      "accepted";

    order.adminNotes =
      `${order.adminNotes || ""} | Order accepted, AWB generated: ${order.awbNumber}`
        .trim();

    await order.save();

    // ========================================================
    // SUCCESS
    // ========================================================

    console.log("");
    console.log("========================================");
    console.log("✅ ORDER ACCEPTED SUCCESSFULLY");
    console.log("========================================");

    console.log(
      "Order:",
      order.orderId
    );

    console.log(
      "AWB:",
      order.awbNumber
    );

    console.log(
      "Shipment:",
      order.shipmentStatus
    );

    console.log(
      "Order Status:",
      order.orderStatus
    );

    console.log("========================================");

    return res.status(200).json({
      success: true,

      message:
        "Order accepted and AWB generated successfully",

      order,
    });

  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("❌ ACCEPT ORDER ERROR");
    console.error("========================================");

    console.error(
      "Message:",
      error?.message
    );

    console.error(
      "Stack:",
      error?.stack
    );

    console.error("========================================");

    return res.status(500).json({
      success: false,

      message:
        error?.message ||
        "Failed to accept order",
    });
  }
};

// ============================================================
// REJECT ORDER
// ============================================================

export const rejectOrder = async (
  req,
  res
) => {
  try {
    const order =
      await Order.findById(
        req.params.id
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      order.orderStatus !==
      "confirmed"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Order already processed",
      });
    }

    order.orderStatus =
      "rejected";

    order.adminNotes =
      `${order.adminNotes || ""} | Order rejected.`
        .trim();

    await order.save();

    return res.json({
      success: true,
      message:
        "Order rejected",
      order,
    });

  } catch (error) {
    console.error(
      "❌ Reject order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error?.message ||
        "Failed to reject order",
    });
  }
};

// ============================================================
// UPDATE SHIPMENT STATUS
// ============================================================

export const updateShipmentStatus =
  async (req, res) => {
    try {
      const {
        id,
      } = req.params;

      const {
        status,
      } = req.body;

      const validStatuses = [
        "pending",
        "packed",
        "picked",
        "in_transit",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ];

      if (
        !validStatuses.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid shipment status",
          validStatuses,
        });
      }

      const order =
        await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        });
      }

      order.shipmentStatus =
        status;

      if (
        status === "delivered"
      ) {
        order.orderStatus =
          "delivered";
      }

      if (
        status === "cancelled"
      ) {
        order.orderStatus =
          "cancelled";
      }

      await order.save();

      return res.json({
        success: true,

        message:
          `Shipment status updated to ${status}`,

        order,
      });

    } catch (error) {
      console.error(
        "❌ Update shipment status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error?.message ||
          "Failed to update shipment status",
      });
    }
  };

// ============================================================
// GET MY ORDERS
// ============================================================

export const getMyOrders =
  async (req, res) => {
    try {
      if (!req.user?._id) {
        return res.status(401).json({
          success: false,
          message:
            "Please login to view your orders",
        });
      }

      const orders =
        await Order.find({
          user: req.user._id,
        })
          .populate(
            "items.product",
            "name images price"
          )
          .sort("-createdAt");

      return res.json({
        success: true,
        orders,
      });

    } catch (error) {
      console.error(
        "❌ Get my orders error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error?.message ||
          "Failed to get orders",
      });
    }
  };

// ============================================================
// GET ORDER BY ID
// ============================================================

export const getOrderById =
  async (req, res) => {
    try {
      const order =
        await Order.findById(
          req.params.id
        )
          .populate(
            "user",
            "name email"
          )
          .populate(
            "items.product",
            "name images price"
          );

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        });
      }

      // ADMIN
      if (
        req.user?.role ===
        "admin"
      ) {
        return res.json(order);
      }

      // USER ORDER
      if (order.user) {
        const orderUserId =
          order.user._id?.toString();

        const loginUserId =
          req.user?._id?.toString();

        if (
          !loginUserId ||
          orderUserId !==
            loginUserId
        ) {
          return res.status(403).json({
            success: false,
            message:
              "Not authorized",
          });
        }
      }

      // GUEST ORDER
      return res.json(order);

    } catch (error) {
      console.error(
        "❌ Get order error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error?.message ||
          "Failed to get order",
      });
    }
  };

// ============================================================
// CANCEL ORDER
// ============================================================

export const cancelOrderByCustomer =
  async (req, res) => {
    try {
      console.log("");
      console.log(
        "========================================"
      );
      console.log(
        "🛑 CANCEL ORDER"
      );
      console.log(
        "========================================"
      );

      const {
        id,
      } = req.params;

      const order =
        await Order.findById(id);

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            "Order not found",
        });
      }

      const orderUserId =
        order.user
          ? order.user.toString()
          : null;

      const loginUserId =
        req.user?._id
          ? req.user._id.toString()
          : null;

      const isAdmin =
        req.user?.role ===
        "admin";

      if (
        orderUserId &&
        !isAdmin &&
        orderUserId !==
          loginUserId
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Not authorized to cancel this order",
        });
      }

      if (
        order.orderStatus ===
        "delivered"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Delivered order cannot be cancelled",
        });
      }

      if (
        order.orderStatus ===
        "cancelled"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Order is already cancelled",
        });
      }

      // ======================================================
      // CANCEL DELHIVERY
      // ======================================================

      if (
        order.awbNumber
      ) {
        const result =
          await delhiveryService.cancelShipment(
            order.awbNumber
          );

        console.log(
          "Delhivery cancel response:",
          JSON.stringify(
            result,
            null,
            2
          )
        );

        if (
          !result ||
          !result.success
        ) {
          return res.status(400).json({
            success: false,
            message:
              result?.message ||
              "Failed to cancel Delhivery shipment",
            data:
              result?.data ||
              null,
          });
        }
      }

      order.orderStatus =
        "cancelled";

      order.shipmentStatus =
        "cancelled";

      order.adminNotes =
        `${order.adminNotes || ""} | Order cancelled.`
          .trim();

      await order.save();

      return res.status(200).json({
        success: true,

        message:
          "Order cancelled successfully",

        order,
      });

    } catch (error) {
      console.error(
        "❌ Cancel order error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          error?.message ||
          "Failed to cancel order",
      });
    }
  };






// // controllers/orderController.js

// import Order from "../models/Order.js";
// import Product from "../models/Product.js";
// import { delhiveryService } from "../services/delhiveryService.js";

// // ============================================================
// // CREATE ORDER
// // ============================================================

// export const createOrder = async (req, res) => {
//   try {
//     const {
//       items,
//       totalAmount,
//       shippingAddress,
//       paymentMethod,
//       fullName,
//       email,
//       phone,
//       address,
//       city,
//       state,
//       pincode,
//       subtotal,
//       gst,
//       deliveryFee,
//       couponCode,
//       couponDiscount,
//       couponApplied,
//     } = req.body;

//     if (!items || !Array.isArray(items) || items.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "No order items",
//       });
//     }

//     // ========================================================
//     // ENRICH PRODUCTS
//     // ========================================================

//     const enrichedItems = await Promise.all(
//       items.map(async (item) => {
//         const updatedItem = { ...item };

//         if (item.productId) {
//           try {
//             const product = await Product.findById(
//               item.productId
//             ).select("name");

//             if (product) {
//               updatedItem.name = product.name;
//             }
//           } catch (error) {
//             console.error(
//               `Error fetching product ${item.productId}:`,
//               error.message
//             );
//           }
//         }

//         return updatedItem;
//       })
//     );

//     // ========================================================
//     // ORDER DATA
//     // ========================================================

//     const orderData = {
//       user: req.user?._id || null,

//       items: enrichedItems,

//       totalAmount,

//       paymentMethod,

//       fullName:
//         fullName ||
//         shippingAddress?.fullName ||
//         "Guest",

//       email:
//         email ||
//         shippingAddress?.email ||
//         "",

//       phone:
//         phone ||
//         shippingAddress?.phone ||
//         "",

//       address:
//         address ||
//         shippingAddress?.address ||
//         "",

//       city:
//         city ||
//         shippingAddress?.city ||
//         "",

//       state:
//         state ||
//         shippingAddress?.state ||
//         "",

//       pincode:
//         pincode ||
//         shippingAddress?.postalCode ||
//         "",

//       subtotal: subtotal || 0,

//       gst: gst || 0,

//       deliveryFee: deliveryFee || 0,

//       shipping: deliveryFee || 0,

//       couponCode: couponCode || null,

//       couponDiscount: couponDiscount || 0,

//       couponApplied: couponApplied || false,

//       orderStatus: "confirmed",

//       shipmentStatus: "pending",
//     };

//     // ========================================================
//     // SAVE ORDER
//     // ========================================================

//     const order = new Order(orderData);

//     await order.save();

//     // ========================================================
//     // GENERATE ORDER ID
//     // ========================================================

//     if (!order.orderId) {
//       const count = await Order.countDocuments();

//       order.orderId =
//         `ORD${String(count + 1).padStart(6, "0")}`;

//       await order.save();
//     }

//     console.log("");
//     console.log("========================================");
//     console.log("📦 ORDER CREATED");
//     console.log("========================================");
//     console.log("ORDER:", order.orderId);
//     console.log(
//       "USER:",
//       order.user
//         ? order.user.toString()
//         : "GUEST ORDER"
//     );
//     console.log("========================================");

//     return res.status(201).json({
//       success: true,
//       order,
//     });

//   } catch (error) {
//     console.error(
//       "❌ Create order error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // ACCEPT ORDER
// // GENERATE AWB + LABEL
// // ============================================================

// export const acceptOrder = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     if (order.orderStatus !== "confirmed") {
//       return res.status(400).json({
//         success: false,
//         message: "Order already processed",
//       });
//     }

//     // ========================================================
//     // ENRICH ITEMS
//     // ========================================================

//     const orderItems = Array.isArray(order.items)
//       ? order.items
//       : [];

//     const enrichedItems = await Promise.all(
//       orderItems.map(async (item) => {
//         const updatedItem = {
//           ...item.toObject?.() || item,
//         };

//         if (item.productId) {
//           try {
//             const product = await Product.findById(
//               item.productId
//             ).select("name");

//             if (product?.name) {
//               updatedItem.name = product.name;
//             }
//           } catch (error) {
//             console.error(
//               `Error fetching product ${item.productId}:`,
//               error.message
//             );
//           }
//         }

//         return updatedItem;
//       })
//     );

//     order.items = enrichedItems;

//     // ========================================================
//     // CREATE DELHIVERY SHIPMENT
//     // ========================================================

//     console.log("");
//     console.log("========================================");
//     console.log("🚚 ACCEPT ORDER");
//     console.log("========================================");
//     console.log("ORDER:", order.orderId);

//     const shipmentResult =
//       await delhiveryService.createShipment({
//         orderId: order.orderId,

//         fullName: order.fullName,

//         email: order.email,

//         phone: order.phone,

//         address: order.address,

//         city: order.city,

//         state: order.state,

//         pincode: order.pincode,

//         items: enrichedItems,

//         totalAmount: order.totalAmount,

//         paymentMethod: order.paymentMethod,

//         totalWeight: 1.0,
//       });

//     if (
//       !shipmentResult ||
//       !shipmentResult.success
//     ) {
//       return res.status(500).json({
//         success: false,
//         message:
//           shipmentResult?.message ||
//           "Failed to generate AWB",
//         data: shipmentResult?.data || null,
//       });
//     }

//     // ========================================================
//     // SAVE SHIPMENT DATA
//     // ========================================================

//     order.awbNumber = shipmentResult.awb;

//     order.shipmentId =
//       shipmentResult.shipmentId;

//     order.trackingUrl =
//       shipmentResult.trackingUrl;

//     order.shipmentStatus = "packed";

//     order.orderStatus = "accepted";

//     order.adminNotes =
//       `${order.adminNotes || ""} | Order accepted, AWB generated.`
//         .trim();

//     await order.save();

//     console.log("✅ AWB:", order.awbNumber);
//     console.log("✅ ORDER ACCEPTED");

//     return res.json({
//       success: true,
//       message:
//         "Order accepted, AWB generated. Tracking updates will come via webhook.",
//       order,
//     });

//   } catch (error) {
//     console.error(
//       "❌ Accept order error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // REJECT ORDER
// // ============================================================

// export const rejectOrder = async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     if (order.orderStatus !== "confirmed") {
//       return res.status(400).json({
//         success: false,
//         message: "Order already processed",
//       });
//     }

//     order.orderStatus = "rejected";

//     order.adminNotes =
//       `${order.adminNotes || ""} | Order rejected.`
//         .trim();

//     await order.save();

//     return res.json({
//       success: true,
//       message: "Order rejected",
//       order,
//     });

//   } catch (error) {
//     console.error(
//       "❌ Reject order error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // UPDATE SHIPMENT STATUS
// // ============================================================

// export const updateShipmentStatus = async (
//   req,
//   res
// ) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;

//     const validStatuses = [
//       "pending",
//       "packed",
//       "picked",
//       "in_transit",
//       "out_for_delivery",
//       "delivered",
//       "cancelled",
//     ];

//     if (!validStatuses.includes(status)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid shipment status",
//         validStatuses,
//       });
//     }

//     const order = await Order.findById(id);

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     order.shipmentStatus = status;

//     if (status === "delivered") {
//       order.orderStatus = "delivered";
//     }

//     if (status === "cancelled") {
//       order.orderStatus = "cancelled";
//     }

//     await order.save();

//     return res.json({
//       success: true,
//       message:
//         `Shipment status updated to ${status}`,
//       order,
//     });

//   } catch (error) {
//     console.error(
//       "❌ Update shipment status error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // GET MY ORDERS
// // ============================================================

// export const getMyOrders = async (req, res) => {
//   try {
//     if (!req.user?._id) {
//       return res.status(401).json({
//         success: false,
//         message: "Please login to view your orders",
//       });
//     }

//     const orders = await Order.find({
//       user: req.user._id,
//     })
//       .populate(
//         "items.product",
//         "name images price"
//       )
//       .sort("-createdAt");

//     return res.json({
//       success: true,
//       orders,
//     });

//   } catch (error) {
//     console.error(
//       "❌ Get my orders error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // GET ORDER BY ID
// // ============================================================

// export const getOrderById = async (req, res) => {
//   try {
//     const order = await Order.findById(
//       req.params.id
//     )
//       .populate(
//         "user",
//         "name email"
//       )
//       .populate(
//         "items.product",
//         "name images price"
//       );

//     if (!order) {
//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     // ========================================================
//     // ADMIN
//     // ========================================================

//     if (req.user?.role === "admin") {
//       return res.json(order);
//     }

//     // ========================================================
//     // LOGGED-IN USER
//     // ========================================================

//     if (order.user) {
//       const orderUserId =
//         order.user._id?.toString();

//       const loginUserId =
//         req.user?._id?.toString();

//       if (
//         !loginUserId ||
//         orderUserId !== loginUserId
//       ) {
//         return res.status(403).json({
//           success: false,
//           message: "Not authorized",
//         });
//       }
//     }

//     // ========================================================
//     // GUEST ORDER
//     // ========================================================
//     // Guest order me user null ho sakta hai.
//     // Isliye null.toString() nahi karenge.

//     return res.json(order);

//   } catch (error) {
//     console.error(
//       "❌ Get order by ID error:",
//       error
//     );

//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // ============================================================
// // CANCEL ORDER
// // CUSTOMER + GUEST + ADMIN
// // ============================================================

// export const cancelOrderByCustomer = async (
//   req,
//   res
// ) => {
//   try {
//     console.log("");
//     console.log("========================================");
//     console.log("🛑 CUSTOMER ORDER CANCELLATION");
//     console.log("========================================");

//     const { id } = req.params;

//     console.log("📝 ORDER ID:", id);

//     // ========================================================
//     // FIND ORDER
//     // ========================================================

//     const order = await Order.findById(id);

//     if (!order) {
//       console.log("❌ ORDER NOT FOUND");

//       return res.status(404).json({
//         success: false,
//         message: "Order not found",
//       });
//     }

//     // ========================================================
//     // SAFE USER ID
//     // ========================================================

//     const orderUserId = order.user
//       ? order.user.toString()
//       : null;

//     const loginUserId = req.user?._id
//       ? req.user._id.toString()
//       : null;

//     const userRole =
//       req.user?.role || "unknown";

//     const isAdmin =
//       userRole === "admin";

//     console.log(
//       "📦 ORDER:",
//       order.orderId
//     );

//     console.log(
//       "👤 ORDER USER:",
//       orderUserId || "GUEST ORDER"
//     );

//     console.log(
//       "👤 LOGIN USER:",
//       loginUserId || "NO USER"
//     );

//     console.log(
//       "👑 ROLE:",
//       userRole
//     );

//     // ========================================================
//     // AUTHORIZATION
//     // ========================================================

//     // Logged-in user's order
//     if (
//       orderUserId &&
//       !isAdmin &&
//       orderUserId !== loginUserId
//     ) {
//       console.log(
//         "❌ USER NOT AUTHORIZED"
//       );

//       return res.status(403).json({
//         success: false,
//         message:
//           "Not authorized to cancel this order",
//       });
//     }

//     // ========================================================
//     // GUEST ORDER
//     // ========================================================

//     if (!orderUserId) {
//       console.log(
//         "👤 GUEST ORDER DETECTED"
//       );

//       console.log(
//         "⚠️ No login user available"
//       );

//       /*
//        * Guest order ke liye order.user null hai.
//        *
//        * Isliye:
//        *
//        * order.user.toString()
//        *
//        * kabhi nahi karna.
//        *
//        * Production me guest cancellation ke liye
//        * phone/email/OTP verification lagana recommended hai.
//        */
//     }

//     // ========================================================
//     // CHECK ORDER STATUS
//     // ========================================================

//     if (
//       order.orderStatus === "delivered"
//     ) {
//       console.log(
//         "❌ DELIVERED ORDER"
//       );

//       return res.status(400).json({
//         success: false,
//         message:
//           "Delivered order cannot be cancelled",
//       });
//     }

//     if (
//       order.orderStatus === "cancelled"
//     ) {
//       console.log(
//         "❌ ORDER ALREADY CANCELLED"
//       );

//       return res.status(400).json({
//         success: false,
//         message:
//           "Order is already cancelled",
//       });
//     }

//     // ========================================================
//     // CANCEL DELHIVERY SHIPMENT
//     // ========================================================

//     if (order.awbNumber) {
//       console.log("");
//       console.log(
//         "🚚 DELHIVERY CANCELLATION"
//       );

//       console.log(
//         "AWB:",
//         order.awbNumber
//       );

//       const result =
//         await delhiveryService.cancelShipment(
//           order.awbNumber
//         );

//       console.log(
//         "🚚 DELHIVERY RESPONSE:"
//       );

//       console.log(
//         JSON.stringify(
//           result,
//           null,
//           2
//         )
//       );

//       if (
//         !result ||
//         !result.success
//       ) {
//         console.log(
//           "❌ DELHIVERY CANCELLATION FAILED"
//         );

//         return res.status(400).json({
//           success: false,
//           message:
//             result?.message ||
//             "Failed to cancel Delhivery shipment",
//           data:
//             result?.data || null,
//         });
//       }

//       console.log(
//         "✅ DELHIVERY SHIPMENT CANCELLED"
//       );
//     } else {
//       console.log(
//         "ℹ️ NO AWB - ONLY ORDER WILL BE CANCELLED"
//       );
//     }

//     // ========================================================
//     // UPDATE DATABASE
//     // ========================================================

//     order.orderStatus = "cancelled";

//     order.shipmentStatus = "cancelled";

//     order.adminNotes =
//       `${order.adminNotes || ""} | Order cancelled by customer.`
//         .trim();

//     // ========================================================
//     // SAVE
//     // ========================================================

//     await order.save();

//     // ========================================================
//     // SUCCESS LOG
//     // ========================================================

//     console.log("");
//     console.log("========================================");
//     console.log(
//       "✅ ORDER CANCELLED SUCCESSFULLY"
//     );
//     console.log("========================================");

//     console.log(
//       "📦 ORDER:",
//       order.orderId
//     );

//     console.log(
//       "🚚 AWB:",
//       order.awbNumber || "N/A"
//     );

//     console.log(
//       "📌 ORDER STATUS:",
//       order.orderStatus
//     );

//     console.log(
//       "📌 SHIPMENT STATUS:",
//       order.shipmentStatus
//     );

//     console.log("========================================");

//     // ========================================================
//     // RESPONSE
//     // ========================================================

//     return res.status(200).json({
//       success: true,

//       message:
//         "Order cancelled successfully",

//       order,
//     });

//   } catch (error) {
//     console.error("");
//     console.error("========================================");
//     console.error(
//       "❌ CANCEL ORDER ERROR"
//     );
//     console.error("========================================");

//     console.error(
//       error
//     );

//     console.error("========================================");

//     return res.status(500).json({
//       success: false,
//       message:
//         error.message ||
//         "Failed to cancel order",
//     });
//   }
// };
