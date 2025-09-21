import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

// Custom hook for using the cart context
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

// Cart Provider component
export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const localData = localStorage.getItem('cartItems');
        return localData ? JSON.parse(localData) : [];
    });

    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (item) => {
        setCartItems((prevItems) => {
            const itemInCart = prevItems.find((i) => i._id === item._id);
            if (itemInCart) {
                return prevItems.map((i) => 
                    i._id === item._id ? { ...i, quantity: i.quantity + 1 } : i    
                );
            } else {
                return [...prevItems, { ...item, quantity: 1 }];
            }
        });
    };

    const removeFromCart = (id) => {
        setCartItems((prevItems) => {
            return prevItems.filter((item) => item._id !== id);
        });
    };

    const decreaseCartItemQuantity = (id) => {
        setCartItems((prevItems) => {
            return prevItems
                .map((item) =>
                    item._id === id ? { ...item, quantity: item.quantity - 1 } : item
                )
                .filter((item) => item.quantity > 0);
        });
    };

    const clearCart = () => {
        setCartItems([]);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            decreaseCartItemQuantity,
            clearCart
        }}>
            {children}
        </CartContext.Provider>
    );
};