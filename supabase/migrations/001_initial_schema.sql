-- ============================================================
-- 今天吃什麼 - Initial Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Groups (私密邀請制群組)
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  invite_code TEXT UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 8),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Group Members
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Restaurants (餐廳清單)
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cuisine_type TEXT,
  price_range INT CHECK (price_range BETWEEN 1 AND 4), -- 1=$ 2=$$ 3=$$$ 4=$$$$
  address TEXT,
  phone TEXT,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  added_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Votes (投票活動)
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  public_token TEXT UNIQUE NOT NULL DEFAULT substr(md5(random()::text || clock_timestamp()::text), 1, 16),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  closes_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vote Options (投票選項 - 餐廳)
CREATE TABLE vote_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vote_id UUID NOT NULL REFERENCES votes(id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
  custom_name TEXT, -- if restaurant deleted
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vote Responses
CREATE TABLE vote_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vote_id UUID NOT NULL REFERENCES votes(id) ON DELETE CASCADE,
  option_id UUID NOT NULL REFERENCES vote_options(id) ON DELETE CASCADE,
  voter_name TEXT NOT NULL DEFAULT 'Anonymous',
  voter_token TEXT NOT NULL DEFAULT substr(md5(random()::text), 1, 12), -- anonymous tracking
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(vote_id, voter_token) -- one vote per anonymous user per poll
);

-- User Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_group_members_group ON group_members(group_id);
CREATE INDEX idx_group_members_user ON group_members(user_id);
CREATE INDEX idx_restaurants_group ON restaurants(group_id);
CREATE INDEX idx_restaurants_active ON restaurants(group_id, is_active);
CREATE INDEX idx_votes_group ON votes(group_id);
CREATE INDEX idx_votes_token ON votes(public_token);
CREATE INDEX idx_vote_options_vote ON vote_options(vote_id);
CREATE INDEX idx_vote_responses_vote ON vote_responses(vote_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER groups_updated_at BEFORE UPDATE ON groups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER restaurants_updated_at BEFORE UPDATE ON restaurants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-add owner as group member
CREATE OR REPLACE FUNCTION handle_new_group()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO group_members (group_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_group_created
  AFTER INSERT ON groups
  FOR EACH ROW EXECUTE FUNCTION handle_new_group();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vote_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE vote_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Helper function: is user a member of group?
CREATE OR REPLACE FUNCTION is_group_member(gid UUID, uid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members WHERE group_id = gid AND user_id = uid
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: is user group owner?
CREATE OR REPLACE FUNCTION is_group_owner(gid UUID, uid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM group_members WHERE group_id = gid AND user_id = uid AND role = 'owner'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- PROFILES
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (id = auth.uid());

-- GROUPS - members can view, authenticated users can create
CREATE POLICY "Members can view their groups" ON groups FOR SELECT
  USING (is_group_member(id));
CREATE POLICY "Authenticated users can create groups" ON groups FOR INSERT
  WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update group" ON groups FOR UPDATE
  USING (is_group_owner(id));
CREATE POLICY "Owners can delete group" ON groups FOR DELETE
  USING (is_group_owner(id));

-- GROUP MEMBERS - members can view, anyone authenticated can join via invite
CREATE POLICY "Members can view group members" ON group_members FOR SELECT
  USING (is_group_member(group_id));
CREATE POLICY "Users can join groups" ON group_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners can remove members" ON group_members FOR DELETE
  USING (is_group_owner(group_id) OR user_id = auth.uid());

-- RESTAURANTS - only group members
CREATE POLICY "Members can view restaurants" ON restaurants FOR SELECT
  USING (is_group_member(group_id));
CREATE POLICY "Members can add restaurants" ON restaurants FOR INSERT
  WITH CHECK (is_group_member(group_id) AND auth.uid() = added_by);
CREATE POLICY "Members can update restaurants" ON restaurants FOR UPDATE
  USING (is_group_member(group_id));
CREATE POLICY "Members can delete restaurants" ON restaurants FOR DELETE
  USING (is_group_member(group_id));

-- VOTES - members can view/create; public token allows anonymous read
CREATE POLICY "Members can view votes" ON votes FOR SELECT
  USING (is_group_member(group_id));
CREATE POLICY "Members can create votes" ON votes FOR INSERT
  WITH CHECK (is_group_member(group_id) AND auth.uid() = created_by);
CREATE POLICY "Creators can update votes" ON votes FOR UPDATE
  USING (auth.uid() = created_by);

-- VOTE OPTIONS - members can view; public access for voting page
CREATE POLICY "Members can view vote options" ON vote_options FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM votes v WHERE v.id = vote_id AND is_group_member(v.group_id))
  );
CREATE POLICY "Anyone can view vote options (public)" ON vote_options FOR SELECT
  USING (true); -- public token validated at app level
CREATE POLICY "Members can create vote options" ON vote_options FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM votes v WHERE v.id = vote_id AND is_group_member(v.group_id))
  );

-- VOTE RESPONSES - public voting allowed
CREATE POLICY "Anyone can view responses" ON vote_responses FOR SELECT USING (true);
CREATE POLICY "Anyone can vote" ON vote_responses FOR INSERT WITH CHECK (true);
