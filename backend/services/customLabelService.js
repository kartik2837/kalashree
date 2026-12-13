// services/customLabelService.js

import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import bwipjs from "bwip-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// HELPERS
// ============================================================

const safe = (value, fallback = "") => {
  if (value === null || value === undefined) return fallback;
  return String(value).trim();
};

const money = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
};

const extractProductName = (item) => {
  if (!item || typeof item !== "object") return "Product";

  const candidates = [
    item.name,
    item.productName,
    item.title,
    item.description,
    item.details,
    item.fullName,
    item.product_description,
    item.product?.name,
    item.product?.productName,
    item.variant?.name,
    item.options?.name,
  ];

  for (const value of candidates) {
    if (typeof value === "string" && value.trim().length > 1) {
      return value.trim();
    }
  }

  return "Product";
};

// ============================================================
// LOGO
// ============================================================

const loadLogo = () => {
  try {
    const logoPath = path.join(__dirname, "../assets/logo.png");

    if (fs.existsSync(logoPath)) {
      return fs.readFileSync(logoPath);
    }
  } catch (error) {
    console.warn("Logo load error:", error.message);
  }

  return null;
};

// ============================================================
// BARCODE
// ============================================================

const createBarcode = async (value) => {
  return new Promise((resolve, reject) => {
    bwipjs.toBuffer(
      {
        bcid: "code128",
        text: String(value),
        scale: 2,
        height: 14,
        includetext: false,
        paddingwidth: 2,
        paddingheight: 2,
      },
      (error, png) => {
        if (error) reject(error);
        else resolve(png);
      }
    );
  });
};

// ============================================================
// TEXT WRAPPING
// ============================================================

const wrapText = (text, maxChars = 45) => {
  const value = safe(text);
  if (!value) return [];

  const words = value.split(/\s+/);
  const lines = [];

  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;

    if (test.length <= maxChars) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);

  return lines;
};

// ============================================================
// MAIN PDF FUNCTION
// ============================================================

export const generateCustomLabel = async (
  orderData,
  awbNumber,
  logoBase64 = null
) => {
  // ==========================================================
  // ORDER DATA
  // ==========================================================

  const orderId = safe(
    orderData?.orderId ||
      orderData?.order ||
      orderData?._id,
    "N/A"
  );

  const fullName = safe(
    orderData?.fullName ||
      orderData?.name ||
      orderData?.shippingAddress?.fullName,
    "Customer"
  );

  const phone = safe(
    orderData?.phone ||
      orderData?.mobile ||
      orderData?.mobileNumber ||
      orderData?.shippingAddress?.phone,
    ""
  );

  const address = safe(
    orderData?.address ||
      orderData?.add ||
      orderData?.shippingAddress?.address,
    ""
  );

  const city = safe(
    orderData?.city ||
      orderData?.shippingAddress?.city,
    ""
  );

  const state = safe(
    orderData?.state ||
      orderData?.shippingAddress?.state,
    ""
  );

  const pincode = safe(
    orderData?.pincode ||
      orderData?.pin ||
      orderData?.shippingAddress?.pincode,
    ""
  );

  const paymentMethod = safe(
    orderData?.paymentMethod,
    "prepaid"
  ).toLowerCase();

  const paymentMode =
    paymentMethod === "cod" ? "COD" : "PREPAID";

  const shippingMode = safe(
    orderData?.shippingMode ||
      orderData?.shippingMethod ||
      orderData?.deliveryMode,
    "Surface"
  );

  const totalAmount = Number(
    orderData?.totalAmount || 0
  );

  const sellerName = safe(
    orderData?.sellerName ||
      orderData?.seller_name,
    "SHRI KRISHNA SALES"
  );

  const sellerAddress = safe(
    orderData?.sellerAddress ||
      orderData?.seller_add,
    "D-257, Krishna Park, Devli Road, Khanpur, New Delhi"
  );

  const returnAddress = safe(
    orderData?.returnAddress ||
      orderData?.return_add,
    "D-257, Krishna Park, Devli Road, Khanpur, New Delhi"
  );

  // ==========================================================
  // ITEMS
  // ==========================================================

  let items = [];

  if (
    Array.isArray(orderData?.items) &&
    orderData.items.length > 0
  ) {
    items = orderData.items;
  } else {
    items = [
      {
        name: extractProductName(orderData),
        quantity: 1,
        price: totalAmount,
      },
    ];
  }

  let subtotal = 0;

  const productRows = items.map((item) => {
    const name = extractProductName(item);

    const qty =
      Number(
        item?.quantity ||
          item?.qty ||
          1
      ) || 1;

    const price =
      Number(
        item?.price ||
          item?.product?.price ||
          0
      ) || 0;

    const total = price * qty;

    subtotal += total;

    return {
      name,
      qty,
      price,
      total,
    };
  });

  const finalTotal =
    totalAmount > 0
      ? totalAmount
      : subtotal;

  // ==========================================================
  // PDF
  // ==========================================================

  const pdfDoc = await PDFDocument.create();

  // 4 x 6 inch
  const page = pdfDoc.addPage([
    288,
    432,
  ]);

  const { width, height } = page.getSize();

  const font = await pdfDoc.embedFont(
    StandardFonts.Helvetica
  );

  const fontBold = await pdfDoc.embedFont(
    StandardFonts.HelveticaBold
  );

  // ==========================================================
  // COLORS
  // ==========================================================

  const BLACK = rgb(0, 0, 0);
  const GREY = rgb(0.35, 0.35, 0.35);
  const LIGHT_GREY = rgb(0.92, 0.92, 0.92);
  const WHITE = rgb(1, 1, 1);

  // ==========================================================
  // DRAW HELPERS
  // ==========================================================

  const text = (
    value,
    x,
    y,
    size = 8,
    usedFont = font,
    color = BLACK
  ) => {
    page.drawText(safe(value), {
      x,
      y,
      size,
      font: usedFont,
      color,
    });
  };

  const line = (
    x1,
    y1,
    x2,
    y2,
    thickness = 0.7
  ) => {
    page.drawLine({
      start: {
        x: x1,
        y: y1,
      },
      end: {
        x: x2,
        y: y2,
      },
      thickness,
      color: BLACK,
    });
  };

  const box = (
    x,
    y,
    w,
    h,
    fill = null,
    border = BLACK
  ) => {
    page.drawRectangle({
      x,
      y,
      width: w,
      height: h,
      borderColor: border,
      borderWidth: 0.7,
      color: fill || undefined,
    });
  };

  // ==========================================================
  // LOGO
  // ==========================================================

  let logoData = null;

  if (logoBase64) {
    try {
      logoData = Buffer.from(
        logoBase64,
        "base64"
      );
    } catch {
      logoData = null;
    }
  } else {
    logoData = loadLogo();
  }

  // ==========================================================
  // OUTER BORDER
  // ==========================================================

  page.drawRectangle({
    x: 5,
    y: 5,
    width: width - 10,
    height: height - 10,
    borderColor: BLACK,
    borderWidth: 1,
  });

  let y = height - 12;

  // ==========================================================
  // HEADER
  // ==========================================================

  if (logoData) {
    try {
      const logoImage =
        await pdfDoc.embedPng(logoData);

      const maxLogoWidth = 75;
      const maxLogoHeight = 35;

      const scale = Math.min(
        maxLogoWidth / logoImage.width,
        maxLogoHeight / logoImage.height
      );

      const logoWidth =
        logoImage.width * scale;

      const logoHeight =
        logoImage.height * scale;

      page.drawImage(logoImage, {
        x: 10,
        y: y - logoHeight,
        width: logoWidth,
        height: logoHeight,
      });
    } catch (error) {
      console.warn(
        "Logo embed error:",
        error.message
      );
    }
  }

  // Brand
  text(
    "KALASHREE HOMZ",
    92,
    y - 8,
    11,
    fontBold
  );

  text(
    "www.kalashreehomz.com",
    92,
    y - 18,
    6,
    font
  );

  // DELHIVERY style heading
  text(
    "DELHIVERY",
    218,
    y - 8,
    8,
    fontBold
  );

  text(
    "SHIPMENT",
    223,
    y - 18,
    5,
    font
  );

  y -= 43;

  line(8, y, 280, y, 1);

  // ==========================================================
  // AWB SECTION
  // ==========================================================

  y -= 12;

  text(
    `AWB# ${awbNumber}`,
    10,
    y,
    11,
    fontBold
  );

  text(
    `${pincode || "-"}    AWB# ${awbNumber}    FBD/MHI`,
    10,
    y - 12,
    6.5,
    font
  );

  // ==========================================================
  // AWB BARCODE
  // ==========================================================

  try {
    const barcodeBuffer =
      await createBarcode(awbNumber);

    const barcodeImage =
      await pdfDoc.embedPng(
        barcodeBuffer
      );

    const barcodeWidth = 175;
    const barcodeHeight = 40;

    page.drawImage(barcodeImage, {
      x: 10,
      y: y - 60,
      width: barcodeWidth,
      height: barcodeHeight,
    });

    text(
      awbNumber,
      65,
      y - 67,
      7,
      fontBold
    );
  } catch (error) {
    console.warn(
      "AWB barcode error:",
      error.message
    );
  }

  y -= 78;

  line(8, y, 280, y, 1);

  // ==========================================================
  // SHIP TO + PAYMENT SECTION
  // ==========================================================

  y -= 10;

  // Left heading
  text(
    "Ship to -",
    10,
    y,
    7,
    fontBold
  );

  // Payment right
  text(
    `${paymentMode} - ${shippingMode}`,
    180,
    y,
    7,
    fontBold
  );

  y -= 12;

  // Customer
  text(
    fullName,
    10,
    y,
    10,
    fontBold
  );

  y -= 12;

  // Address
  const addressLines = wrapText(
    address,
    35
  );

  for (const addressLine of addressLines.slice(
    0,
    2
  )) {
    text(
      addressLine,
      10,
      y,
      7.5,
      font
    );

    y -= 10;
  }

  // City
  const cityLine = [
    city,
    state ? `(${state})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (cityLine) {
    text(
      cityLine,
      10,
      y,
      7.5,
      font
    );

    y -= 10;
  }

  // PIN
  if (pincode) {
    text(
      `PIN - ${pincode}`,
      10,
      y,
      8,
      fontBold
    );
  }

  // COD amount box
  if (paymentMode === "COD") {
    box(
      185,
      y - 20,
      85,
      42,
      LIGHT_GREY
    );

    text(
      "COD",
      190,
      y + 10,
      8,
      fontBold
    );

    text(
      `INR ${money(finalTotal)}`,
      190,
      y - 3,
      10,
      fontBold
    );

    text(
      "TO COLLECT",
      190,
      y - 14,
      5,
      font
    );
  } else {
    box(
      185,
      y - 20,
      85,
      42,
      LIGHT_GREY
    );

    text(
      "PREPAID",
      190,
      y + 10,
      8,
      fontBold
    );

    text(
      `INR ${money(finalTotal)}`,
      190,
      y - 3,
      10,
      fontBold
    );
  }

  y -= 28;

  // ==========================================================
  // DATE
  // ==========================================================

  text(
    "Date",
    215,
    y,
    5.5,
    font,
    GREY
  );

  text(
    safe(
      orderData?.date ||
        orderData?.createdAt ||
        "23-Aug-2026"
    ),
    215,
    y - 9,
    6,
    fontBold
  );

  y -= 22;

  line(8, y, 280, y, 0.8);

  // ==========================================================
  // ORDER ID
  // ==========================================================

  y -= 11;

  text(
    `ORDER ID: ${orderId}`,
    10,
    y,
    7,
    fontBold
  );

  // ==========================================================
  // ORDER BARCODE
  // ==========================================================

  try {
    const orderBarcode =
      await createBarcode(orderId);

    const orderBarcodeImage =
      await pdfDoc.embedPng(
        orderBarcode
      );

    page.drawImage(
      orderBarcodeImage,
      {
        x: 165,
        y: y - 17,
        width: 105,
        height: 24,
      }
    );
  } catch (error) {
    console.warn(
      "Order barcode error:",
      error.message
    );
  }

  y -= 28;

  // ==========================================================
  // PRODUCT DETAILS
  // ==========================================================

  line(8, y, 280, y, 0.8);

  y -= 11;

  text(
    "Product Name",
    10,
    y,
    6,
    fontBold
  );

  text(
    "Qty.",
    180,
    y,
    6,
    fontBold
  );

  text(
    "Price",
    215,
    y,
    6,
    fontBold
  );

  text(
    "Total",
    250,
    y,
    6,
    fontBold
  );

  y -= 8;

  line(
    8,
    y,
    280,
    y,
    0.5
  );

  y -= 8;

  // ==========================================================
  // PRODUCT ROWS
  // ==========================================================

  for (const row of productRows) {
    const nameLines =
      wrapText(row.name, 31);

    const firstLine =
      nameLines[0] || "Product";

    text(
      firstLine,
      10,
      y,
      6,
      font
    );

    if (nameLines[1]) {
      y -= 8;

      text(
        nameLines[1],
        10,
        y,
        6,
        font
      );
    }

    text(
      String(row.qty),
      183,
      y,
      6,
      font
    );

    text(
      `INR ${money(row.price)}`,
      211,
      y,
      6,
      font
    );

    text(
      `INR ${money(row.total)}`,
      247,
      y,
      6,
      fontBold
    );

    y -= 11;
  }

  // ==========================================================
  // TOTAL
  // ==========================================================

  line(
    8,
    y,
    280,
    y,
    0.8
  );

  y -= 13;

  text(
    "TOTAL",
    10,
    y,
    8,
    fontBold
  );

  text(
    `INR ${money(finalTotal)}`,
    220,
    y,
    8,
    fontBold
  );

  y -= 20;

  // ==========================================================
  // SELLER
  // ==========================================================

  line(
    8,
    y,
    280,
    y,
    0.8
  );

  y -= 11;

  text(
    "Seller:",
    10,
    y,
    6,
    fontBold
  );

  y -= 10;

  text(
    sellerName,
    10,
    y,
    7,
    fontBold
  );

  y -= 9;

  const sellerLines =
    wrapText(
      sellerAddress,
      55
    );

  for (const sellerLine of sellerLines.slice(
    0,
    2
  )) {
    text(
      sellerLine,
      10,
      y,
      6,
      font
    );

    y -= 8;
  }

  // ==========================================================
  // RETURN ADDRESS
  // ==========================================================

  y -= 5;

  text(
    "Return Address:",
    10,
    y,
    6,
    fontBold
  );

  y -= 9;

  const returnLines =
    wrapText(
      returnAddress,
      55
    );

  for (const returnLine of returnLines.slice(
    0,
    2
  )) {
    text(
      returnLine,
      10,
      y,
      6,
      font
    );

    y -= 8;
  }

  // ==========================================================
  // FOOTER
  // ==========================================================

  text(
    "Page 1 of 1",
    225,
    12,
    5.5,
    font,
    GREY
  );

  // ==========================================================
  // SAVE
  // ==========================================================

  const pdfBytes =
    await pdfDoc.save();

  return Buffer.from(pdfBytes);
};
