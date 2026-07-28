-- Historia Database Schema
-- Run this in Supabase Dashboard → SQL Editor

-- Stories
CREATE TABLE stories (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text UNIQUE NOT NULL,
  title            text NOT NULL,
  tagline          text,
  summary          text,
  era_label        text,
  price_cents      integer DEFAULT 0,
  is_published     boolean DEFAULT false,
  cover_image_url  text,
  cover_video_url  text,
  chapter_count    integer DEFAULT 0,
  read_time_minutes integer,
  created_at       timestamptz DEFAULT now()
);

-- Chapters
CREATE TABLE chapters (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id       uuid REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number integer NOT NULL,
  title          text NOT NULL,
  is_free        boolean DEFAULT false,
  created_at     timestamptz DEFAULT now(),
  UNIQUE(story_id, chapter_number)
);

-- Sections (each numbered scene: 1.1, 1.2, choice1, etc.)
CREATE TABLE sections (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id  uuid REFERENCES chapters(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  sort_order  integer NOT NULL,
  type        text NOT NULL,   -- "narration" | "dialogue" | "choice"
  speaker     text,
  text        text,
  image_url   text,
  created_at  timestamptz DEFAULT now(),
  UNIQUE(chapter_id, sort_order)
);

-- Choices (one per choice-type section)
CREATE TABLE choices (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid REFERENCES sections(id) ON DELETE CASCADE,
  prompt     text NOT NULL
);

-- Options (4 per choice)
CREATE TABLE options (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  choice_id  uuid REFERENCES choices(id) ON DELETE CASCADE,
  sort_order integer NOT NULL,
  label      text NOT NULL,
  sub_label  text,
  is_correct boolean DEFAULT false
);

-- Consequence frames (5 per wrong option)
CREATE TABLE consequence_frames (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  option_id     uuid REFERENCES options(id) ON DELETE CASCADE,
  frame_number  integer NOT NULL,
  text          text NOT NULL,
  image_url     text,
  UNIQUE(option_id, frame_number)
);

-- Characters per story
CREATE TABLE characters (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id       uuid REFERENCES stories(id) ON DELETE CASCADE,
  name           text NOT NULL,
  slug           text NOT NULL,
  portrait_url   text,
  dialogue_side  text DEFAULT 'left'  -- "left" | "right"
);

-- Purchases (v2 — table exists now, populated later)
CREATE TABLE purchases (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  uuid,
  story_id                 uuid REFERENCES stories(id),
  stripe_payment_intent_id text,
  amount_cents             integer,
  created_at               timestamptz DEFAULT now()
);