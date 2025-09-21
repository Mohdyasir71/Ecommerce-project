import React from 'react';
import { useCart } from "../context/CartContext";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe('pk_test_51S8By5EWMrlISGRhSpyjWD1akDB8RZNggkOUfe7c1z0SD5tICoQVs0hHGvzMCJszUB7IHA1TRgMvy6joJ8Y97OFw00oJcOj9lJ');

const Cart = () => {
    const { cartItems, decreaseCartItemQuantity, removeFromCart, clearCart } = useCart();

    if (cartItems.length === 0) {
        return <div className='text-black text-3xl text-center my-72'>Your cart is empty.</div>;
    }

    const totalPrice = cartItems.reduce((acc, item) => acc + item.priceInCents * item.quantity, 0);

    const handleCheckout = async () => {
        const stripe = await stripePromise;

        const transformedItems = cartItems.map(item => ({
            name: item.name,
            priceInCents: item.priceInCents,
            quantity: item.quantity,
            image: item.image
        }));

        try {
            const response = await axios.post(`${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/stripe/create-checkout-session`, {
                products: transformedItems
            });

            const { error } = await stripe.redirectToCheckout({
                sessionId: response.data.id
            });

            if (error) {
                console.error('Error during Stripe checkout redirection: ', error);
            }
        } catch (error) {
            console.error('Checkout process error:', error);
        }
    };

    return (
        <div className='p-4 mt-16 max-w-[1400px] mx-auto'>
            <h2 className='text-2xl font-semibold text-center my-6'>Shopping Cart</h2>

            <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-6'>
                {cartItems.map((item) => (
                    <div key={item._id} className='bg-base-200 rounded-lg shadow-lg p-4 flex flex-col'>
                        <img src={item.image} alt={item.name} className='rounded-md mb-4 w-full h-64 object-cover' />
                        <h2 className='text-lg font-bold mb-2'>{item.name}</h2>
                        <p className='text-md mb-1'>Price: ${(item.priceInCents / 100).toFixed(2)}</p>
                        <div className='flex items-center justify-between text-md mb-3'>
                            <p>Quantity: {item.quantity}</p>
                            <div className='flex items-center gap-2'>
                                <button 
                                    onClick={() => decreaseCartItemQuantity(item._id)}
                                    className='btn btn-sm btn-outline'
                                    disabled={item.quantity <= 1}
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button 
                                    onClick={() => decreaseCartItemQuantity(item._id)}
                                    className='btn btn-sm btn-outline'
                                >
                                    +
                                </button>
                                <button 
                                    onClick={() => removeFromCart(item._id)}
                                    className='font-bold hover:underline text-error ml-2'
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                        <p className='text-md font-semibold'>Subtotal: ${((item.priceInCents * item.quantity) / 100).toFixed(2)}</p>
                    </div>
                ))}
            </div>
            
            <div className='text-center mt-8 p-6 bg-base-300 rounded-lg'>
                <p className='text-2xl font-semibold mb-4'>Total Price: ${(totalPrice / 100).toFixed(2)}</p>
                <div className='flex justify-center gap-4'>
                    <button onClick={clearCart} className='btn btn-outline btn-error'>Clear Cart</button>
                    <button onClick={handleCheckout} className='btn btn-accent'>Proceed to Checkout</button>
                </div>
            </div>  
        </div>
    );
}

export default Cart;