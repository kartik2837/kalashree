// // src/api/deliveryApi.ts
// import apiClient from './apiClient';

// export const deliveryApi = {
//   // Check serviceability & get delivery charge
//   checkServiceability: (pincode: string, weight: number = 1) =>
//     apiClient.get(`/delivery/serviceability?pincode=${pincode}&weight=${weight}`),

//   // Track shipment
//   trackShipment: (awb: string) =>
//     apiClient.get(`/delivery/track/${awb}`),

//   // Generate shipping label (downloads PDF)
//   generateLabel: (awb: string) =>
//     apiClient.get(`/delivery/label/${awb}`, { responseType: 'blob' }),

//   // Cancel shipment (Admin)
//   cancelShipment: (awb: string) =>
//     apiClient.delete(`/delivery/cancel/${awb}`),

//   // Create shipment manually (Admin)
//   createShipment: (orderId: string) =>
//     apiClient.post(`/delivery/shipment`, { orderId }),
// };






















// // // src/api/deliveryApi.ts
// // import apiClient from './apiClient';

// // export const deliveryApi = {
// //   checkServiceability: (pincode: string, weight: number = 1) =>
// //     apiClient.get(`/delivery/serviceability?pincode=${pincode}&weight=${weight}`),

// //   trackShipment: (awb: string) =>
// //     apiClient.get(`/delivery/track/${awb}`),

// //   // ✅ POST with orderData to get real details in label
// //   generateLabel: (awb: string, orderData?: any) =>
// //     apiClient.post(`/delivery/label/${awb}`, { orderData }, { responseType: 'blob' }),

// //   cancelShipment: (awb: string) =>
// //     apiClient.delete(`/delivery/cancel/${awb}`),

// //   createShipment: (orderId: string) =>
// //     apiClient.post(`/delivery/shipment`, { orderId }),
// // };











// import apiClient from './apiClient';

// // ============================================================
// // SERVICEABILITY
// // ============================================================

// export interface ServiceabilityResponse {
//   success: boolean;
//   data?: {
//     serviceable?: boolean;
//     deliveryCharge?: number;
//     estimatedDays?: string | number | null;
//     message?: string;
//     data?: any;
//   };
//   message?: string;
// }

// // ============================================================
// // SHIPMENT
// // ============================================================

// export interface ShipmentResponse {
//   success: boolean;
//   message?: string;
//   data?: any;
// }

// // ============================================================
// // LABEL ITEM
// // ============================================================

// export interface GenerateLabelItem {
//   productId?: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image?: string;
// }

// // ============================================================
// // GENERATE LABEL REQUEST
// // ============================================================

// export interface GenerateLabelRequest {
//   awb: string;
//   orderId?: string;
//   fullName?: string;
//   address?: string;
//   city?: string;
//   state?: string;
//   pincode?: string;
//   phone?: string;
//   items: GenerateLabelItem[];
//   totalAmount: number;
// }

// // ============================================================
// // DELIVERY API
// // ============================================================

// export const deliveryApi = {
//   // ==========================================================
//   // CHECK SERVICEABILITY
//   // ==========================================================

//   checkServiceability: (
//     pincode: string,
//     weight: number = 1
//   ) =>
//     apiClient.get<ServiceabilityResponse>(
//       `/delivery/serviceability`,
//       {
//         params: {
//           pincode,
//           weight,
//         },
//       }
//     ),

//   // ==========================================================
//   // TRACK SHIPMENT
//   // ==========================================================

//   trackShipment: (
//     awb: string
//   ) =>
//     apiClient.get(
//       `/delivery/track/${encodeURIComponent(awb)}`
//     ),

//   // ==========================================================
//   // CREATE SHIPMENT
//   // ==========================================================

//   createShipment: (
//     orderId: string
//   ) =>
//     apiClient.post<ShipmentResponse>(
//       `/delivery/shipment`,
//       {
//         orderId,
//       }
//     ),

//   // ==========================================================
//   // GENERATE REAL DELHIVERY LABEL
//   // ==========================================================

//   generateLabel: (
//     data: GenerateLabelRequest
//   ) =>
//     apiClient.post(
//       `/delivery/label/${encodeURIComponent(data.awb)}`,
//       {
//         awb: data.awb,
//         orderId: data.orderId,
//         fullName: data.fullName,
//         address: data.address,
//         city: data.city,
//         state: data.state,
//         pincode: data.pincode,
//         phone: data.phone,
//         items: data.items,
//         totalAmount: data.totalAmount,
//       },
//       {
//         responseType: 'blob',
//       }
//     ),

//   // ==========================================================
//   // CANCEL SHIPMENT
//   // ==========================================================

//   cancelShipment: (
//     awb: string
//   ) =>
//     apiClient.delete(
//       `/delivery/cancel/${encodeURIComponent(awb)}`
//     ),
// };














import apiClient from './apiClient';

export interface ServiceabilityResponse {
  success: boolean;
  data?: {
    serviceable?: boolean;
    deliveryCharge?: number;
    estimatedDays?: string | number | null;
    message?: string;
    data?: any;
  };
  message?: string;
}

export interface ShipmentResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export const deliveryApi = {
  // ==========================================================
  // CHECK SERVICEABILITY
  // ==========================================================

  checkServiceability: (
    pincode: string,
    weight: number = 1
  ) =>
    apiClient.get<ServiceabilityResponse>(
      `/delivery/serviceability`,
      {
        params: {
          pincode,
          weight,
        },
      }
    ),

  // ==========================================================
  // TRACK SHIPMENT
  // ==========================================================

  trackShipment: (
    awb: string
  ) =>
    apiClient.get(
      `/delivery/track/${encodeURIComponent(
        awb
      )}`
    ),

  // ==========================================================
  // CREATE SHIPMENT
  // ==========================================================

  createShipment: (
    orderId: string
  ) =>
    apiClient.post<ShipmentResponse>(
      `/delivery/shipment`,
      {
        orderId,
      }
    ),

  // ==========================================================
  // GENERATE REAL DELHIVERY LABEL
  // ==========================================================

  generateLabel: (
    awb: string
  ) =>
    apiClient.post(
      `/delivery/label/${encodeURIComponent(
        awb
      )}`,
      {},
      {
        responseType: 'blob',
      }
    ),

  // ==========================================================
  // CANCEL SHIPMENT
  // ==========================================================

  cancelShipment: (
    awb: string
  ) =>
    apiClient.delete(
      `/delivery/cancel/${encodeURIComponent(
        awb
      )}`
    ),
};
