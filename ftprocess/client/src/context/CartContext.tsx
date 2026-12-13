// // src/context/CartContext.tsx
// import React, { createContext, useContext, useState, useEffect } from "react";
// import type { Product } from "../data/products";

// // Cart Item Interface
// export interface CartItem {
//   id: number;
//   productId: number;
//   name: string;
//   price: number;
//   quantity: number;
//   image: string;
//   size?: string;
//   category?: string;
// }

// // Cart Context Interface
// interface CartContextType {
//   cartItems: CartItem[];
//   addToCart: (product: Product, quantity: number, size?: string) => void;
//   removeFromCart: (id: number, size?: string) => void;
//   updateQuantity: (id: number, quantity: number, size?: string) => void;
//   clearCart: () => void;
//   getCartTotal: () => number;
//   getCartCount: () => number;
//   getCartSubtotal: () => number;
//   getCartGST: () => number;
//   getCartShipping: () => number;
//   getCartGrandTotal: () => number;
// }

// // Create Context
// const CartContext = createContext<CartContextType | undefined>(undefined);

// // Cart Provider Component
// export function CartProvider({ children }: { children: React.ReactNode }) {
//   const [cartItems, setCartItems] = useState<CartItem[]>(() => {
//     // Load cart from localStorage on initial render
//     const savedCart = localStorage.getItem("cart");
//     return savedCart ? JSON.parse(savedCart) : [];
//   });

//   // Save cart to localStorage whenever it changes
//   useEffect(() => {
//     localStorage.setItem("cart", JSON.stringify(cartItems));
//   }, [cartItems]);

//   // Add to cart
//   const addToCart = (product: Product, quantity: number, size?: string) => {
//     setCartItems(prevItems => {
//       // Check if item already exists (same product and size)
//       const existingIndex = prevItems.findIndex(
//         item => item.productId === product.id && item.size === size
//       );

//       if (existingIndex > -1) {
//         // Update existing item quantity
//         const updated = [...prevItems];
//         updated[existingIndex].quantity += quantity;
//         return updated;
//       } else {
//         // Add new item
//         const newItem: CartItem = {
//           id: Date.now(), // unique id
//           productId: product.id,
//           name: product.name,
//           price: product.price,
//           quantity: quantity,
//           image: product.images[0],
//           size: size,
//           category: product.category
//         };
//         return [...prevItems, newItem];
//       }
//     });
//   };

//   // Remove from cart
//   const removeFromCart = (id: number, size?: string) => {
//     setCartItems(prevItems =>
//       prevItems.filter(item => !(item.id === id || (item.productId === id && item.size === size)))
//     );
//   };

//   // Update quantity
//   const updateQuantity = (id: number, quantity: number, size?: string) => {
//     if (quantity <= 0) {
//       removeFromCart(id, size);
//       return;
//     }

//     setCartItems(prevItems =>
//       prevItems.map(item =>
//         item.id === id || (item.productId === id && item.size === size)
//           ? { ...item, quantity }
//           : item
//       )
//     );
//   };

//   // Clear entire cart
//   const clearCart = () => {
//     setCartItems([]);
//   };

//   // Calculate subtotal
//   const getCartSubtotal = () => {
//     return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
//   };

//   // Calculate GST (18%)
//   const getCartGST = () => {
//     return getCartSubtotal() * 0.18;
//   };

//   // Calculate shipping (free above ₹50,000)
//   const getCartShipping = () => {
//     const subtotal = getCartSubtotal();
//     if (subtotal === 0) return 0;
//     return subtotal >= 50000 ? 0 : 499;
//   };

//   // Calculate grand total
//   const getCartGrandTotal = () => {
//     return getCartSubtotal() + getCartGST() + getCartShipping();
//   };

//   // Get total (without GST and shipping) - for backward compatibility
//   const getCartTotal = () => {
//     return getCartSubtotal();
//   };

//   // Get total number of items in cart
//   const getCartCount = () => {
//     return cartItems.reduce((count, item) => count + item.quantity, 0);
//   };

//   return (
//     <CartContext.Provider
//       value={{
//         cartItems,
//         addToCart,
//         removeFromCart,
//         updateQuantity,
//         clearCart,
//         getCartTotal,
//         getCartCount,
//         getCartSubtotal,
//         getCartGST,
//         getCartShipping,
//         getCartGrandTotal
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// }

// // Custom hook to use cart context
// export function useCart() {
//   const context = useContext(CartContext);
//   if (!context) {
//     throw new Error("useCart must be used within CartProvider");
//   }
//   return context;
// }








// // src/context/CartContext.tsx
// import React, { createContext, useContext, useState, useEffect } from "react";
// import { BASE_URL } from "../api/apiClient";

// interface Product {
//   id?: string | number;
//   _id?: string;
//   name: string;
//   price: number;
//   images?: string[];
//   image?: string;
//   category?: string | { name: string; _id: string };
//   stock?: number;
//   description?: string;
//   isActive?: boolean;
//   slug?: string;
// }

// export interface CartItem {
//   id: number;
//   productId: string | number;
//   name: string;
//   price: number;
//   quantity: number;
//   image: string;
//   size?: string;
//   category?: string;
// }

// interface CartContextType {
//   cartItems: CartItem[];
//   addToCart: (product: Product, quantity: number, size?: string) => void;
//   removeFromCart: (id: number, size?: string) => void;
//   updateQuantity: (id: number, quantity: number, size?: string) => void;
//   clearCart: () => void;
//   getCartTotal: () => number;
//   getCartCount: () => number;
//   getCartSubtotal: () => number;
//   getCartGST: () => number;
//   getCartShipping: () => number;
//   getCartGrandTotal: () => number;
// }

// const CartContext = createContext<CartContextType | undefined>(undefined);

// export function CartProvider({ children }: { children: React.ReactNode }) {
//   const [cartItems, setCartItems] = useState<CartItem[]>(() => {
//     const savedCart = localStorage.getItem("cart");
//     if (savedCart) {
//       try {
//         const parsed = JSON.parse(savedCart);
//         if (Array.isArray(parsed)) {
//           return parsed;
//         }
//       } catch (error) {
//         console.error("Failed to parse cart:", error);
//       }
//     }
//     return [];
//   });

//   useEffect(() => {
//     localStorage.setItem("cart", JSON.stringify(cartItems));
//   }, [cartItems]);

//   const getSafeImageUrl = (product: Product): string => {
//     let imagePath = "";
    
//     if (product.images && Array.isArray(product.images) && product.images.length > 0) {
//       imagePath = product.images[0];
//     } else if (product.image) {
//       imagePath = product.image;
//     } else {
//       return "https://via.placeholder.com/400x400?text=No+Image";
//     }
    
//     if (imagePath.startsWith("http")) return imagePath;
//     if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
//     if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
//     return `${BASE_URL}/uploads/${imagePath}`;
//   };

//   const getProductId = (product: Product): string | number => {
//     return product.id || product._id || Date.now();
//   };

//   const getProductCategory = (product: Product): string => {
//     if (typeof product.category === 'object' && product.category?.name) {
//       return product.category.name;
//     }
//     if (typeof product.category === 'string') {
//       return product.category;
//     }
//     return "General";
//   };

//   const addToCart = (product: Product, quantity: number, size?: string) => {
//     if (!product) return;
//     if (quantity <= 0) return;

//     const productId = getProductId(product);
//     const productPrice = Number(product.price) || 0;
//     const productName = product.name || "Unknown Product";
//     const productImage = getSafeImageUrl(product);
//     const productCategory = getProductCategory(product);

//     setCartItems(prevItems => {
//       const existingIndex = prevItems.findIndex(
//         item => item.productId === productId && item.size === size
//       );

//       if (existingIndex > -1) {
//         const updated = [...prevItems];
//         updated[existingIndex].quantity += quantity;
//         return updated;
//       } else {
//         const newItem: CartItem = {
//           id: Date.now(),
//           productId: productId,
//           name: productName,
//           price: productPrice,
//           quantity: quantity,
//           image: productImage,
//           size: size,
//           category: productCategory
//         };
//         return [...prevItems, newItem];
//       }
//     });
//   };

//   const removeFromCart = (id: number, size?: string) => {
//     setCartItems(prevItems =>
//       prevItems.filter(item => !(item.id === id || (item.productId === id && item.size === size)))
//     );
//   };

//   const updateQuantity = (id: number, quantity: number, size?: string) => {
//     if (quantity <= 0) {
//       removeFromCart(id, size);
//       return;
//     }

//     setCartItems(prevItems =>
//       prevItems.map(item =>
//         item.id === id || (item.productId === id && item.size === size)
//           ? { ...item, quantity }
//           : item
//       )
//     );
//   };

//   const clearCart = () => {
//     setCartItems([]);
//   };

//   const getCartSubtotal = () => {
//     return cartItems.reduce((total, item) => {
//       const itemPrice = Number(item.price) || 0;
//       const itemQuantity = Number(item.quantity) || 0;
//       return total + (itemPrice * itemQuantity);
//     }, 0);
//   };

//   const getCartGST = () => {
//     return getCartSubtotal() * 0.18;
//   };

//   const getCartShipping = () => {
//     const subtotal = getCartSubtotal();
//     if (subtotal === 0) return 0;
//     return subtotal >= 50000 ? 0 : 499;
//   };

//   const getCartGrandTotal = () => {
//     return getCartSubtotal() + getCartGST() + getCartShipping();
//   };

//   const getCartTotal = () => {
//     return getCartSubtotal();
//   };

//   const getCartCount = () => {
//     return cartItems.reduce((count, item) => count + (Number(item.quantity) || 0), 0);
//   };

//   return (
//     <CartContext.Provider
//       value={{
//         cartItems,
//         addToCart,
//         removeFromCart,
//         updateQuantity,
//         clearCart,
//         getCartTotal,
//         getCartCount,
//         getCartSubtotal,
//         getCartGST,
//         getCartShipping,
//         getCartGrandTotal
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// }

// export function useCart() {
//   const context = useContext(CartContext);
//   if (!context) {
//     throw new Error("useCart must be used within CartProvider");
//   }
//   return context;
// }







// src/context/CartContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { BASE_URL } from "../api/apiClient";

interface Product {
  id?: string | number;
  _id?: string;
  name: string;
  price: number;
  images?: string[];
  image?: string;
  category?: string | { name: string; _id: string };
  stock?: number;
  description?: string;
  isActive?: boolean;
  slug?: string;
  size?: string; // ✅ size को product में भी रखें
  selectedSize?: string;
}

export interface CartItem {
  id: number;
  productId: string | number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  size?: string; // ✅ size stored here
  category?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number, size?: string) => void;
  removeFromCart: (id: number | string, size?: string) => void;
  updateQuantity: (id: number | string, quantity: number, size?: string) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  getCartSubtotal: () => number;
  getCartGST: () => number;
  getCartShipping: () => number;
  getCartGrandTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (error) {
        console.error("Failed to parse cart:", error);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const getSafeImageUrl = (product: Product): string => {
    let imagePath = "";
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      imagePath = product.images[0];
    } else if (product.image) {
      imagePath = product.image;
    } else {
      return "https://via.placeholder.com/400x400?text=No+Image";
    }
    if (imagePath.startsWith("http")) return imagePath;
    if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
    if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
    return `${BASE_URL}/uploads/${imagePath}`;
  };

  const getProductId = (product: Product): string | number => {
    return product.id || product._id || Date.now();
  };

  const getProductCategory = (product: Product): string => {
    if (typeof product.category === 'object' && product.category?.name) {
      return product.category.name;
    }
    if (typeof product.category === 'string') {
      return product.category;
    }
    return "General";
  };

  // ✅ addToCart – size parameter का use करें
  const addToCart = (product: Product, quantity: number, size?: string) => {
    if (!product) return;
    if (quantity <= 0) return;

    const productId = getProductId(product);
    const productPrice = Number(product.price) || 0;
    const productName = product.name || "Unknown Product";
    const productImage = getSafeImageUrl(product);
    const productCategory = getProductCategory(product);
    // ✅ अगर size नहीं आया तो product.size या product.selectedSize लें
    const finalSize = size || product.size || product.selectedSize || "Standard";

    setCartItems(prevItems => {
      // Check if same product and same size exists
      const existingIndex = prevItems.findIndex(
        item => item.productId === productId && item.size === finalSize
      );

      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        const newItem: CartItem = {
          id: Date.now(),
          productId: productId,
          name: productName,
          price: productPrice,
          quantity: quantity,
          image: productImage,
          size: finalSize, // ✅ size store करें
          category: productCategory
        };
        return [...prevItems, newItem];
      }
    });
  };

  const removeFromCart = (id: number | string, size?: string) => {
    setCartItems(prevItems =>
      prevItems.filter(item => {
        if (size) {
          return !(item.id === id || (item.productId === id && item.size === size));
        }
        return !(item.id === id || item.productId === id);
      })
    );
  };

  const updateQuantity = (id: number | string, quantity: number, size?: string) => {
    if (quantity <= 0) {
      removeFromCart(id, size);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item => {
        if (size) {
          if (item.id === id || (item.productId === id && item.size === size)) {
            return { ...item, quantity };
          }
        } else {
          if (item.id === id || item.productId === id) {
            return { ...item, quantity };
          }
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const itemPrice = Number(item.price) || 0;
      const itemQuantity = Number(item.quantity) || 0;
      return total + (itemPrice * itemQuantity);
    }, 0);
  };

  // GST – Cart.tsx में override किया जा सकता है, लेकिन context में भी रखते हैं
  const getCartGST = () => {
    return getCartSubtotal() * 0.18;
  };

  const getCartShipping = () => {
    const subtotal = getCartSubtotal();
    if (subtotal === 0) return 0;
    return subtotal >= 50000 ? 0 : 499;
  };

  const getCartGrandTotal = () => {
    return getCartSubtotal() + getCartGST() + getCartShipping();
  };

  const getCartTotal = () => {
    return getCartSubtotal();
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + (Number(item.quantity) || 0), 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
        getCartSubtotal,
        getCartGST,
        getCartShipping,
        getCartGrandTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}