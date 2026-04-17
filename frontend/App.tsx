import React, { useState, useCallback, useEffect } from 'react';
import { Search, ShoppingCart, User, ChevronLeft, ChevronRight, Sparkles, Zap, Scale, X, BrainCircuit, Bot, Check, Info } from 'lucide-react';
import { CATEGORIES } from './constants.ts';
import { UserPreferences, RecommendedProduct, Product, CartItem } from './types.ts';
import { getPersonalizedRecommendations } from './services/geminiService.ts';
import { ProductCard } from './components/ProductCard.tsx';
import { ChatAssistant } from './components/ChatAssistant.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { db } from './store.ts';

function App() {
    // Data State
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
    const [page, setPage] = useState(1);
    const PRODUCTS_PER_PAGE = 12;

    // Cart State
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Modals & Toast State
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // AI State
    const [preferences, setPreferences] = useState<UserPreferences>({
        budget: 25000,
        category: 'All',
        interests: ''
    });
    const [recommendations, setRecommendations] = useState<RecommendedProduct[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);
    
    // Compare Feature State
    const [compareList, setCompareList] = useState<string[]>([]);
    const [showCompareModal, setShowCompareModal] = useState(false);

    // Initialize Data & Listeners & Scroll Reveal
    useEffect(() => {
        const products = db.getProducts();
        setAllProducts(products);
        setDisplayedProducts(products.slice(0, PRODUCTS_PER_PAGE));

        const unsubscribeCart = db.onCartSnapshot((items) => {
            setCartItems(items);
        });

        // Scroll Reveal Observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal-on-scroll').forEach(el => {
            observer.observe(el);
        });

        return () => {
            unsubscribeCart();
            observer.disconnect();
        };
    }, []);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const loadMoreProducts = () => {
        const nextPage = page + 1;
        const nextProducts = allProducts.slice(0, nextPage * PRODUCTS_PER_PAGE);
        setDisplayedProducts(nextProducts);
        setPage(nextPage);
    };

    const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const fetchRecommendations = async (optimize: boolean = false) => {
        setIsLoading(true);
        if (optimize) setIsOptimizing(true);
        setError(null);
        setHasSearched(true);
        
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            const aiRecs = await getPersonalizedRecommendations(preferences, allProducts, optimize);
            
            const fullProducts: RecommendedProduct[] = aiRecs.map(aiRec => {
                const product = allProducts.find(p => p.id === aiRec.productId);
                if (!product) return null;
                return {
                    ...product,
                    aiTag: aiRec.tag,
                    aiReasoning: aiRec.reasoning,
                    matchScore: aiRec.matchScore
                };
            }).filter((p): p is RecommendedProduct => p !== null);

            fullProducts.sort((a, b) => b.matchScore - a.matchScore);
            setRecommendations(fullProducts);
        } catch (err) {
            setError("Failed to connect to AURA AI. Please ensure your API key is set.");
            console.error(err);
        } finally {
            setIsLoading(false);
            setIsOptimizing(false);
        }
    };

    const handleGetRecommendations = useCallback(() => fetchRecommendations(false), [preferences, allProducts]);
    const handleOptimizeSetup = useCallback(() => fetchRecommendations(true), [preferences, allProducts]);

    const toggleCompare = (id: string) => {
        setCompareList(prev => {
            if (prev.includes(id)) return prev.filter(pId => pId !== id);
            if (prev.length >= 2) {
                return [prev[1], id];
            }
            return [...prev, id];
        });
    };

    const getCompareProducts = (): Product[] => {
        return compareList.map(id => allProducts.find(p => p.id === id)).filter((p): p is Product => p !== undefined);
    };

    const scrollContainer = (id: string, direction: 'left' | 'right') => {
        const container = document.getElementById(id);
        if (container) {
            const scrollAmount = direction === 'left' ? -400 : 400;
            container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen font-sans selection:bg-primary/30 text-textMain">
            {/* Global Toast Notification */}
            {toastMessage && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] animate-slide-up">
                    <div className="glass-card px-6 py-3 rounded-full flex items-center gap-3 border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                        <Info size={18} className="text-primary" />
                        <span className="text-sm font-bold text-white">{toastMessage}</span>
                    </div>
                </div>
            )}

            {/* Navigation */}
            <nav className="sticky top-0 z-50 glass border-b border-white/5 backdrop-blur-xl">
                <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
                        <div className="relative w-8 h-8 flex items-center justify-center mr-1">
                            <div className="w-8 h-8 rounded-full border-[3px] border-white"></div>
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-primary rounded-full shadow-[0_0_10px_#7c3aed]"></div>
                        </div>
                        <span className="text-2xl font-extrabold tracking-widest text-white">AURA</span>
                    </div>

                    {/* Links */}
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#all-gear" className="text-sm font-medium text-white hover:text-primary transition-colors">Products</a>
                        <a href="#deals" className="text-sm font-medium text-white hover:text-primary transition-colors">On Sale</a>
                        <button onClick={() => setShowContactModal(true)} className="text-sm font-medium text-white hover:text-primary transition-colors">Contact Us</button>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-6">
                        <button onClick={() => setShowLoginModal(true)} className="flex items-center gap-2 text-sm font-medium text-white hover:text-primary transition-colors">
                            <User size={20} />
                            <span className="hidden sm:inline">Log In</span>
                        </button>
                        <button 
                            onClick={() => setIsCartOpen(true)}
                            className="relative text-white hover:text-primary transition-colors"
                        >
                            <ShoppingCart size={24} />
                            {cartItemCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-fade-in shadow-[0_0_10px_#7c3aed]">
                                    {cartItemCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </nav>

            <main>
                {/* Hero Section */}
                <section className="relative h-[600px] w-full overflow-hidden reveal-on-scroll">
                    <div 
                        className="absolute inset-0 bg-cover bg-center opacity-40"
                        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=2000')" }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"></div>
                    
                    <div className="relative h-full max-w-[1400px] mx-auto px-6 flex items-center">
                        <div className="glass-card p-12 rounded-[2rem] max-w-xl shadow-2xl animate-slide-up border-primary/20">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold mb-6 uppercase tracking-wider neon-border">
                                <Sparkles size={14} /> AURA – AI-Powered Personalized Shopping Experience
                            </div>
                            <p className="text-white/90 text-lg mb-2 font-medium">Power up your game</p>
                            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4 neon-text">
                                CYBER KID<br/>INFINITE
                            </h1>
                            <p className="text-white/90 text-xl mb-8">Now Available on PC & Console</p>
                            <button onClick={() => document.getElementById('all-gear')?.scrollIntoView()} className="bg-white text-background font-bold py-3 px-8 rounded-full hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                                Buy Now
                            </button>
                        </div>
                    </div>
                </section>

                {/* AI Loadout Builder */}
                <section className="py-16 bg-surfaceLight/10 border-y border-white/5 relative overflow-hidden reveal-on-scroll">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
                    
                    <div className="max-w-[1400px] mx-auto px-6 relative z-10">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 flex items-center justify-center gap-3 neon-text">
                                <Bot className="text-primary" size={36} /> AURA AI Loadout Builder
                            </h2>
                            <p className="text-textMuted text-lg mb-6">Let our intelligent agent build your perfect setup based on your needs.</p>
                            
                            {/* Persona Buttons */}
                            <div className="flex flex-wrap gap-3 justify-center mb-8">
                                {['🎮 Gamer', '🎓 Student', '💼 Professional'].map(p => (
                                    <button 
                                        key={p} 
                                        onClick={() => setPreferences({...preferences, interests: p})} 
                                        className={`px-5 py-2 rounded-full border transition-all text-sm font-medium ${preferences.interests === p ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_#7c3aed]' : 'border-white/10 text-gray-400 hover:border-primary/50 hover:text-white'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="max-w-4xl mx-auto glass-card p-8 rounded-3xl border border-white/10">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Max Budget (₹)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                                        <input 
                                            type="number" 
                                            value={preferences.budget}
                                            onChange={(e) => setPreferences({...preferences, budget: Number(e.target.value)})}
                                            className="w-full bg-background/50 border border-white/10 rounded-xl pl-8 pr-4 py-3.5 text-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                                    <select 
                                        value={preferences.category}
                                        onChange={(e) => setPreferences({...preferences, category: e.target.value})}
                                        className="w-full bg-background/50 border border-white/10 rounded-xl p-3.5 text-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none appearance-none transition-all"
                                    >
                                        {CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-surface">{cat}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Specific Needs</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g., wireless, RGB, horror"
                                        value={preferences.interests}
                                        onChange={(e) => setPreferences({...preferences, interests: e.target.value})}
                                        className="w-full bg-background/50 border border-white/10 rounded-xl p-3.5 text-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <button 
                                    onClick={handleGetRecommendations}
                                    disabled={isLoading}
                                    className="w-full sm:w-auto bg-primary hover:bg-primaryHover text-white font-bold py-3.5 px-10 rounded-full transition-all duration-300 disabled:opacity-50 shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]"
                                >
                                    Generate Loadout
                                </button>
                                
                                {hasSearched && !isLoading && recommendations.length > 0 && (
                                    <button 
                                        onClick={handleOptimizeSetup}
                                        disabled={isLoading}
                                        className="w-full sm:w-auto bg-white hover:bg-gray-200 text-background font-bold py-3.5 px-8 rounded-full transition-all duration-300 flex items-center justify-center gap-2 animate-fade-in shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                                    >
                                        <Zap size={18} className="text-primary" />
                                        Optimize My Setup
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* AI Loading State */}
                        {isLoading && (
                            <div className="mt-12 flex flex-col items-center justify-center animate-fade-in">
                                <div className="relative w-20 h-20 mb-6">
                                    <div className="absolute inset-0 border-4 border-primary/30 rounded-full animate-ping"></div>
                                    <div className="absolute inset-2 border-4 border-primary rounded-full animate-spin" style={{ animationDuration: '2s', borderTopColor: 'transparent' }}></div>
                                    <div className="absolute inset-0 flex items-center justify-center bg-surface rounded-full shadow-[0_0_30px_rgba(139,92,246,0.5)]">
                                        <BrainCircuit size={32} className="text-primary animate-pulse" />
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2 text-center neon-text">
                                    {isOptimizing ? "⚡ Optimizing for Maximum Synergy..." : "🤖 AURA AI is analyzing your preferences..."}
                                </h3>
                                <p className="text-textMuted text-sm text-center">Calculating match scores and finding the best gear.</p>
                            </div>
                        )}

                        {/* AI Results */}
                        {hasSearched && !isLoading && (
                            <div className="mt-12 animate-fade-in">
                                {error ? (
                                    <p className="text-red-400 text-center bg-red-500/10 p-4 rounded-xl border border-red-500/20 max-w-2xl mx-auto">{error}</p>
                                ) : recommendations.length > 0 ? (
                                    <>
                                        <div className="text-center mb-8">
                                            <h3 className="text-2xl font-bold text-white inline-flex items-center gap-2 bg-primary/20 px-6 py-2 rounded-full border border-primary/30 neon-border">
                                                🎯 Complete Setup Generated by AURA AI
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                            {recommendations.map(product => (
                                                <ProductCard 
                                                    key={product.id} 
                                                    product={product} 
                                                    isRecommendation={true} 
                                                    onCompareToggle={toggleCompare}
                                                    isCompared={compareList.includes(product.id)}
                                                />
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-textMuted text-center bg-surface p-8 rounded-2xl border border-white/5 max-w-2xl mx-auto">No gear found matching those exact specs. Try adjusting your budget.</p>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                {/* Best Sellers Carousel */}
                <section className="py-20 max-w-[1400px] mx-auto px-6 reveal-on-scroll">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-4xl font-extrabold text-white uppercase tracking-wide neon-text">Best Sellers</h2>
                        <button onClick={() => document.getElementById('all-gear')?.scrollIntoView()} className="bg-white text-background font-bold py-2 px-6 rounded-full hover:bg-gray-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                            View All
                        </button>
                    </div>
                    
                    <div className="relative group">
                        <button onClick={() => scrollContainer('bestsellers', 'left')} className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-surface border border-white/10 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:scale-110 shadow-lg">
                            <ChevronLeft size={24} />
                        </button>
                        
                        <div id="bestsellers" className="flex gap-6 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-8 pt-4">
                            {allProducts.slice(0, 8).map(product => (
                                <div key={product.id} className="min-w-[280px] md:min-w-[320px] snap-start">
                                    <ProductCard 
                                        product={product} 
                                        onCompareToggle={toggleCompare}
                                        isCompared={compareList.includes(product.id)}
                                    />
                                </div>
                            ))}
                        </div>

                        <button onClick={() => scrollContainer('bestsellers', 'right')} className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-surface border border-white/10 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:scale-110 shadow-lg">
                            <ChevronRight size={24} />
                        </button>
                    </div>
                </section>

                {/* Shop By Category */}
                <section className="py-10 max-w-[1400px] mx-auto px-6 reveal-on-scroll">
                    <h2 className="text-4xl font-extrabold text-white uppercase tracking-wide mb-10 neon-text">Shop By Category</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div onClick={() => { setPreferences({...preferences, category: 'Consoles'}); document.getElementById('all-gear')?.scrollIntoView(); }} className="relative h-[450px] rounded-3xl overflow-hidden group cursor-pointer border border-white/5 hover:border-primary/50 transition-colors">
                            <img src="https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&q=80&w=800" alt="Consoles" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent flex items-end p-8">
                                <h3 className="text-3xl font-bold text-white group-hover:text-primary transition-colors">Consoles</h3>
                            </div>
                        </div>
                        <div onClick={() => { setPreferences({...preferences, category: 'Accessories'}); document.getElementById('all-gear')?.scrollIntoView(); }} className="relative h-[450px] rounded-3xl overflow-hidden group cursor-pointer border border-white/5 hover:border-primary/50 transition-colors">
                            <img src="https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&q=80&w=800" alt="Accessories" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent flex items-end p-8">
                                <h3 className="text-3xl font-bold text-white group-hover:text-primary transition-colors">Accessories</h3>
                            </div>
                        </div>
                        <div onClick={() => { setPreferences({...preferences, category: 'Controllers'}); document.getElementById('all-gear')?.scrollIntoView(); }} className="relative h-[450px] rounded-3xl overflow-hidden group cursor-pointer border border-white/5 hover:border-primary/50 transition-colors">
                            <img src="https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&q=80&w=800" alt="Controllers" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent flex items-end p-8">
                                <h3 className="text-3xl font-bold text-white group-hover:text-primary transition-colors">Controllers</h3>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Deals Section */}
                <section id="deals" className="py-24 max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-8 reveal-on-scroll">
                    <div className="glass-card bg-primary/90 p-12 rounded-[2rem] text-center z-20 shadow-[0_20px_50px_rgba(139,92,246,0.4)] md:translate-x-16 border border-white/20">
                        <p className="text-white font-medium mb-2 uppercase tracking-widest">This Week's Deals</p>
                        <h2 className="text-7xl font-extrabold text-white mb-2 drop-shadow-lg">10%</h2>
                        <p className="text-2xl text-white font-bold mb-8">off all games</p>
                        <button onClick={() => document.getElementById('all-gear')?.scrollIntoView()} className="bg-white text-primary font-bold py-3 px-10 rounded-full hover:bg-gray-100 transition-colors shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.5)]">
                            Shop Now
                        </button>
                    </div>
                    <div className="relative w-full max-w-lg h-[550px] rounded-[2rem] overflow-hidden z-10 hidden md:block border border-white/10 shadow-2xl">
                        <img src="https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=800" alt="Game Deal" className="w-full h-full object-cover" />
                    </div>
                </section>

                {/* Spend & Save Banner */}
                <section className="relative py-32 w-full overflow-hidden my-10 reveal-on-scroll">
                    <div 
                        className="absolute inset-0 bg-cover bg-center opacity-30"
                        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=2000')" }}
                    ></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background"></div>
                    <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
                        <h2 className="text-5xl md:text-6xl font-extrabold text-white mb-4 uppercase tracking-wide drop-shadow-lg neon-text">Spend & Save</h2>
                        <p className="text-xl text-gray-300 mb-8">Save 20% when you spend more than ₹10,000</p>
                        <button onClick={() => document.getElementById('all-gear')?.scrollIntoView()} className="bg-primary hover:bg-primaryHover text-white font-bold py-4 px-12 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:scale-105 hover:shadow-[0_0_30px_rgba(139,92,246,0.6)]">
                            Shop Now
                        </button>
                    </div>
                </section>

                {/* All Gear Section */}
                <section id="all-gear" className="py-20 max-w-[1400px] mx-auto px-6 reveal-on-scroll">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-4xl font-extrabold text-white uppercase tracking-wide neon-text">All Gear</h2>
                        <span className="text-textMuted">{allProducts.length} items available</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {displayedProducts.map(product => (
                            <ProductCard 
                                key={product.id} 
                                product={product} 
                                onCompareToggle={toggleCompare}
                                isCompared={compareList.includes(product.id)}
                            />
                        ))}
                    </div>

                    {displayedProducts.length < allProducts.length && (
                        <div className="mt-12 text-center">
                            <button 
                                onClick={loadMoreProducts}
                                className="bg-surface border border-white/10 hover:bg-white/5 text-white font-bold py-3 px-10 rounded-full transition-colors hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                            >
                                Load More
                            </button>
                        </div>
                    )}
                </section>

                {/* Newsletter */}
                <section className="py-24 bg-[#0a0f1a]/50 border-t border-white/5 relative overflow-hidden reveal-on-scroll">
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                    <div className="max-w-2xl mx-auto px-6 text-center relative z-10">
                        <h2 className="text-4xl font-extrabold text-white uppercase tracking-wide mb-4 neon-text">Newsletter</h2>
                        <p className="text-textMuted mb-10 text-lg">Sign up to receive updates on new products and special offers</p>
                        
                        <form className="space-y-6 text-left glass-card p-8 rounded-3xl neon-border" onSubmit={(e) => { e.preventDefault(); showToast("Subscribed successfully!"); }}>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Email *</label>
                                <input type="email" required className="w-full bg-background/50 border border-white/10 rounded-xl px-6 py-4 text-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all" />
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative flex items-center justify-center w-5 h-5 border border-gray-500 rounded bg-transparent group-hover:border-primary transition-colors">
                                        <input type="checkbox" className="peer opacity-0 absolute w-full h-full cursor-pointer" />
                                        <Check size={14} className="text-primary opacity-0 peer-checked:opacity-100 transition-opacity" />
                                    </div>
                                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Yes, subscribe me to your newsletter.</span>
                                </label>
                                <button type="submit" className="w-full sm:w-auto bg-white text-background font-bold py-3 px-10 rounded-full hover:bg-gray-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                                    Submit
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </main>

            {/* Floating Compare Bar */}
            {compareList.length > 0 && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 animate-slide-up w-[90%] max-w-md sm:w-auto">
                    <div className="glass-card px-6 py-4 rounded-full flex items-center justify-between sm:justify-start gap-4 sm:gap-6 shadow-[0_10px_40px_rgba(0,0,0,0.5)] border-primary/30 neon-border">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white text-xs font-bold shadow-[0_0_10px_#7c3aed]">
                                {compareList.length}
                            </span>
                            <span className="text-sm font-medium text-white hidden sm:inline">Selected for comparison</span>
                        </div>
                        <div className="hidden sm:block w-px h-6 bg-white/20"></div>
                        <button 
                            onClick={() => setShowCompareModal(true)}
                            disabled={compareList.length < 2}
                            className="bg-white text-background hover:bg-gray-200 disabled:bg-white/20 disabled:text-white/50 font-bold py-2 px-6 rounded-full transition-colors text-sm flex items-center gap-2 whitespace-nowrap shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                        >
                            <Scale size={16} />
                            Compare Now
                        </button>
                        <button onClick={() => setCompareList([])} className="text-textMuted hover:text-white p-1 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Compare Modal */}
            {showCompareModal && compareList.length === 2 && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-fade-in">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCompareModal(false)}></div>
                    <div className="relative w-full max-w-4xl glass-card rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2 neon-text">
                                <Scale className="text-primary" /> Compare Products
                            </h2>
                            <button onClick={() => setShowCompareModal(false)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-grow">
                            {/* AI Verdict Section */}
                            <div className="mb-8 p-5 bg-primary/10 border border-primary/30 rounded-2xl neon-border">
                                <h4 className="text-primary font-bold flex items-center gap-2 mb-2 text-lg"><BrainCircuit size={20}/> 🧠 AI Verdict</h4>
                                <p className="text-sm text-gray-300 leading-relaxed">
                                    {getCompareProducts()[0].valueScore > getCompareProducts()[1].valueScore
                                        ? `${getCompareProducts()[0].name} offers better overall value with a score of ${getCompareProducts()[0].valueScore}/10, while ${getCompareProducts()[1].name} might suit specific niche needs.`
                                        : `${getCompareProducts()[1].name} provides superior value for the price point (Score: ${getCompareProducts()[1].valueScore}/10) compared to ${getCompareProducts()[0].name}.`}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {getCompareProducts().map((product, idx) => (
                                    <div key={product.id} className="flex flex-col bg-surface/50 p-6 rounded-2xl border border-white/5 hover:border-primary/30 transition-colors">
                                        <div className="aspect-video bg-[#0a0f1a] rounded-xl p-4 mb-6 flex items-center justify-center relative">
                                            {idx === (getCompareProducts()[0].valueScore > getCompareProducts()[1].valueScore ? 0 : 1) && 
                                                <div className="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded uppercase shadow-[0_0_10px_#7c3aed]">Best Value</div>
                                            }
                                            <img src={product.imageURL} alt={product.name} className="max-h-full object-contain drop-shadow-xl" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white mb-2">{product.name}</h3>
                                        <p className="text-3xl font-bold text-primary mb-6">₹{product.price.toLocaleString('en-IN')}</p>
                                        
                                        <div className="space-y-5 flex-grow">
                                            <div>
                                                <h4 className="text-xs uppercase tracking-wider text-textMuted mb-2 font-semibold">Category</h4>
                                                <p className="text-sm text-white bg-white/5 px-3 py-2 rounded-lg inline-block">{product.category}</p>
                                            </div>
                                            <div>
                                                <h4 className="text-xs uppercase tracking-wider text-textMuted mb-2 font-semibold">Description</h4>
                                                <p className="text-sm text-gray-300 leading-relaxed">{product.description}</p>
                                            </div>
                                            <div>
                                                <h4 className="text-xs uppercase tracking-wider text-textMuted mb-2 font-semibold">Key Features</h4>
                                                <ul className="space-y-2">
                                                    {product.features.map((f, i) => (
                                                        <li key={i} className="text-sm text-white flex items-center gap-2 bg-white/5 px-3 py-2 rounded-lg">
                                                            <Check size={14} className="text-green-400 shrink-0" /> {f}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                db.addToCart(product);
                                                setShowCompareModal(false);
                                                setIsCartOpen(true);
                                            }}
                                            className="mt-8 w-full bg-primary hover:bg-primaryHover text-white font-bold py-3.5 rounded-xl transition-colors shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)]"
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Simple Modals for Navigation Links */}
            {showLoginModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowLoginModal(false)}></div>
                    <div className="relative w-full max-w-md glass-card p-8 rounded-3xl border border-white/10 text-center neon-border">
                        <h2 className="text-2xl font-bold text-white mb-4 neon-text">Welcome Back</h2>
                        <p className="text-textMuted mb-6">Log in to access your personalized AURA experience.</p>
                        <input type="email" placeholder="Email" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-white mb-4 focus:border-primary focus:outline-none" />
                        <input type="password" placeholder="Password" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:border-primary focus:outline-none" />
                        <button onClick={() => { setShowLoginModal(false); showToast("Logged in successfully!"); }} className="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)] transition-all">Log In</button>
                    </div>
                </div>
            )}

            {showContactModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowContactModal(false)}></div>
                    <div className="relative w-full max-w-md glass-card p-8 rounded-3xl border border-white/10 text-center neon-border">
                        <h2 className="text-2xl font-bold text-white mb-4 neon-text">Contact Us</h2>
                        <p className="text-textMuted mb-6">We're here to help with your setup.</p>
                        <textarea placeholder="How can we help?" rows={4} className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:border-primary focus:outline-none resize-none"></textarea>
                        <button onClick={() => { setShowContactModal(false); showToast("Message sent! We'll be in touch."); }} className="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.4)] hover:shadow-[0_0_25px_rgba(139,92,246,0.6)] transition-all">Send Message</button>
                    </div>
                </div>
            )}

            {/* Cart Drawer */}
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

            {/* Footer */}
            <footer className="bg-background/80 pt-20 pb-10 border-t border-white/5 backdrop-blur-md">
                <div className="max-w-[1400px] mx-auto px-6">
                    
                    {/* Google Integration Visibility */}
                    <div className="mb-16 p-8 glass-card rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 border-primary/20 relative overflow-hidden neon-border">
                        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none"></div>
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2 neon-text">
                                ⚡ Powered by Google Gemini + Firebase + Cloud Run
                            </h3>
                            <p className="text-textMuted text-sm max-w-xl">
                                AURA utilizes cutting-edge AI for intelligent recommendations, real-time data, and scalable deployment.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 relative z-10">
                            <span className="px-4 py-2 bg-white/5 rounded-lg text-xs font-bold text-white border border-white/10 backdrop-blur-sm shadow-[0_0_10px_rgba(255,255,255,0.05)]">Gemini API</span>
                            <span className="px-4 py-2 bg-white/5 rounded-lg text-xs font-bold text-white border border-white/10 backdrop-blur-sm shadow-[0_0_10px_rgba(255,255,255,0.05)]">Firebase</span>
                            <span className="px-4 py-2 bg-white/5 rounded-lg text-xs font-bold text-white border border-white/10 backdrop-blur-sm shadow-[0_0_10px_rgba(255,255,255,0.05)]">Cloud Run</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                        {/* Brand */}
                        <div className="flex flex-col items-start">
                            <div className="flex items-center gap-2 mb-6 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
                                <div className="relative w-8 h-8 flex items-center justify-center mr-1">
                                    <div className="w-8 h-8 rounded-full border-[3px] border-white"></div>
                                    <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-primary rounded-full shadow-[0_0_10px_#7c3aed]"></div>
                                </div>
                                <span className="text-2xl font-extrabold tracking-widest text-white">AURA</span>
                            </div>
                            <p className="text-sm text-textMuted">AURA – AI-Powered Personalized Shopping Experience.</p>
                        </div>

                        {/* Products */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Products</h4>
                            <ul className="space-y-4 text-textMuted text-sm">
                                <li><a href="#all-gear" className="hover:text-primary transition-colors">Games</a></li>
                                <li><a href="#all-gear" className="hover:text-primary transition-colors">Consoles</a></li>
                                <li><a href="#all-gear" className="hover:text-primary transition-colors">Controllers</a></li>
                                <li><a href="#all-gear" className="hover:text-primary transition-colors">Accessories</a></li>
                            </ul>
                        </div>

                        {/* Store Info */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Store</h4>
                            <ul className="space-y-4 text-textMuted text-sm">
                                <li>500 Terry Francine Street<br/>San Francisco, CA 94158</li>
                                <li>Mon - Fri: 9am - 9pm</li>
                                <li>info@mysite.com</li>
                                <li>123-456-7890</li>
                            </ul>
                        </div>

                        {/* Policy */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Policy</h4>
                            <ul className="space-y-4 text-textMuted text-sm">
                                <li><a href="#" className="hover:text-primary transition-colors">Terms & Conditions</a></li>
                                <li><a href="#" className="hover:text-primary transition-colors">Shipping Policy</a></li>
                                <li><a href="#" className="hover:text-primary transition-colors">Refund Policy</a></li>
                                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-primary transition-colors">Cookie Policy</a></li>
                                <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h4 className="text-white font-bold mb-4 text-sm">Payment Methods</h4>
                            <div className="flex gap-3">
                                <div onClick={() => showToast("Visa selected")} className="w-12 h-8 bg-white/10 rounded border border-white/5 flex items-center justify-center text-[10px] font-bold hover:shadow-[0_0_10px_#7c3aed] hover:border-primary/50 transition-all cursor-pointer">VISA</div>
                                <div onClick={() => showToast("Mastercard selected")} className="w-12 h-8 bg-white/10 rounded border border-white/5 flex items-center justify-center text-[10px] font-bold hover:shadow-[0_0_10px_#7c3aed] hover:border-primary/50 transition-all cursor-pointer">MC</div>
                                <div onClick={() => showToast("Amex selected")} className="w-12 h-8 bg-white/10 rounded border border-white/5 flex items-center justify-center text-[10px] font-bold hover:shadow-[0_0_10px_#7c3aed] hover:border-primary/50 transition-all cursor-pointer">AMEX</div>
                                <div onClick={() => showToast("PayPal selected")} className="w-12 h-8 bg-white/10 rounded border border-white/5 flex items-center justify-center text-[10px] font-bold hover:shadow-[0_0_10px_#7c3aed] hover:border-primary/50 transition-all cursor-pointer">PAYPAL</div>
                            </div>
                        </div>
                        <div>
                            <h4 className="text-white font-bold mb-4 text-sm md:text-right">Join the Community</h4>
                            <div className="flex gap-4 justify-end text-textMuted">
                                <a href="#" onClick={(e) => { e.preventDefault(); showToast("Opening Facebook..."); }} className="hover:text-primary hover:shadow-[0_0_10px_#7c3aed] transition-all rounded-full p-1">FB</a>
                                <a href="#" onClick={(e) => { e.preventDefault(); showToast("Opening Instagram..."); }} className="hover:text-primary hover:shadow-[0_0_10px_#7c3aed] transition-all rounded-full p-1">IG</a>
                                <a href="#" onClick={(e) => { e.preventDefault(); showToast("Opening YouTube..."); }} className="hover:text-primary hover:shadow-[0_0_10px_#7c3aed] transition-all rounded-full p-1">YT</a>
                                <a href="#" onClick={(e) => { e.preventDefault(); showToast("Opening TikTok..."); }} className="hover:text-primary hover:shadow-[0_0_10px_#7c3aed] transition-all rounded-full p-1">TK</a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Chat Assistant */}
            <ChatAssistant catalog={allProducts} />
        </div>
    );
}

export default App;
