import React, { useState } from 'react';
import { Product, RecommendedProduct } from '../types.ts';
import { Sparkles, Check, Scale, Zap, ShoppingCart, Flame, Clock } from 'lucide-react';
import { db } from '../store.ts';

interface ProductCardProps {
    product: Product | RecommendedProduct;
    isRecommendation?: boolean;
    onCompareToggle?: (id: string) => void;
    isCompared?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
    product, 
    isRecommendation = false,
    onCompareToggle,
    isCompared = false
}) => {
    const recProduct = product as RecommendedProduct;
    const [isAdded, setIsAdded] = useState(false);

    const handleAddToCart = (e: React.MouseEvent) => {
        e.stopPropagation();
        db.addToCart(product);
        setIsAdded(true);
        setTimeout(() => setIsAdded(false), 2000);
    };

    const getScoreColor = (score: number) => {
        if (score >= 90) return 'text-green-400 bg-green-400/10 border-green-400/20';
        if (score >= 75) return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    };

    return (
        <div className="flex flex-col bg-surface rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-[6px] hover:scale-[1.02] border border-white/5 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)] relative h-full">
            
            {/* Compare Checkbox */}
            {onCompareToggle && (
                <button 
                    onClick={() => onCompareToggle(product.id)}
                    className={`absolute top-4 right-4 z-20 p-2 rounded-full backdrop-blur-md border transition-all duration-300 ${
                        isCompared 
                        ? 'bg-primary border-primary text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]' 
                        : 'bg-black/50 border-white/20 text-white/70 hover:bg-black/80 hover:text-white'
                    }`}
                    title={isCompared ? "Remove from compare" : "Add to compare"}
                >
                    {isCompared ? <Check size={16} /> : <Scale size={16} />}
                </button>
            )}

            {/* Image Container */}
            <div className="relative aspect-square bg-[#0a0f1a] p-6 flex items-center justify-center overflow-hidden">
                {/* Live Activity Indicators */}
                <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 items-start">
                    {product.isSale && (
                        <span className="bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-[0_0_10px_rgba(139,92,246,0.5)]">
                            Sale
                        </span>
                    )}
                    {product.stock < 10 && (
                        <span className="bg-red-500/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 animate-pulse">
                            <Clock size={10} /> Only {product.stock} left
                        </span>
                    )}
                    {product.viewers > 20 && (
                        <span className="bg-black/60 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                            <Flame size={10} className="text-orange-400" /> {product.viewers} viewing
                        </span>
                    )}
                </div>

                {/* Smart UI Indicator */}
                {isRecommendation && recProduct.aiTag && (
                    <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 z-10">
                        {recProduct.aiTag.toLowerCase().includes('budget') ? <Zap size={12} className="text-yellow-400"/> : <Sparkles size={12} className="text-primary"/>}
                        {recProduct.aiTag}
                    </div>
                )}
                <img 
                    src={product.imageURL} 
                    alt={product.name} 
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110 drop-shadow-2xl"
                />
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow text-center">
                <div className="flex justify-center items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white leading-tight">{product.name}</h3>
                </div>
                
                {/* Value Score */}
                <div className="text-xs font-bold text-green-400 mb-3 flex items-center justify-center gap-1">
                    💰 Value Score: {product.valueScore}/10
                </div>
                
                <div className="flex items-center justify-center gap-2 mb-4">
                    {product.originalPrice && (
                        <span className="text-textMuted line-through text-sm">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                    )}
                    <span className="text-white font-medium text-lg">
                        ₹{product.price.toLocaleString('en-IN')}
                    </span>
                </div>

                {/* AI Match Score & Reasoning */}
                {isRecommendation && recProduct.matchScore && (
                    <div className="mb-5 flex flex-col gap-3 flex-grow">
                        <div className="flex justify-center">
                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${getScoreColor(recProduct.matchScore)}`}>
                                ⭐ {recProduct.matchScore}% Match
                            </div>
                        </div>
                        <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-left">
                            <p className="text-sm text-gray-300 leading-snug">
                                <span className="font-semibold text-primary block mb-1">Why this product?</span>
                                {recProduct.aiReasoning}
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-auto pt-4">
                    <button 
                        onClick={handleAddToCart}
                        className={`w-full font-bold py-3 rounded-full transition-all duration-300 flex items-center justify-center gap-2 neon-border ${
                            isAdded 
                            ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' 
                            : 'bg-primary hover:bg-primaryHover text-white shadow-[0_0_10px_rgba(139,92,246,0.4)] hover:shadow-[0_0_20px_rgba(139,92,246,0.8)]'
                        }`}
                    >
                        {isAdded ? (
                            <><Check size={18} /> Added to Cart</>
                        ) : (
                            <><ShoppingCart size={18} /> Add to Cart</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
