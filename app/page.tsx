import { getPublicEvents } from '@/lib/supabase-server';
import HomeClient from './home-client';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { events, error } = await getPublicEvents();

  return <HomeClient events={events} catalogError={error} />;
}
