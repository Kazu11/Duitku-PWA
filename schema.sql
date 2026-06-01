CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table to store user settings and link with WhatsApp
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    whatsapp_number TEXT UNIQUE,
    user_name TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
    id TEXT PRIMARY KEY, -- Use the same ID format as in PWA (tx + timestamp)
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'income' or 'expense'
    amount NUMERIC NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    date DATE NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow individual profile access" ON profiles FOR ALL USING (true);
CREATE POLICY "Allow transaction access by profile" ON transactions FOR ALL USING (
    profile_id IN (SELECT id FROM profiles)
);
