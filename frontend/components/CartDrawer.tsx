import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2, Loader2 } from 'lucide-react';
import { CartItem } from '../types.ts';
import { db } from '../store.ts';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);

    useEffect(() => {
        // Subscribe to real-time cart updates
        const unsubscribe = db.onCartSnapshot((items) => {
            setCartItems(items);
        });
        return unsubscribe;
    }, []);

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    const handleCheckout = async () => {
        setIsCheckingOut(true);
        // Simulate network delay for checkout
        await new Promise(resolve => setTimeout(resolve, 1500));
        db.placeOrder();
        setIsCheckingOut(false);
        setOrderSuccess(true);
        
        // Close drawer after showing success message
        setTimeout(() => {
            setOrderSuccess(false);
            onClose();
        }, 2500);
    };

    return (
        <>
            {/* Backdrop */}
            <div 
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>

            {/* Drawer */}
            <div className={`fixed inset-y-0 right-0 w-full max-w-md glass-card z-[101] transform transition-transform duration-500 ease-in-out flex flex-col border-l border-white/10 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <ShoppingBag className="text-primary" /> Your Cart
                    </h2>
                    <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {orderSuccess ? (
                        <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in">
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                                <CheckCircle2 size={40} className="text-green-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Order Placed!</h3>
                            <p className="text-textMuted">Your high-performance gear is on its way.</p>
                        </div>
                    ) : cartItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                            <ShoppingBag size={64} className="mb-4 text-textMuted" />
                            <p className="text-lg text-white font-medium">Your cart is empty</p>
                            <p className="text-sm text-textMuted mt-2">Time to add some premium gear.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {cartItems.map((item) => (
                                <div key={item.product.id} className="flex gap-4 bg-surface/50 p-4 rounded-2xl border border-white/5 animate-fade-in">
                                    <div className="w-20 h-20 bg-[#0a0f1a] rounded-xl p-2 flex-shrink-0">
                                        <img src={item.product.imageURL} alt={item.product.name} className="w-full h-full object-contain" />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="flex justify-between items-start gap-2">
                                            <h4 className="text-sm font-bold text-white leading-tight">{item.product.name}</h4>
                                            <button 
                                                onClick={() => db.removeFromCart(item.product.id)}
                                                className="text-textMuted hover:text-accent transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-primary font-bold">₹{item.product.price.toLocaleString('en-IN')}</span>
                                            <div className="flex items-center gap-3 bg-black/40 rounded-lg p-1 border border-white/10">
                                                <button 
                                                    onClick={() => db.updateCartQuantity(item.product.id, -1)}
                                                    className="p-1 hover:bg-white/10 rounded text-white transition-colors"
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span className="text-sm font-bold text-white w-4 text-center">{item.quantity}</span>
                                                <button 
                                                    onClick={() => db.updateCartQuantity(item.product.id, 1)}
                                                    className="p-1 hover:bg-white/10 rounded text-white transition-colors"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer / Checkout */}
                {!orderSuccess && cartItems.length > 0 && (
                    <div className="p-6 border-t border-white/10 bg-black/20">
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-textMuted font-medium">Total</span>
                            <span className="text-3xl font-bold text-white">₹{totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <button 
                            onClick={handleCheckout}
                            disabled={isCheckingOut}
                            className="w-full bg-primary hover:bg-primaryHover text-white font-bold py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(139,92,246,0.3)] flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {isCheckingOut ? (
                                <>
                                    <Loader2 size={20} className="animate-spin" />
                                    Processing Order...
                                </>
                            ) : (
                                'Secure Checkout'
                            )}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};
