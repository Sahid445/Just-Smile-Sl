'use client';

import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  Menu,
  MoveRight,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  WalletCards,
  X,
} from 'lucide-react';
import type { PublicEvent } from '@/lib/supabase-server';

interface HomeClientProps {
  events: PublicEvent[];
  catalogError: string | null;
}

const categoryHighlights = [
  { name: 'Music & concerts', slug: 'music-concerts', count: '18 events', tone: 'terracotta' },
  { name: 'Creative arts', slug: 'creative-arts', count: '12 events', tone: 'mustard' },
  { name: 'Business & networking', slug: 'business-networking', count: '9 events', tone: 'teal' },
  { name: 'Wellness', slug: 'wellness', count: '8 events', tone: 'blue' },
];

const steps = [
  {
    number: '01',
    title: 'Find your moment',
    text: 'Browse experiences that make your calendar worth looking forward to.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Save your spot',
    text: 'Register in a few taps and keep every detail in one beautiful place.',
    icon: Ticket,
  },
  {
    number: '03',
    title: 'Show up smiling',
    text: 'Your secure digital ticket gets you from “I’m interested” to “I was there.”',
    icon: Sparkles,
  },
];

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`));
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour = hours % 12 || 12;
  return `${hour}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function formatPrice(price: number, currency: string) {
  if (price === 0) return 'Free';
  return `${currency} ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(price)}`;
}

function remainingTickets(event: PublicEvent) {
  return Math.max(event.capacity - event.tickets_sold, 0);
}

export default function HomeClient({ events, catalogError }: HomeClientProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All events');
  const [sortBy, setSortBy] = useState('date');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<PublicEvent | null>(null);

  const categories = useMemo(() => {
    const names = events
      .map((event) => event.category?.name)
      .filter((name): name is string => Boolean(name));
    return ['All events', ...Array.from(new Set(names))];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const matches = events.filter((event) => {
      const matchesSearch = normalizedSearch.length === 0 || [
        event.title,
        event.venue,
        event.city,
        event.organizer_name,
        event.category?.name ?? '',
      ].some((value) => value.toLowerCase().includes(normalizedSearch));
      const matchesCategory = selectedCategory === 'All events' || event.category?.name === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'popular') return b.tickets_sold - a.tickets_sold;
      return a.event_date.localeCompare(b.event_date);
    });
  }, [events, search, selectedCategory, sortBy]);

  const featuredEvent = events.find((event) => event.featured) ?? events[0];
  const upcomingEvents = filteredEvents.slice(0, 3);

  function toggleFavorite(eventId: string) {
    setFavorites((current) =>
      current.includes(eventId) ? current.filter((id) => id !== eventId) : [...current, eventId]
    );
  }

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSent(true);
    setNewsletterEmail('');
  }

  function scrollTo(id: string) {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f8f7f3] text-[#10213b]">
      <div className="announcement-bar">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-5 text-center text-[11px] font-semibold uppercase tracking-[0.17em] sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-[#f5b942]" />
          Freetown’s home for memorable moments
          <ArrowUpRight size={14} className="text-[#f5b942]" />
        </div>
      </div>

      <header className="absolute inset-x-0 top-9 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <button className="group flex items-center gap-3 text-left" onClick={() => scrollTo('top')} aria-label="Back to top">
            <span className="brand-mark">
              <img src="/js_logo.jpg" alt="Just Smile logo" className="h-full w-full object-cover" />
            </span>
            <span className="hidden sm:block">
              <span className="block text-[15px] font-black tracking-[0.22em] text-white">JUST SMILE</span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.28em] text-white/60">Event experiences</span>
            </span>
          </button>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            <button onClick={() => scrollTo('discover')} className="nav-link">Discover</button>
            <button onClick={() => scrollTo('categories')} className="nav-link">Categories</button>
            <button onClick={() => scrollTo('how-it-works')} className="nav-link">How it works</button>
            <button onClick={() => scrollTo('organizers')} className="nav-link">For organizers</button>
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <button onClick={() => scrollTo('newsletter')} className="text-button text-white/85">Get updates</button>
            <button onClick={() => scrollTo('organizers')} className="header-cta">Create an event <ArrowUpRight size={15} /></button>
          </div>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white lg:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="mx-5 rounded-3xl border border-white/15 bg-[#10213b]/95 p-5 shadow-2xl backdrop-blur-xl lg:hidden">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {['Discover', 'Categories', 'How it works', 'For organizers'].map((item) => (
                <button key={item} onClick={() => scrollTo(item === 'For organizers' ? 'organizers' : item.toLowerCase().replaceAll(' ', '-'))} className="rounded-2xl px-4 py-3 text-left text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white">
                  {item}
                </button>
              ))}
            </nav>
            <button onClick={() => scrollTo('organizers')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#f5b942] px-5 py-3 text-sm font-bold text-[#10213b]">Create an event <ArrowUpRight size={16} /></button>
          </div>
        )}
      </header>

      <section id="top" className="hero-section relative isolate flex min-h-[710px] items-end pb-14 pt-40 sm:min-h-[780px] sm:pb-20 lg:min-h-[820px] lg:pb-24">
        <div className="hero-image absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,22,42,0.66)_0%,rgba(8,22,42,0.15)_38%,rgba(8,22,42,0.88)_100%)]" />
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-8">
          <div className="max-w-3xl">
            <div className="eyebrow eyebrow-light"><Sparkles size={14} /> Discover. Register. Participate. Smile.</div>
            <h1 className="hero-title mt-6 text-white">Discover events.<br /><span>Create memories.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">Your next unforgettable experience starts here. Find the people, places, and moments that make life feel a little more alive.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => scrollTo('discover')} className="primary-button">Explore events <MoveRight size={18} /></button>
              <button onClick={() => scrollTo('how-it-works')} className="secondary-button">See how it works <ChevronRight size={17} /></button>
            </div>
          </div>
          <div className="hidden justify-end lg:flex">
            <div className="hero-note">
              <div className="flex items-center justify-between">
                <span className="eyebrow eyebrow-light">A little joy, scheduled</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#f5b942]"><CalendarDays size={17} /></span>
              </div>
              <p className="mt-8 text-2xl font-semibold leading-tight text-white">There’s always<br /><span className="text-[#f5b942]">something good</span><br />ahead.</p>
              <div className="mt-10 flex items-center gap-3 border-t border-white/15 pt-4">
                <div className="avatar-stack"><span>AM</span><span>JO</span><span>NK</span></div>
                <p className="text-xs leading-5 text-white/65">Join 2,400+ people<br />making more time for joy.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 lg:px-8">
        <div className="search-panel">
          <div className="flex items-center gap-3 border-b border-[#10213b]/10 pb-4 md:border-b-0 md:border-r md:pb-0 md:pr-7">
            <Search size={19} className="shrink-0 text-[#1479a6]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events, places or vibes" className="w-full bg-transparent text-sm font-medium text-[#10213b] outline-none placeholder:text-[#10213b]/45" />
          </div>
          <div className="flex min-w-0 items-center gap-3 border-b border-[#10213b]/10 py-4 md:border-b-0 md:border-r md:px-7 md:py-0">
            <MapPin size={19} className="shrink-0 text-[#e14d2a]" />
            <span className="truncate text-sm font-medium text-[#10213b]/70">Freetown, Sierra Leone</span>
            <ChevronDown size={16} className="ml-auto shrink-0 text-[#10213b]/40" />
          </div>
          <button onClick={() => scrollTo('discover')} className="search-button">Find your event <ArrowUpRight size={17} /></button>
        </div>
      </section>

      <section id="discover" className="section-shell pt-28 sm:pt-36">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> Curated for you</div>
            <h2 className="section-title mt-4">Good things<br /><em>are happening.</em></h2>
          </div>
          <button onClick={() => setSelectedCategory('All events')} className="inline-flex items-center gap-2 self-start text-sm font-bold text-[#0b6e4f] transition hover:gap-3 md:self-end">View all events <MoveRight size={17} /></button>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-y border-[#10213b]/10 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => <button key={category} onClick={() => setSelectedCategory(category)} className={`filter-chip ${selectedCategory === category ? 'filter-chip-active' : ''}`}>{category}</button>)}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-xs font-bold text-[#10213b]/55">Sort by <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-full border border-[#10213b]/10 bg-white px-3 py-2 text-xs font-bold text-[#10213b] outline-none"><option value="date">Soonest</option><option value="popular">Most popular</option><option value="price">Lowest price</option></select></label>
        </div>
        {catalogError && <div className="mt-8 rounded-2xl border border-[#e14d2a]/20 bg-[#fff5f1] px-5 py-4 text-sm text-[#9a3d24]">{catalogError}</div>}
        {!catalogError && filteredEvents.length === 0 && <div className="mt-8 rounded-3xl border border-[#10213b]/10 bg-white px-6 py-12 text-center"><p className="font-semibold">No events match that search yet.</p><button onClick={() => { setSearch(''); setSelectedCategory('All events'); }} className="mt-3 text-sm font-bold text-[#0b6e4f]">Clear your filters</button></div>}

        <div className="mt-9 grid gap-6 lg:grid-cols-12">
          {featuredEvent && (
            <article className="featured-event-card group lg:col-span-7">
              <img src={featuredEvent.cover_image_url} alt={featuredEvent.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08172c] via-[#08172c]/20 to-transparent" />
              <div className="relative flex h-full min-h-[430px] flex-col justify-between p-6 sm:min-h-[490px] sm:p-8">
                <div className="flex items-start justify-between">
                  <span className="pill pill-gold">Featured event</span>
                  <button onClick={() => toggleFavorite(featuredEvent.id)} className={`icon-button ${favorites.includes(featuredEvent.id) ? 'text-[#e14d2a]' : 'text-white'}`} aria-label={favorites.includes(featuredEvent.id) ? 'Remove from favorites' : 'Save event'}><Heart size={18} fill={favorites.includes(featuredEvent.id) ? 'currentColor' : 'none'} /></button>
                </div>
                <div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#f5b942]">{featuredEvent.category?.name ?? 'Experience'}</p>
                  <h3 className="max-w-lg text-3xl font-bold leading-tight text-white sm:text-4xl">{featuredEvent.title}</h3>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/75"><span className="flex items-center gap-2"><CalendarDays size={14} className="text-[#f5b942]" /> {formatDate(featuredEvent.event_date)}</span><span className="flex items-center gap-2"><MapPin size={14} className="text-[#f5b942]" /> {featuredEvent.venue}</span></div>
                  <button onClick={() => setSelectedEvent(featuredEvent)} className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:gap-3">View event details <ArrowUpRight size={17} /></button>
                </div>
              </div>
            </article>
          )}
          <div className="grid gap-6 lg:col-span-5">
            {upcomingEvents.filter((event) => event.id !== featuredEvent?.id).slice(0, 2).map((event) => <EventCard key={event.id} event={event} isFavorite={favorites.includes(event.id)} onFavorite={() => toggleFavorite(event.id)} onOpen={() => setSelectedEvent(event)} compact />)}
          </div>
        </div>
      </section>

      <section id="categories" className="section-shell pt-28 sm:pt-36">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><div className="eyebrow"><span className="eyebrow-dot" /> Find your kind of fun</div><h2 className="section-title mt-4">Go where your<br /><em>curiosity leads.</em></h2></div>
          <p className="max-w-xs text-sm leading-6 text-[#10213b]/60">From rooftop rhythms to big ideas, there’s a place for every version of you.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryHighlights.map((category) => <button key={category.slug} onClick={() => { setSelectedCategory(categories.find((name) => name.toLowerCase().includes(category.name.split(' ')[0].toLowerCase())) ?? 'All events'); scrollTo('discover'); }} className={`category-tile category-${category.tone}`}><span className="category-arrow"><ArrowUpRight size={17} /></span><span className="relative z-10 mt-auto"><span className="block text-lg font-bold">{category.name}</span><span className="mt-1 block text-xs font-medium opacity-65">{category.count}</span></span></button>)}
        </div>
      </section>

      <section id="how-it-works" className="section-shell pt-28 sm:pt-36">
        <div className="dark-panel relative overflow-hidden">
          <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full border-[40px] border-[#f5b942]/20" /><div className="absolute -bottom-36 left-1/3 h-80 w-80 rounded-full border-[50px] border-[#1479a6]/20" />
          <div className="relative grid gap-12 p-7 sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:p-16">
            <div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot bg-[#f5b942]" /> The simple way to go out</div><h2 className="mt-5 max-w-md text-3xl font-bold leading-tight text-white sm:text-4xl">Make space for the moments you’ll remember.</h2><p className="mt-5 max-w-sm text-sm leading-6 text-white/60">JUST SMILE takes the friction out of finding what’s next, so you can focus on being there.</p><button onClick={() => scrollTo('discover')} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f5b942] px-5 py-3 text-sm font-bold text-[#10213b] transition hover:-translate-y-0.5">Start exploring <ArrowUpRight size={16} /></button></div>
            <div className="grid gap-8 sm:grid-cols-3">{steps.map(({ number, title, text, icon: Icon }) => <div key={number} className="step-card"><span className="text-xs font-bold tracking-[0.16em] text-[#f5b942]">{number}</span><Icon size={24} className="mt-10 text-white" /><h3 className="mt-5 text-base font-bold text-white">{title}</h3><p className="mt-3 text-sm leading-6 text-white/55">{text}</p></div>)}</div>
          </div>
        </div>
      </section>

      <section id="organizers" className="section-shell pt-28 sm:pt-36">
        <div className="organizer-panel grid gap-10 overflow-hidden p-7 sm:p-12 lg:grid-cols-[1fr_0.85fr] lg:p-16">
          <div className="relative z-10"><div className="eyebrow"><span className="eyebrow-dot" /> For the people who make it happen</div><h2 className="mt-5 max-w-xl text-3xl font-bold leading-tight text-[#10213b] sm:text-5xl">Your event deserves a <em className="font-serif font-normal">full house.</em></h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#10213b]/65 sm:text-base">From first announcement to final check-in, give your guests an experience that feels as considered as the event itself.</p><div className="mt-8 grid gap-4 sm:grid-cols-2"><div className="flex gap-3"><span className="feature-icon bg-[#dff1eb] text-[#0b6e4f]"><Users size={17} /></span><div><p className="text-sm font-bold">Know your crowd</p><p className="mt-1 text-xs leading-5 text-[#10213b]/55">Simple attendee insights.</p></div></div><div className="flex gap-3"><span className="feature-icon bg-[#fff1cc] text-[#a36b08]"><WalletCards size={17} /></span><div><p className="text-sm font-bold">Track every sale</p><p className="mt-1 text-xs leading-5 text-[#10213b]/55">Clear, calm reporting.</p></div></div></div><button onClick={() => scrollTo('newsletter')} className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#10213b] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5">Talk to our team <ArrowUpRight size={17} /></button></div>
          <div className="organizer-illustration"><div className="illustration-card illustration-card-one"><ShieldCheck size={21} /><span>Secure ticketing</span></div><div className="illustration-card illustration-card-two"><Ticket size={21} /><span>Easy check-in</span></div><div className="illustration-card illustration-card-three"><span className="text-3xl font-black text-[#e14d2a]">2.4k</span><span>happy guests</span></div><div className="illustration-circle"><img src="/js_logo.jpg" alt="Just Smile creative hub" /></div></div>
        </div>
      </section>

      <section id="newsletter" className="section-shell pb-20 pt-28 sm:pb-28 sm:pt-36">
        <div className="newsletter-panel grid gap-8 p-7 sm:p-12 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:p-16"><div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot bg-[#f5b942]" /> Stay in the loop</div><h2 className="mt-5 max-w-lg text-3xl font-bold leading-tight text-white sm:text-4xl">Good plans start with a <em className="font-serif font-normal text-[#f5b942]">little inspiration.</em></h2><p className="mt-4 max-w-md text-sm leading-6 text-white/60">A small, thoughtful roundup of the best things happening around Freetown.</p></div><div>{newsletterSent ? <div className="flex items-center gap-3 rounded-2xl border border-[#f5b942]/30 bg-[#f5b942]/10 p-5 text-sm font-semibold text-white"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5b942] text-[#10213b]"><Check size={17} /></span>You’re on the list. We’ll keep it worth opening.</div> : <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" required value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} placeholder="Your email address" className="min-h-13 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-sm text-white outline-none placeholder:text-white/45 focus:border-[#f5b942]" /><button type="submit" className="min-h-13 rounded-full bg-[#f5b942] px-6 text-sm font-bold text-[#10213b] transition hover:bg-[#ffd37a]">Keep me posted</button></form>}</div></div>
      </section>

      {selectedEvent && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#08172c]/65 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={`${selectedEvent.title} details`}><div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white shadow-2xl"><button onClick={() => setSelectedEvent(null)} className="icon-button absolute right-4 top-4 z-10 bg-[#10213b]/80 text-white" aria-label="Close event details"><X size={17} /></button><img src={selectedEvent.cover_image_url} alt={selectedEvent.title} className="h-52 w-full object-cover sm:h-64" /><div className="p-6 sm:p-8"><span className="pill bg-[#dff1eb] text-[#0b6e4f]">{selectedEvent.category?.name ?? 'Event'}</span><h2 className="mt-4 text-3xl font-bold leading-tight text-[#10213b]">{selectedEvent.title}</h2><p className="mt-4 text-sm leading-6 text-[#10213b]/65">{selectedEvent.description}</p><div className="mt-6 grid gap-3 rounded-2xl bg-[#f8f7f3] p-4 text-sm text-[#10213b]/70"><span className="flex items-center gap-3"><CalendarDays size={16} className="text-[#0b6e4f]" /> {formatDate(selectedEvent.event_date)} at {formatTime(selectedEvent.start_time)}</span><span className="flex items-center gap-3"><MapPin size={16} className="text-[#e14d2a]" /> {selectedEvent.venue}, {selectedEvent.city}</span><span className="flex items-center gap-3"><Ticket size={16} className="text-[#1479a6]" /> From {formatPrice(selectedEvent.price, selectedEvent.currency)} · {remainingTickets(selectedEvent)} spots left</span></div><button onClick={() => { setSelectedEvent(null); scrollTo('newsletter'); }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#10213b] px-5 py-3.5 text-sm font-bold text-white">Get event updates <ArrowUpRight size={16} /></button></div></div></div>}

      <footer className="border-t border-[#10213b]/10 bg-[#f8f7f3]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-8"><div className="flex items-center gap-3"><span className="brand-mark brand-mark-footer"><img src="/js_logo.jpg" alt="Just Smile logo" className="h-full w-full object-cover" /></span><div><span className="block text-sm font-black tracking-[0.2em] text-[#10213b]">JUST SMILE</span><span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#10213b]/45">Discover. Participate. Smile.</span></div></div><div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-[#10213b]/55"><button onClick={() => scrollTo('discover')} className="transition hover:text-[#0b6e4f]">Discover</button><button onClick={() => scrollTo('how-it-works')} className="transition hover:text-[#0b6e4f]">How it works</button><button onClick={() => scrollTo('organizers')} className="transition hover:text-[#0b6e4f]">For organizers</button><span>© 2026 Just Smile</span></div></div>
      </footer>
    </main>
  );
}

function EventCard({ event, isFavorite, onFavorite, onOpen, compact = false }: { event: PublicEvent; isFavorite: boolean; onFavorite: () => void; onOpen: () => void; compact?: boolean }) {
  const availability = remainingTickets(event);
  return <article className={`event-card group ${compact ? 'event-card-compact' : ''}`}><div className="relative overflow-hidden"><img src={event.cover_image_url} alt={event.title} className="event-card-image transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#10213b]/65 to-transparent opacity-70" /><span className="pill pill-dark absolute left-4 top-4">{event.category?.name ?? 'Event'}</span><button onClick={onFavorite} className={`icon-button absolute right-4 top-4 ${isFavorite ? 'text-[#e14d2a]' : 'text-white'}`} aria-label={isFavorite ? 'Remove from favorites' : 'Save event'}><Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} /></button></div><div className="p-5"><div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0b6e4f]"><span>{formatDate(event.event_date)}</span><span className="text-[#10213b]/45">{formatPrice(event.price, event.currency)}</span></div><button onClick={onOpen} className="mt-3 text-left text-lg font-bold leading-snug text-[#10213b] transition hover:text-[#0b6e4f]">{event.title}</button><div className="mt-3 flex items-center gap-2 text-xs text-[#10213b]/55"><MapPin size={14} className="text-[#e14d2a]" /> {event.venue}, {event.city}</div><div className="mt-4 flex items-center justify-between border-t border-[#10213b]/10 pt-4 text-xs text-[#10213b]/55"><span className="flex items-center gap-2"><Clock3 size={14} /> {formatTime(event.start_time)}</span><span className={availability < 30 ? 'font-bold text-[#e14d2a]' : ''}>{availability} spots left</span></div></div></article>;
}
