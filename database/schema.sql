-- BasePersona Database Schema
-- PostgreSQL / Supabase

-- =========================================
-- PROFILES TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS profiles (
  address TEXT PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL,
  basename TEXT,
  metadata_cid TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_handle ON profiles(handle);
CREATE INDEX idx_profiles_basename ON profiles(basename);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);

-- =========================================
-- TIPS TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS tips (
  id SERIAL PRIMARY KEY,
  tx_hash TEXT UNIQUE NOT NULL,
  from_address TEXT NOT NULL,
  to_address TEXT NOT NULL,
  token_address TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  memo TEXT,
  block_number BIGINT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tips_from ON tips(from_address);
CREATE INDEX idx_tips_to ON tips(to_address);
CREATE INDEX idx_tips_timestamp ON tips(timestamp DESC);
CREATE INDEX idx_tips_tx_hash ON tips(tx_hash);

-- =========================================
-- BADGES TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS badges (
  id SERIAL PRIMARY KEY,
  address TEXT NOT NULL,
  badge_type TEXT NOT NULL,
  badge_token_id TEXT,
  tx_hash TEXT UNIQUE NOT NULL,
  block_number BIGINT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_badges_address ON badges(address);
CREATE INDEX idx_badges_type ON badges(badge_type);
CREATE INDEX idx_badges_issued_at ON badges(issued_at DESC);

-- =========================================
-- REPUTATION TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS reputation (
  address TEXT PRIMARY KEY,
  score NUMERIC DEFAULT 0,
  rank INTEGER,
  tips_sent INTEGER DEFAULT 0,
  tips_received INTEGER DEFAULT 0,
  badges_count INTEGER DEFAULT 0,
  last_activity TIMESTAMPTZ,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reputation_score ON reputation(score DESC);
CREATE INDEX idx_reputation_rank ON reputation(rank);

-- =========================================
-- POSTS TABLE (Optional for MVP)
-- =========================================
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  author_address TEXT NOT NULL REFERENCES profiles(address),
  content_cid TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_posts_author ON posts(author_address);
CREATE INDEX idx_posts_created ON posts(created_at DESC);

-- =========================================
-- PROCESSED BLOCKS TABLE (Indexer Idempotency)
-- =========================================
CREATE TABLE IF NOT EXISTS processed_blocks (
  block_number BIGINT PRIMARY KEY,
  block_hash TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================
-- INDEXER STATE TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS indexer_state (
  id INTEGER PRIMARY KEY DEFAULT 1,
  last_processed_block BIGINT NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- Insert initial state
INSERT INTO indexer_state (id, last_processed_block) 
VALUES (1, 0) 
ON CONFLICT (id) DO NOTHING;

-- =========================================
-- FUNCTIONS & TRIGGERS
-- =========================================

-- Update reputation when tips change
CREATE OR REPLACE FUNCTION update_reputation_on_tip()
RETURNS TRIGGER AS $$
BEGIN
  -- Update sender
  INSERT INTO reputation (address, tips_sent, last_activity, last_updated)
  VALUES (NEW.from_address, 1, NEW.timestamp, NOW())
  ON CONFLICT (address) 
  DO UPDATE SET 
    tips_sent = reputation.tips_sent + 1,
    last_activity = NEW.timestamp,
    last_updated = NOW();

  -- Update receiver
  INSERT INTO reputation (address, tips_received, last_activity, last_updated)
  VALUES (NEW.to_address, 1, NEW.timestamp, NOW())
  ON CONFLICT (address) 
  DO UPDATE SET 
    tips_received = reputation.tips_received + 1,
    last_activity = NEW.timestamp,
    last_updated = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_reputation_on_tip
AFTER INSERT ON tips
FOR EACH ROW
EXECUTE FUNCTION update_reputation_on_tip();

-- Update reputation when badges change
CREATE OR REPLACE FUNCTION update_reputation_on_badge()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO reputation (address, badges_count, last_activity, last_updated)
  VALUES (NEW.address, 1, NEW.issued_at, NOW())
  ON CONFLICT (address) 
  DO UPDATE SET 
    badges_count = reputation.badges_count + 1,
    last_activity = NEW.issued_at,
    last_updated = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_reputation_on_badge
AFTER INSERT ON badges
FOR EACH ROW
EXECUTE FUNCTION update_reputation_on_badge();

-- Auto-update profiles.updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_profiles_timestamp
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =========================================
-- VIEWS (Optional for easier querying)
-- =========================================

CREATE OR REPLACE VIEW v_leaderboard AS
SELECT 
  p.address,
  p.handle,
  p.avatar_url,
  r.score,
  r.rank,
  r.tips_sent,
  r.tips_received,
  r.badges_count
FROM reputation r
JOIN profiles p ON r.address = p.address
ORDER BY r.score DESC, r.badges_count DESC
LIMIT 100;

-- =========================================
-- ROW LEVEL SECURITY (RLS) - Optional for Supabase
-- =========================================

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE reputation ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone can read, only service can write
CREATE POLICY "Profiles are publicly readable" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Service can insert profiles" ON profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Service can update profiles" ON profiles
  FOR UPDATE USING (true);

-- Tips: Anyone can read, only service can write
CREATE POLICY "Tips are publicly readable" ON tips
  FOR SELECT USING (true);

CREATE POLICY "Service can insert tips" ON tips
  FOR INSERT WITH CHECK (true);

-- Badges: Anyone can read, only service can write
CREATE POLICY "Badges are publicly readable" ON badges
  FOR SELECT USING (true);

CREATE POLICY "Service can insert badges" ON badges
  FOR INSERT WITH CHECK (true);

-- Reputation: Anyone can read, only service can write
CREATE POLICY "Reputation is publicly readable" ON reputation
  FOR SELECT USING (true);

CREATE POLICY "Service can update reputation" ON reputation
  FOR ALL USING (true);

-- =========================================
-- SEED DATA (Optional - for testing)
-- =========================================

-- Example: Insert test profile
-- INSERT INTO profiles (address, handle, bio) 
-- VALUES ('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', 'testuser', 'Test user profile');
