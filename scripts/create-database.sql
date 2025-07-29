-- Create the main database tables for the House Rental Recommendation App

-- Houses table
CREATE TABLE IF NOT EXISTS houses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    size INTEGER NOT NULL, -- in square feet
    bedrooms INTEGER,
    bathrooms DECIMAL(2, 1),
    location_address TEXT NOT NULL,
    location_city VARCHAR(100) NOT NULL,
    location_state VARCHAR(50) NOT NULL,
    location_zip VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    image_urls TEXT[], -- Array of image URLs
    tags TEXT[], -- Array of tags for ML (not shown to users)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    preferences JSONB, -- Store user preferences as JSON
    has_completed_onboarding BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User interactions table
CREATE TABLE IF NOT EXISTS user_interactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    house_id INTEGER REFERENCES houses(id) ON DELETE CASCADE,
    interaction_type VARCHAR(20) NOT NULL, -- 'like', 'dislike', 'view'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, house_id, interaction_type)
);

-- Recommendations table
CREATE TABLE IF NOT EXISTS recommendations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    house_id INTEGER REFERENCES houses(id) ON DELETE CASCADE,
    score DECIMAL(5, 4) NOT NULL, -- Recommendation confidence score
    algorithm_version VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, house_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_houses_location ON houses(location_city, location_state);
CREATE INDEX IF NOT EXISTS idx_houses_price ON houses(price);
CREATE INDEX IF NOT EXISTS idx_houses_size ON houses(size);
CREATE INDEX IF NOT EXISTS idx_user_interactions_user_id ON user_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_score ON recommendations(score DESC);

-- Insert sample data
INSERT INTO houses (title, description, price, size, bedrooms, bathrooms, location_address, location_city, location_state, location_zip, image_urls, tags) VALUES
('Modern Downtown Apartment', 'Stylish apartment in the heart of downtown', 2500.00, 850, 2, 2.0, '123 Main St', 'Seattle', 'WA', '98101', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['modern', 'downtown', 'apartment', 'luxury', 'city-view']),
('Cozy Suburban House', 'Family-friendly house with garden', 1800.00, 1200, 3, 2.0, '456 Oak Ave', 'Bellevue', 'WA', '98004', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['suburban', 'family', 'garden', 'quiet', 'spacious']),
('Luxury Waterfront Condo', 'Premium condo with water views', 3200.00, 1100, 2, 2.5, '789 Water St', 'Seattle', 'WA', '98109', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['luxury', 'waterfront', 'condo', 'view', 'premium']),
('Studio Loft in Arts District', 'Creative space in vibrant neighborhood', 1400.00, 600, 1, 1.0, '321 Art Blvd', 'Seattle', 'WA', '98102', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['studio', 'loft', 'arts', 'creative', 'urban']),
('Victorian Townhouse', 'Historic charm meets modern amenities', 2800.00, 1400, 3, 2.5, '654 Hill St', 'Seattle', 'WA', '98102', ARRAY['/placeholder.svg?height=300&width=400'], ARRAY['victorian', 'historic', 'townhouse', 'character', 'renovated']);
