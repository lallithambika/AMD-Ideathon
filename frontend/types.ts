export interface Product {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    category: string;
    description: string;
    imageURL: string;
    features: string[];
    isSale?: boolean;
    rating: number;
    stock: number;
    valueScore: number; // Added for AI Value Score
    viewers: number;    // Added for Live Activity
}

export interface UserPreferences {
    budget: number;
    category: string;
    interests: string;
}

export interface AIRecommendation {
    productId: string;
    tag: string;
    reasoning: string;
    matchScore: number;
}

export interface RecommendedProduct extends Product {
    aiTag: string;
    aiReasoning: string;
    matchScore: number;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface Order {
    id: string;
    items: CartItem[];
    totalAmount: number;
    timestamp: number;
    status: 'completed';
}
