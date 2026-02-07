-- Migration: Add username, email, and password_hash to users table
-- Run this in the Supabase SQL Editor after the initial schema

-- Add new columns to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Create indexes for username and email lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Add comments
COMMENT ON COLUMN users.username IS 'User-chosen username for login';
COMMENT ON COLUMN users.email IS 'University email address (for registration verification)';
COMMENT ON COLUMN users.password_hash IS 'Hashed password for authentication';

