import { Product } from './types.ts';

export const CATEGORIES = ['All', 'Games', 'Consoles', 'Controllers', 'Accessories'];

export const MOCK_PRODUCTS: Product[] = [
    {
        id: 'p1',
        name: 'AURA Quantum Console',
        price: 899.00,
        category: 'Consoles',
        description: 'Next-gen console with quantum processing, 4TB NVMe SSD, and 8K 120fps support.',
        imageURL: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&q=80&w=600',
        features: ['4TB NVMe', '8K 120fps', 'Quantum Chip'],
        isSale: false
    },
    {
        id: 'p2',
        name: 'AURA Pulse Headset',
        price: 149.99,
        category: 'Accessories',
        description: 'Studio-grade spatial audio headset with AI active noise cancellation.',
        imageURL: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=600',
        features: ['Spatial Audio', 'AI ANC', '50h Battery'],
        isSale: false
    },
    {
        id: 'p3',
        name: 'Ergo-X Gaming Chair',
        price: 299.99,
        originalPrice: 349.99,
        category: 'Accessories',
        description: 'Premium ergonomic chair with adaptive lumbar support and cooling gel memory foam.',
        imageURL: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&q=80&w=600',
        features: ['Cooling Gel', 'Adaptive Lumbar', '4D Armrests'],
        isSale: true
    },
    {
        id: 'p4',
        name: 'AURA Swift Mouse',
        price: 79.99,
        category: 'Accessories',
        description: 'Ultra-lightweight 55g wireless mouse with 30K DPI optical sensor.',
        imageURL: 'https://images.unsplash.com/photo-1527814050087-379381547996?auto=format&fit=crop&q=80&w=600',
        features: ['30K DPI', '55g Weight', 'Optical Switches'],
        isSale: false
    },
    {
        id: 'p5',
        name: 'Neon Mechanical Keyboard',
        price: 129.99,
        originalPrice: 159.99,
        category: 'Accessories',
        description: 'Wireless 75% mechanical keyboard with hot-swappable linear switches and per-key RGB.',
        imageURL: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=600',
        features: ['Hot-swappable', '75% Layout', 'PBT Keycaps'],
        isSale: true
    },
    {
        id: 'p6',
        name: 'Cyber Protocol: 2077',
        price: 59.99,
        originalPrice: 69.99,
        category: 'Games',
        description: 'Open-world RPG set in a dystopian cyberpunk future with branching storylines.',
        imageURL: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=600',
        features: ['Open World', 'RPG', 'Ray Tracing'],
        isSale: true
    },
    {
        id: 'p7',
        name: 'Ethereal Journey',
        price: 49.99,
        category: 'Games',
        description: 'Award-winning action-adventure game with breathtaking visuals and deep lore.',
        imageURL: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600',
        features: ['Single Player', 'Adventure', 'Award Winner'],
        isSale: false
    },
    {
        id: 'p8',
        name: 'AURA Elite Controller',
        price: 119.99,
        category: 'Controllers',
        description: 'Pro-grade wireless controller with magnetic hall-effect sticks and 4 back paddles.',
        imageURL: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&q=80&w=600',
        features: ['Hall-effect', '4 Back Paddles', 'Custom Profiles'],
        isSale: false
    }
];
