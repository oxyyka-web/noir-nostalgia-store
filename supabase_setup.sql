-- ============================================
-- NOIR & NOSTALGIA — Supabase Products Setup
-- ============================================
-- Paste this ENTIRE script into:
-- Supabase Dashboard → SQL Editor → New Query → Run

-- 1. Create the products table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    image TEXT NOT NULL,
    description TEXT
);

-- 2. Enable Row Level Security (required by Supabase)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- 3. Allow public read access (anyone can view products)
CREATE POLICY "Allow public read access"
    ON products
    FOR SELECT
    USING (true);

-- 4. Insert all 8 products
INSERT INTO products (name, price, image, description) VALUES
(
    'Leica M3 Classic',
    1450,
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=1000&auto=format&fit=crop',
    'The pinnacle of analog rangefinder design. Crafted with relentless precision, this timeless tool represents an era where mechanical perfection met photographic artistry. Excellent for both collectors and active street photographers seeking an authentic tactile experience.'
),
(
    'Underwood No. 5',
    320,
    'https://images.unsplash.com/photo-1504691342899-4d92b50853e1?q=80&w=1000&auto=format&fit=crop',
    'Considered the most successful typewriter design in history. Its exposed mechanics, satisfying keystrokes, and heavy cast-iron frame evoke the golden age of literature. A beautiful display piece that still invites you to write your masterpiece.'
),
(
    'Heritage Leather Satchel',
    285,
    'https://images.unsplash.com/photo-1549439602-43ebca2327af?q=80&w=1000&auto=format&fit=crop',
    'Hand-stitched from full-grain vintage leather, designed to weather gorgeously with every passing decade. Featuring solid brass hardware and an unlined interior that exposes raw craftsmanship. An essential companion for the sophisticated traveler.'
),
(
    'Oyster Perpetual Vintage',
    3200,
    'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=1000&auto=format&fit=crop',
    'A horological masterpiece featuring an automatic mechanical movement and a beautifully aged dial. Strikingly minimal, it commands respect quietly. It is a timeless heirloom designed to transcend passing fads and remain perpetually elegant.'
),
(
    'Aviator Sunglasses',
    150,
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=1000&auto=format&fit=crop',
    'Original 1970s deadstock aviators with pristine gold frames and rich gradient lenses. True timeless cool.'
),
(
    'Analog Turntable',
    850,
    'https://images.unsplash.com/photo-1461360228754-6e81c478b882?q=80&w=1000&auto=format&fit=crop',
    'High-fidelity audio meets mid-century modern design. A restored classic turntable with a warm, analog soul.'
),
(
    'Brass Compass',
    95,
    'https://images.unsplash.com/photo-1529336953128-a85760f58cb5?q=80&w=1000&auto=format&fit=crop',
    'A heavy, solid brass pocket compass. Essential for the explorer who refuses to rely entirely on digital signals.'
),
(
    'Fountain Pen',
    210,
    'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?q=80&w=1000&auto=format&fit=crop',
    'A meticulously crafted fountain pen with an 18k gold nib. Brings the art of handwritten correspondence back to life.'
);

-- Done! You should see "Success" after running this.
-- Your website will now automatically fetch these products from Supabase.
