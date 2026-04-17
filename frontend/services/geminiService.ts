import { GoogleGenAI, Type } from '@google/genai';
import { Product, UserPreferences, AIRecommendation, ChatMessage } from '../types.ts';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });
const MODEL_NAME = 'gemini-2.5-flash';

export async function getPersonalizedRecommendations(
    preferences: UserPreferences,
    catalog: Product[],
    isOptimizing: boolean = false
): Promise<AIRecommendation[]> {
    
    // PRE-FILTERING: 1000 products is too large for the prompt context.
    // We filter down to the top 30 most relevant candidates based on budget and category.
    const candidates = catalog
        .filter(p => p.price <= preferences.budget)
        .filter(p => preferences.category === 'All' || p.category === preferences.category)
        .slice(0, 30); // Take top 30 to send to Gemini

    if (candidates.length === 0) {
        return []; // No products fit the basic criteria
    }

    const optimizationInstruction = isOptimizing 
        ? "CRITICAL: The user clicked 'Optimize My Setup'. You MUST find the absolute best synergy between products. Prioritize items that work perfectly together (e.g., a console + a great controller, or a mouse + keyboard) while strictly staying under the budget. Be highly critical of the match score."
        : "";

    const prompt = `
    You are AURA, an elite AI Personal Shopping Agent for a premium SaaS e-commerce platform.
    
    User Preferences:
    - Budget: ₹${preferences.budget}
    - Preferred Category: ${preferences.category}
    - Additional Interests/Context: ${preferences.interests || 'None provided'}

    ${optimizationInstruction}

    Available Product Candidates (JSON):
    ${JSON.stringify(candidates.map(p => ({ id: p.id, name: p.name, price: p.price, category: p.category, features: p.features })), null, 2)}

    Task:
    1. Analyze the candidates and select 3 to 4 products that best match the user's preferences and budget.
    2. Calculate a "Match Score" (integer from 0 to 100) representing how perfectly this product fits their exact needs and budget.
    3. Provide a short, highly personalized explanation (1-2 sentences max) for WHY this product is a perfect fit. Make it sound like an intelligent AI assistant speaking directly to the user (e.g., "Perfect for your budget and gaming needs with high performance and durability.").
    4. Assign a catchy tag (e.g., "Best for You", "Under Budget", "Top Pick", "Perfect Synergy").

    Return the response strictly as a JSON array matching the provided schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            productId: {
                                type: Type.STRING,
                                description: 'The ID of the recommended product.'
                            },
                            tag: {
                                type: Type.STRING,
                                description: 'A short, catchy tag.'
                            },
                            reasoning: {
                                type: Type.STRING,
                                description: 'A short explanation of why this product fits.'
                            },
                            matchScore: {
                                type: Type.INTEGER,
                                description: 'A score from 0 to 100 indicating how well it matches the user preferences.'
                            }
                        },
                        required: ['productId', 'tag', 'reasoning', 'matchScore']
                    }
                },
                temperature: isOptimizing ? 0.2 : 0.5,
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as AIRecommendation[];
        }
        return [];
    } catch (error) {
        console.error("Error fetching recommendations:", error);
        throw new Error("Failed to generate recommendations.");
    }
}

export async function sendChatMessage(
    history: ChatMessage[],
    newMessage: string,
    catalog: Product[]
): Promise<string> {
    
    // Pass a small sample of categories/price ranges instead of 1000 products to save tokens
    const sampleCatalog = catalog.slice(0, 10);

    const systemInstruction = `
    You are AURA AI, a highly intelligent, premium shopping assistant for the AURA e-commerce platform.
    Your tone is professional, helpful, concise, and slightly futuristic.
    
    We have over 1000 products in our database. Here is a small sample of what we offer:
    ${JSON.stringify(sampleCatalog.map(p => ({ name: p.name, price: p.price, category: p.category })), null, 2)}
    
    Answer user queries, suggest products, and explain why certain items are good. Keep responses under 3 paragraphs.
    `;

    const contents = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));
    
    contents.push({
        role: 'user',
        parts: [{ text: newMessage }]
    });

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contents,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
            }
        });

        return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
        console.error("Error in chat:", error);
        return "I'm currently experiencing technical difficulties. Please try again later.";
    }
}
