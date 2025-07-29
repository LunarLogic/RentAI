-- Drop existing tables if they exist (to fix the schema)
DROP TABLE IF EXISTS recommendations CASCADE;
DROP TABLE IF EXISTS user_interactions CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS houses CASCADE;

-- Create users table with UUID primary key
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT auth.uid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    has_completed_onboarding BOOLEAN DEFAULT false,
    preferences JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create houses table with integer primary key
CREATE TABLE houses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    size INTEGER NOT NULL,
    bedrooms INTEGER,
    bathrooms DECIMAL(2, 1),
    location_address TEXT NOT NULL,
    location_city VARCHAR(100) NOT NULL,
    location_state VARCHAR(50) NOT NULL,
    location_zip VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    image_urls TEXT[],
    tags TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Create user_interactions table with UUID user_id
CREATE TABLE user_interactions (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    house_id INTEGER REFERENCES houses(id) ON DELETE CASCADE,
    interaction_type VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, house_id, interaction_type)
);

-- Create recommendations table with UUID user_id
CREATE TABLE recommendations (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    house_id INTEGER REFERENCES houses(id) ON DELETE CASCADE,
    score DECIMAL(5, 4) NOT NULL,
    algorithm_version VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, house_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_houses_location ON houses(location_city, location_state);
CREATE INDEX IF NOT EXISTS idx_houses_price ON houses(price);
CREATE INDEX IF NOT EXISTS idx_houses_size ON houses(size);
CREATE INDEX IF NOT EXISTS idx_houses_active ON houses(is_active);
CREATE INDEX IF NOT EXISTS idx_user_interactions_user_id ON user_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_interactions_house_id ON user_interactions(house_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_score ON recommendations(score DESC);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Service role can manage users" ON users
  FOR ALL USING (auth.role() = 'service_role');

-- Create policies for houses table (public read)
CREATE POLICY "Anyone can view active houses" ON houses
  FOR SELECT USING (is_active = true);

CREATE POLICY "Service role can manage houses" ON houses
  FOR ALL USING (auth.role() = 'service_role');

-- Create policies for user_interactions table
CREATE POLICY "Users can view own interactions" ON user_interactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interactions" ON user_interactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interactions" ON user_interactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage interactions" ON user_interactions
  FOR ALL USING (auth.role() = 'service_role');

-- Create policies for recommendations table
CREATE POLICY "Users can view own recommendations" ON recommendations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recommendations" ON recommendations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role can manage recommendations" ON recommendations
  FOR ALL USING (auth.role() = 'service_role');

-- Insert sample houses data
INSERT INTO houses (title, description, price, size, bedrooms, bathrooms, location_address, location_city, location_state, location_zip, image_urls, tags) VALUES
('Modern Downtown Apartment', 'Stylish apartment in the heart of downtown with city views', 2500.00, 850, 2, 2.0, '123 Main St', 'Seattle', 'WA', '98101', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['modern', 'downtown', 'apartment', 'luxury', 'city-view']),
('Cozy Suburban House', 'Family-friendly house with garden and quiet neighborhood', 1800.00, 1200, 3, 2.0, '456 Oak Ave', 'Bellevue', 'WA', '98004', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['suburban', 'family', 'garden', 'quiet', 'spacious']),
('Luxury Waterfront Condo', 'Premium condo with stunning water views and modern amenities', 3200.00, 1100, 2, 2.5, '789 Water St', 'Seattle', 'WA', '98109', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['luxury', 'waterfront', 'condo', 'view', 'premium']),
('Studio Loft in Arts District', 'Creative space in vibrant neighborhood with exposed brick', 1400.00, 600, 1, 1.0, '321 Art Blvd', 'Seattle', 'WA', '98102', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['studio', 'loft', 'arts', 'creative', 'urban']),
('Victorian Townhouse', 'Historic charm meets modern amenities in this renovated townhouse', 2800.00, 1400, 3, 2.5, '654 Hill St', 'Seattle', 'WA', '98102', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['victorian', 'historic', 'townhouse', 'character', 'renovated']),
('Minimalist Apartment', 'Clean, modern living space with efficient layout', 2000.00, 750, 1, 1.0, '987 Pine St', 'Seattle', 'WA', '98101', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['minimalist', 'modern', 'clean', 'efficient', 'bright']),
('Family Home with Yard', 'Perfect for families with children, large backyard', 2200.00, 1600, 4, 3.0, '159 Maple Dr', 'Redmond', 'WA', '98052', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['family', 'yard', 'spacious', 'suburban', 'safe']),
('Industrial Loft', 'Converted warehouse with exposed brick and high ceilings', 2600.00, 1000, 2, 2.0, '753 Industrial Way', 'Seattle', 'WA', '98134', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['industrial', 'loft', 'exposed-brick', 'converted', 'unique']),
('Eco-Friendly Cottage', 'Sustainable living in green neighborhood with solar panels', 1900.00, 900, 2, 1.5, '246 Green Ave', 'Seattle', 'WA', '98103', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['eco-friendly', 'cottage', 'sustainable', 'green', 'cozy']),
('High-Rise Penthouse', 'Luxury living with panoramic city views on top floor', 4500.00, 1800, 3, 3.0, '852 Sky Tower', 'Seattle', 'WA', '98101', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['penthouse', 'luxury', 'high-rise', 'panoramic', 'exclusive']),
('Charming Craftsman Bungalow', 'Classic craftsman style with original hardwood floors', 2100.00, 1050, 2, 2.0, '369 Craftsman St', 'Seattle', 'WA', '98103', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['craftsman', 'bungalow', 'hardwood', 'classic', 'charming']),
('Contemporary Condo', 'Modern condo with sleek finishes and city access', 2400.00, 900, 2, 2.0, '741 Modern Ave', 'Seattle', 'WA', '98109', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['contemporary', 'condo', 'modern', 'sleek', 'urban']),
('Garden Apartment', 'Ground floor apartment with private garden access', 1950.00, 800, 1, 1.0, '852 Garden Ln', 'Seattle', 'WA', '98119', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['garden', 'apartment', 'private', 'ground-floor', 'peaceful']),
('Urban Townhome', 'Multi-level townhome in trendy neighborhood', 2700.00, 1300, 3, 2.5, '963 Urban St', 'Seattle', 'WA', '98107', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['townhome', 'urban', 'multi-level', 'trendy', 'modern']),
('Renovated Duplex', 'Recently renovated duplex with modern appliances', 2200.00, 1100, 2, 2.0, '147 Duplex Dr', 'Seattle', 'WA', '98108', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['duplex', 'renovated', 'modern', 'appliances', 'updated']),
('Modern Studio', 'Efficient studio perfect for young professionals', 1600.00, 550, 1, 1.0, '258 Student Ave', 'Seattle', 'WA', '98105', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['studio', 'modern', 'efficient', 'professional', 'compact']);

-- Create a function to get random houses (for better randomization)
CREATE OR REPLACE FUNCTION get_random_houses(limit_count integer)
RETURNS SETOF houses AS $$
BEGIN
  RETURN QUERY
  SELECT * FROM houses 
  WHERE is_active = true 
  ORDER BY RANDOM() 
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_houses_updated_at BEFORE UPDATE ON houses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
