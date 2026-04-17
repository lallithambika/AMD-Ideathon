import { Product, CartItem, Order } from './types.ts';

// --- 1. PRODUCT GENERATOR (1000 ITEMS) ---
const CATEGORIES = ['Games', 'Consoles', 'Controllers', 'Accessories', 'Audio', 'Smart Home'];
const PREFIXES = ['AURA', 'Quantum', 'Cyber', 'Neon', 'Stealth', 'Nova', 'Void', 'Apex', 'Titan', 'Echo'];
const BASES = ['Mouse', 'Keyboard', 'Headset', 'Controller', 'Console', 'Monitor', 'Drive', 'Chair', 'Mic', 'Desk'];
const SUFFIXES = ['Pro', 'Max', 'Ultra', 'V2', 'Elite', 'X', 'Plus', 'Mini', 'Core', 'Prime'];

// Highly reliable Unsplash URLs that match the categories perfectly
const IMAGE_MAP: Record<string, string[]> = {
    'Games': [
        'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600'
    ],
    'Consoles': [
        'https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?auto=format&fit=crop&q=80&w=600'
    ],
    'Controllers': [
        'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1580234811497-9df7fd2f357e?auto=format&fit=crop&q=80&w=600'
    ],
    'Accessories': [
        'https://images.unsplash.com/photo-1527814050087-379381547996?auto=format&fit=crop&q=80&w=600', // Mouse
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=600', // Keyboard
        'https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&q=80&w=600'  // Chair
    ],
    'Audio': [
        'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1599669500515-b3e16fa6fa7f?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=600'
    ],
    'Smart Home': [
        'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1557438159-51eecce8992b?auto=format&fit=crop&q=80&w=600',
        'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=600'
    ]
};

const generateProducts = (): Product[] => {
    const products: Product[] = [];
    for (let i = 1; i <= 1000; i++) {
        const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
        const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
        const base = category === 'Games' ? 'Protocol' : BASES[Math.floor(Math.random() * BASES.length)];
        const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
        
        const name = category === 'Games' 
            ? `${prefix} ${base}: ${suffix} Edition`
            : `${prefix} ${base} ${suffix}`;

        const price = Math.floor(Math.random() * 49500) + 500;
        const isSale = Math.random() > 0.8;
        const originalPrice = isSale ? price + Math.floor(price * 0.2) : undefined;

        const categoryImages = IMAGE_MAP[category] || IMAGE_MAP['Accessories'];
        const imageURL = categoryImages[Math.floor(Math.random() * categoryImages.length)];
        
        const rating = Number((Math.random() * 2 + 3).toFixed(1));
        // Calculate a mock value score based on rating and a random factor
        const valueScore = Number(((rating / 5) * 8 + (Math.random() * 2)).toFixed(1));

        products.push({
            id: `p_${i}`,
            name,
            price,
            originalPrice,
            category,
            description: `High-performance ${category.toLowerCase()} designed for ultimate precision and immersion. Features advanced technology for the modern setup.`,
            imageURL,
            features: ['High Performance', 'Durable Build', 'Premium Materials'],
            isSale,
            rating,
            stock: Math.floor(Math.random() * 100) + 1,
            valueScore,
            viewers: Math.floor(Math.random() * 40) + 1
        });
    }
    return products;
};

// --- 2. REAL-TIME DATABASE SIMULATION (FIREBASE MOCK) ---
class Database extends EventTarget {
    private products: Product[] = [];
    private cart: CartItem[] = [];
    private orders: Order[] = [];

    constructor() {
        super();
        this.initProducts();
        this.loadCart();
    }

    private initProducts() {
        const stored = localStorage.getItem('aura_products');
        if (stored) {
            this.products = JSON.parse(stored);
        } else {
            this.products = generateProducts();
            localStorage.setItem('aura_products', JSON.stringify(this.products));
        }
    }

    private loadCart() {
        const stored = localStorage.getItem('aura_cart');
        if (stored) {
            this.cart = JSON.parse(stored);
        }
    }

    private saveCart() {
        localStorage.setItem('aura_cart', JSON.stringify(this.cart));
        this.dispatchEvent(new CustomEvent('cart_updated', { detail: this.cart }));
    }

    getProducts(): Product[] {
        return this.products;
    }

    getCart(): CartItem[] {
        return this.cart;
    }

    addToCart(product: Product) {
        const existing = this.cart.find(item => item.product.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            this.cart.push({ product, quantity: 1 });
        }
        this.saveCart();
    }

    updateCartQuantity(productId: string, delta: number) {
        const item = this.cart.find(i => i.product.id === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                this.cart = this.cart.filter(i => i.product.id !== productId);
            }
            this.saveCart();
        }
    }

    removeFromCart(productId: string) {
        this.cart = this.cart.filter(i => i.product.id !== productId);
        this.saveCart();
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
    }

    placeOrder(): Order {
        const totalAmount = this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        const order: Order = {
            id: `ord_${Date.now()}`,
            items: [...this.cart],
            totalAmount,
            timestamp: Date.now(),
            status: 'completed'
        };
        this.orders.push(order);
        localStorage.setItem('aura_orders', JSON.stringify(this.orders));
        this.clearCart();
        return order;
    }

    onCartSnapshot(callback: (cart: CartItem[]) => void): () => void {
        const handler = (e: Event) => callback((e as CustomEvent).detail);
        this.addEventListener('cart_updated', handler);
        callback(this.cart);
        return () => this.removeEventListener('cart_updated', handler);
    }
}

export const db = new Database();
