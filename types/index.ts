export interface Bean {
    id: string; // UUID
    name: string;
    description: string;
    image_main: string;
    top_img: string;
    bot_img: string;
    roast_level: string; // 'Light', 'Medium', 'Dark'
    color: string;
    stats: {
        left: { name: string; value: number }[];
        right: { name: string; value: number }[];
    };
    created_at?: string;
}

export interface Review {
    id: string; // UUID
    name: string;
    role: string;
    rating: number;
    text: string;
    position_x: number;
    position_y: number;
    created_at?: string;
}

export interface RoastLevel {
    id: number;
    title: string;
    description: string;
    image: string | null;
    specs: string[]; // JSON array of strings
    created_at?: string;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    price: number;
    category: string;
    image: string | null;
    available: boolean;
}

export interface Order {
    id: number;
    table_no: string;
    status: 'pending' | 'cooking' | 'served' | 'cancelled' | 'paid';
    total_price: number;
    created_at: string;
    items?: OrderItem[]; // Optional for when fetching list simply
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    product?: Product; // Join result
    quantity: number;
    notes: string | null;
    price: number;
}
