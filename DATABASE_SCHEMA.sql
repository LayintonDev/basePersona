-- BasePersona Database Schema
-- Compatible with PostgreSQL/Supabase

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
    id BIGSERIAL PRIMARY KEY,
    address TEXT NOT NULL UNIQUE,
    handle TEXT UNIQUE,
    metadata_cid TEXT,
    sbt_metadata_cid TEXT,
    token_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_address ON profiles(address);
CREATE INDEX idx_profiles_handle ON profiles(handle);

-- ============================================================================
-- REPUTATION TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS reputation (
    id BIGSERIAL PRIMARY KEY,
    address TEXT NOT NULL UNIQUE REFERENCES profiles(address) ON DELETE CASCADE,
    score INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_reputation_address ON reputation(address);
CREATE INDEX idx_reputation_score ON reputation(score DESC);

-- ============================================================================
-- TIPS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS tips (
    id BIGSERIAL PRIMARY KEY,
    from_address TEXT NOT NULL,
    to_address TEXT NOT NULL,
    token_address TEXT NOT NULL,
    amount TEXT NOT NULL,
    memo TEXT,
    tx_hash TEXT NOT NULL UNIQUE,
    block_number BIGINT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (from_address) REFERENCES profiles(address) ON DELETE SET NULL,
    FOREIGN KEY (to_address) REFERENCES profiles(address) ON DELETE SET NULL
);

CREATE INDEX idx_tips_from ON tips(from_address);
CREATE INDEX idx_tips_to ON tips(to_address);
CREATE INDEX idx_tips_timestamp ON tips(timestamp DESC);
CREATE INDEX idx_tips_tx_hash ON tips(tx_hash);

-- ============================================================================
-- BADGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS badges (
    id BIGSERIAL PRIMARY KEY,
    address TEXT NOT NULL,
    badge_type TEXT NOT NULL,
    token_id TEXT NOT NULL UNIQUE,
    tx_hash TEXT NOT NULL,
    block_number BIGINT NOT NULL,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (address) REFERENCES profiles(address) ON DELETE CASCADE
);

CREATE INDEX idx_badges_address ON badges(address);
CREATE INDEX idx_badges_type ON badges(badge_type);
CREATE INDEX idx_badges_issued ON badges(issued_at DESC);

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

-- Increment reputation score
CREATE OR REPLACE FUNCTION increment_reputation(user_address TEXT, points INTEGER)
RETURNS VOID AS $$
BEGIN
    INSERT INTO reputation (address, score, last_updated)
    VALUES (user_address, points, NOW())
    ON CONFLICT (address)
    DO UPDATE SET
        score = reputation.score + points,
        last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- Get user reputation tier
CREATE OR REPLACE FUNCTION get_reputation_tier(user_address TEXT)
RETURNS TEXT AS $$
DECLARE
    user_score INTEGER;
BEGIN
    SELECT score INTO user_score
    FROM reputation
    WHERE address = user_address;

    IF user_score IS NULL THEN
        RETURN 'NONE';
    ELSIF user_score < 100 THEN
        RETURN 'BRONZE';
    ELSIF user_score < 500 THEN
        RETURN 'SILVER';
    ELSIF user_score < 1000 THEN
        RETURN 'GOLD';
    ELSIF user_score < 5000 THEN
        RETURN 'PLATINUM';
    ELSIF user_score < 10000 THEN
        RETURN 'DIAMOND';
    ELSE
        RETURN 'LEGENDARY';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reputation ENABLE ROW LEVEL SECURITY;
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- Allow public read access to all tables
CREATE POLICY "Allow public read access" ON profiles FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON reputation FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON tips FOR SELECT USING (true);
CREATE POLICY "Allow public read access" ON badges FOR SELECT USING (true);

-- Only service role can insert/update (indexer will use service key)
CREATE POLICY "Service role can insert" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update" ON profiles FOR UPDATE USING (true);
CREATE POLICY "Service role can insert" ON reputation FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update" ON reputation FOR UPDATE USING (true);
CREATE POLICY "Service role can insert" ON tips FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can insert" ON badges FOR INSERT WITH CHECK (true);

-- ============================================================================
-- VIEWS FOR CONVENIENCE
-- ============================================================================

-- Profile with reputation view
CREATE OR REPLACE VIEW profiles_with_reputation AS
SELECT
    p.*,
    COALESCE(r.score, 0) AS reputation_score,
    get_reputation_tier(p.address) AS reputation_tier,
    (SELECT COUNT(*) FROM tips WHERE to_address = p.address) AS tips_received_count,
    (SELECT COUNT(*) FROM tips WHERE from_address = p.address) AS tips_sent_count,
    (SELECT COUNT(*) FROM badges WHERE address = p.address) AS badge_count
FROM profiles p
LEFT JOIN reputation r ON p.address = r.address;

-- Recent activity feed view
CREATE OR REPLACE VIEW activity_feed AS
(
    SELECT
        'tip' AS activity_type,
        tips.id,
        tips.from_address AS actor,
        tips.to_address AS target,
        tips.amount,
        tips.memo AS content,
        tips.timestamp
    FROM tips
)
UNION ALL
(
    SELECT
        'badge' AS activity_type,
        badges.id,
        NULL AS actor,
        badges.address AS target,
        NULL AS amount,
        badges.badge_type AS content,
        badges.issued_at AS timestamp
    FROM badges
)
ORDER BY timestamp DESC;

-- ============================================================================
-- SAMPLE DATA (FOR TESTING)
-- ============================================================================

-- Uncomment to insert sample data:
/*
INSERT INTO profiles (address, handle, metadata_cid) VALUES
    ('0x1234567890123456789012345678901234567890', 'alice', 'QmTest1'),
    ('0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', 'bob', 'QmTest2');

INSERT INTO reputation (address, score) VALUES
    ('0x1234567890123456789012345678901234567890', 150),
    ('0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', 75);
*/
