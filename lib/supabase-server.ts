import { createClient } from '@supabase/supabase-js';

export interface PublicEvent {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string;
  event_date: string;
  start_time: string;
  end_time: string | null;
  venue: string;
  city: string;
  organizer_name: string;
  organizer_initials: string;
  price: number;
  currency: string;
  capacity: number;
  tickets_sold: number;
  featured: boolean;
  category: {
    name: string;
    slug: string;
    color: string;
  } | null;
}

export async function getPublicEvents(): Promise<{
  events: PublicEvent[];
  error: string | null;
}> {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return {
      events: [],
      error: 'The event catalog is not connected yet.',
    };
  }

  const supabase = createClient(url, anonKey);
  const { data, error } = await supabase
    .from('events')
    .select(
      'id, title, slug, description, cover_image_url, event_date, start_time, end_time, venue, city, organizer_name, organizer_initials, price, currency, capacity, tickets_sold, featured, category:event_categories(name, slug, color)'
    )
    .eq('published', true)
    .order('event_date', { ascending: true });

  if (error) {
    return {
      events: [],
      error: 'We could not load the event catalog right now.',
    };
  }

  const events = (data ?? []).map((event) => ({
    ...event,
    category: Array.isArray(event.category) ? event.category[0] ?? null : event.category,
  }));

  return {
    events: events as PublicEvent[],
    error: null,
  };
}
