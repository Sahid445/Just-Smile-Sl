/*
# Create JUST SMILE public event catalog

1. New Tables
- `event_categories` — public event categories with a name, slug, short description, and display color.
- `events` — published event listings with title, slug, category, cover image, date/time, venue, city, organizer, description, price, capacity, and featured status.

2. Relationships and integrity
- Each event references one category.
- Event slugs are unique for stable public links.
- Prices and capacities must be non-negative.
- Only published events are exposed to the public catalog query.

3. Security
- Row Level Security is enabled on both tables.
- Anonymous and authenticated visitors can read categories and published event listings.
- No public write access is granted; event creation will be added behind organizer authentication in a later foundation step.
- Grants are limited to SELECT for the public-facing catalog.

4. Important notes
- This migration seeds the initial Sierra Leone event catalog so the public experience has real database-backed content immediately.
- Images are referenced by URL and no private attendee or payment information is stored here.
*/

CREATE TABLE IF NOT EXISTS public.event_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '#0B6E4F',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.event_categories(id) ON DELETE RESTRICT,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  cover_image_url text NOT NULL,
  event_date date NOT NULL,
  start_time time NOT NULL,
  end_time time,
  venue text NOT NULL,
  city text NOT NULL DEFAULT 'Freetown',
  organizer_name text NOT NULL,
  organizer_initials text NOT NULL DEFAULT 'JS',
  price numeric(12,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  currency text NOT NULL DEFAULT 'SLE',
  capacity integer NOT NULL DEFAULT 100 CHECK (capacity >= 0),
  tickets_sold integer NOT NULL DEFAULT 0 CHECK (tickets_sold >= 0 AND tickets_sold <= capacity),
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS events_event_date_idx ON public.events (event_date);
CREATE INDEX IF NOT EXISTS events_category_id_idx ON public.events (category_id);
CREATE INDEX IF NOT EXISTS events_published_featured_idx ON public.events (published, featured);

ALTER TABLE public.event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.event_categories TO anon, authenticated;
GRANT SELECT ON public.events TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read event categories" ON public.event_categories;
CREATE POLICY "Public can read event categories"
ON public.event_categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can read published events" ON public.events;
CREATE POLICY "Public can read published events"
ON public.events FOR SELECT
TO anon, authenticated
USING (published = true);

INSERT INTO public.event_categories (name, slug, description, color)
VALUES
  ('Music & Concerts', 'music-concerts', 'Live sound, unforgettable nights, and new favorites.', '#E14D2A'),
  ('Technology', 'technology', 'Ideas, builders, and conversations shaping what is next.', '#1479A6'),
  ('Business & Networking', 'business-networking', 'Meet the people moving Sierra Leone forward.', '#0B6E4F'),
  ('Wellness', 'wellness', 'Space to reset, reconnect, and feel your best.', '#C98B2E'),
  ('Creative Arts', 'creative-arts', 'Hands-on moments made for curious minds.', '#9A3D62')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  color = EXCLUDED.color;

INSERT INTO public.events (
  category_id, title, slug, description, cover_image_url, event_date, start_time, end_time, venue, city,
  organizer_name, organizer_initials, price, currency, capacity, tickets_sold, featured, published
)
VALUES
  ((SELECT id FROM public.event_categories WHERE slug = 'music-concerts'), 'Freetown After Dark', 'freetown-after-dark', 'A golden-hour celebration of sound, movement, and the artists making Freetown glow.', 'https://images.pexels.com/photos/34015049/pexels-photo-34015049.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-03-28', '18:30', '23:00', 'Bintumani Conference Centre', 'Freetown', 'Sierra Live', 'SL', 350, 'SLE', 800, 642, true, true),
  ((SELECT id FROM public.event_categories WHERE slug = 'creative-arts'), 'Make Something Beautiful', 'make-something-beautiful', 'An open studio afternoon for makers, painters, and anyone ready to try something new.', 'https://images.pexels.com/photos/39205310/pexels-photo-39205310.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-04-04', '14:00', '18:00', 'The Hub, Wilkinson Road', 'Freetown', 'Create SL', 'CS', 120, 'SLE', 120, 58, true, true),
  ((SELECT id FROM public.event_categories WHERE slug = 'business-networking'), 'The Builders Table', 'the-builders-table', 'A thoughtful evening for founders, operators, and the people building the next chapter.', 'https://images.pexels.com/photos/8761648/pexels-photo-8761648.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-04-10', '17:30', '20:30', 'Radisson Blu Conference Room', 'Freetown', 'Krio Founders', 'KF', 0, 'SLE', 180, 96, false, true),
  ((SELECT id FROM public.event_categories WHERE slug = 'wellness'), 'Sunday Reset', 'sunday-reset', 'A slower Sunday with movement, breathwork, and a room full of good energy.', 'https://images.pexels.com/photos/35960251/pexels-photo-35960251.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-04-19', '08:00', '11:00', 'Bai Bureh Beach House', 'Freetown', 'Good Day Club', 'GD', 180, 'SLE', 80, 34, false, true),
  ((SELECT id FROM public.event_categories WHERE slug = 'technology'), 'Tech for Good SL', 'tech-for-good-sl', 'A practical day of conversations, demos, and connections for a more inclusive digital future.', 'https://images.pexels.com/photos/8349432/pexels-photo-8349432.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-05-02', '09:00', '17:00', 'LAC Conference Hall', 'Freetown', 'Tech Salone', 'TS', 250, 'SLE', 350, 211, false, true),
  ((SELECT id FROM public.event_categories WHERE slug = 'music-concerts'), 'Sunset Sounds', 'sunset-sounds', 'A rooftop sound series for long evenings, cold drinks, and the best local selectors.', 'https://images.pexels.com/photos/15509661/pexels-photo-15509661.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-05-16', '16:00', '22:00', 'Hill Station Rooftop', 'Freetown', 'The Sunday Social', 'SS', 200, 'SLE', 220, 147, false, true)
ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  event_date = EXCLUDED.event_date,
  start_time = EXCLUDED.start_time,
  end_time = EXCLUDED.end_time,
  venue = EXCLUDED.venue,
  city = EXCLUDED.city,
  organizer_name = EXCLUDED.organizer_name,
  organizer_initials = EXCLUDED.organizer_initials,
  price = EXCLUDED.price,
  currency = EXCLUDED.currency,
  capacity = EXCLUDED.capacity,
  tickets_sold = EXCLUDED.tickets_sold,
  featured = EXCLUDED.featured,
  published = EXCLUDED.published;
