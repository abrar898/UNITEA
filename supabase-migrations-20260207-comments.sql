-- Migration: Add comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rumor_id UUID NOT NULL REFERENCES rumors(id) ON DELETE CASCADE,
  author_token_id TEXT NOT NULL REFERENCES users(token_id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_rumor ON comments(rumor_id);
CREATE INDEX IF NOT EXISTS idx_comments_author ON comments(author_token_id);

-- Enable RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'comments' AND policyname = 'Comments are viewable by everyone'
    ) THEN
        CREATE POLICY "Comments are viewable by everyone" ON comments FOR SELECT USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'comments' AND policyname = 'Service role has full access to comments'
    ) THEN
        CREATE POLICY "Service role has full access to comments" ON comments FOR ALL USING (auth.role() = 'service_role');
    END IF;
END $$;
