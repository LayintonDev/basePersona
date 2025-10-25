-- Migration: Add Social Features Tables
-- Description: Adds follows, activities, and notifications tables for social features
-- Date: 2025-10-25

-- ============================================================================
-- FOLLOWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_address VARCHAR(42) NOT NULL,
  following_address VARCHAR(42) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT follows_unique UNIQUE (follower_address, following_address),
  CONSTRAINT follows_no_self_follow CHECK (follower_address != following_address)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_address);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_address);
CREATE INDEX IF NOT EXISTS idx_follows_created_at ON follows(created_at DESC);

-- ============================================================================
-- ACTIVITIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_address VARCHAR(42) NOT NULL,
  activity_type VARCHAR(50) NOT NULL, -- 'claim_handle', 'mint_profile', 'send_tip', 'receive_tip', 'award_badge', 'receive_badge', 'follow', 'unfollow'
  metadata JSONB NOT NULL DEFAULT '{}', -- Flexible JSON for activity-specific data
  tx_hash VARCHAR(66), -- Optional transaction hash
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_activities_user_address ON activities(user_address);
CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_tx_hash ON activities(tx_hash) WHERE tx_hash IS NOT NULL;

-- Composite index for user activity feed
CREATE INDEX IF NOT EXISTS idx_activities_user_created ON activities(user_address, created_at DESC);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_address VARCHAR(42) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'new_follower', 'tip_received', 'badge_awarded', 'mention'
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}', -- Additional data (actor_address, amount, badge_id, etc.)
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_address ON notifications(user_address);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- Composite index for unread notifications query
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_address, read, created_at DESC);

-- ============================================================================
-- HELPER VIEWS
-- ============================================================================

-- View: User follow stats
CREATE OR REPLACE VIEW user_follow_stats AS
SELECT 
  address,
  (SELECT COUNT(*) FROM follows WHERE follower_address = address) AS following_count,
  (SELECT COUNT(*) FROM follows WHERE following_address = address) AS followers_count
FROM (
  SELECT DISTINCT follower_address AS address FROM follows
  UNION
  SELECT DISTINCT following_address AS address FROM follows
) AS all_users;

-- View: Unread notification counts
CREATE OR REPLACE VIEW user_notification_counts AS
SELECT 
  user_address,
  COUNT(*) AS total_notifications,
  COUNT(*) FILTER (WHERE read = FALSE) AS unread_count
FROM notifications
GROUP BY user_address;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function: Get activity feed for a user (from users they follow)
CREATE OR REPLACE FUNCTION get_user_activity_feed(
  p_user_address VARCHAR(42),
  p_limit INT DEFAULT 50,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  user_address VARCHAR(42),
  activity_type VARCHAR(50),
  metadata JSONB,
  tx_hash VARCHAR(66),
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT a.id, a.user_address, a.activity_type, a.metadata, a.tx_hash, a.created_at
  FROM activities a
  WHERE a.user_address IN (
    SELECT following_address 
    FROM follows 
    WHERE follower_address = p_user_address
  )
  OR a.user_address = p_user_address  -- Include own activities
  ORDER BY a.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- Function: Create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_address VARCHAR(42),
  p_type VARCHAR(50),
  p_title VARCHAR(255),
  p_content TEXT,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  INSERT INTO notifications (user_address, type, title, content, metadata)
  VALUES (p_user_address, p_type, p_title, p_content, p_metadata)
  RETURNING id INTO v_notification_id;
  
  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger: Auto-create notification on new follow
CREATE OR REPLACE FUNCTION notify_new_follower()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_notification(
    NEW.following_address,
    'new_follower',
    'New Follower',
    'Someone started following you!',
    jsonb_build_object('follower_address', NEW.follower_address)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_notify_new_follower
AFTER INSERT ON follows
FOR EACH ROW
EXECUTE FUNCTION notify_new_follower();

-- ============================================================================
-- COMMENTS (Documentation)
-- ============================================================================

COMMENT ON TABLE follows IS 'User follow relationships';
COMMENT ON TABLE activities IS 'User activity feed for all on-chain and off-chain actions';
COMMENT ON TABLE notifications IS 'User notifications for social interactions';
COMMENT ON COLUMN activities.metadata IS 'Flexible JSON storage for activity-specific data (handle, amount, badge_id, etc.)';
COMMENT ON COLUMN notifications.metadata IS 'Additional context for notifications (actor details, amounts, references)';

