import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ArrowDown, ArrowRight, ArrowUp, Check, Clock3, Instagram, Mail, MapPin, Menu as MenuIcon, Phone, Search, X } from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

const images = {
  hero: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=1800',
  pour: 'https://images.pexels.com/photos/585753/pexels-photo-585753.jpeg?auto=compress&cs=tinysrgb&w=1200',
  room: 'https://images.pexels.com/photos/2074130/pexels-photo-2074130.jpeg?auto=compress&cs=tinysrgb&w=1400',
  latte: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=1100',
  beans: 'https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=1200',
  barista: 'https://images.pexels.com/photos/434213/pexels-photo-434213.jpeg?auto=compress&cs=tinysrgb&w=900',
  pastry: 'https://images.pexels.com/photos/1070850/pexels-photo-1070850.jpeg?auto=compress&cs=tinysrgb&w=900',
  cup: 'https://images.pexels.com/photos/2638019/pexels-photo-2638019.jpeg?auto=compress&cs=tinysrgb&w=1000',
  counter: 'https://images.pexels.com/photos/373639/pexels-photo-373639.jpeg?auto=compress&cs=tinysrgb&w=1000',
  coffeePour: 'https://images.pexels.com/photos/2638019/pexels-photo-2638019.jpeg?auto=compress&cs=tinysrgb&w=1200',
  people: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=1200',
  table: 'https://images.pexels.com/photos/2615323/pexels-photo-2615323.jpeg?auto=compress&cs=tinysrgb&w=1000',
};

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'Our story' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Visit' },
];

type ImageProps = { src: string; alt: string; className?: string; loading?: 'lazy' | 'eager' };
function SafeImage({ src, alt, className = 'img-cover', loading = 'lazy' }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`${className} img-fallback`} role="img" aria-label={alt} />;
  return <img className={className} src={src} alt={alt} loading={loading} onError={() => setFailed(true)} />;
}

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function Meta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = `${title} — Velora Coffee`;
    const desc = document.querySelector('meta[name="description"]') ?? document.createElement('meta');
    desc.setAttribute('name', 'description');
    desc.setAttribute('content', description);
    document.head.appendChild(desc);
    const og = document.querySelector('meta[property="og:title"]') ?? document.createElement('meta');
    og.setAttribute('property', 'og:title');
    og.setAttribute('content', `${title} — Velora Coffee`);
    document.head.appendChild(og);
  }, [title, description]);
  return null;
}

function Header({ dark = false }: { dark?: boolean }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return (
    <>
      <header className={`site-header ${dark ? '' : 'light'} ${scrolled ? 'scrolled' : ''}`}>
        <div className="container-wide header-inner">
          <Link href="/" className="wordmark" data-testid="link-logo" onClick={() => setOpen(false)}>
            <span className="wordmark-mark">V</span><span>Velora Coffee</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => <Link key={item.href} href={item.href} className={location === item.href ? 'active' : ''} data-testid={`link-nav-${item.label.toLowerCase().replace(' ', '-')}`}>{item.label}</Link>)}
          </nav>
          <Link href="/reservations" className="button-outline header-book" data-testid="link-header-reserve">Reserve a table <ArrowRight size={14} /></Link>
          <button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)} data-testid="button-mobile-menu">{open ? <X size={25} /> : <MenuIcon size={25} />}</button>
        </div>
      </header>
      <div className={`mobile-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        {navItems.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} data-testid={`link-mobile-${item.label.toLowerCase().replace(' ', '-')}`}>{item.label}</Link>)}
        <Link href="/reservations" className="button-primary" onClick={() => setOpen(false)} data-testid="link-mobile-reserve">Reserve a table <ArrowRight size={15} /></Link>
      </div>
    </>
  );
}

function Footer() {
  return <footer className="footer">
    <div className="container-wide footer-grid">
      <div><Link href="/" className="wordmark"><span className="wordmark-mark">V</span><span>Velora Coffee</span></Link><p style={{ maxWidth: 260, marginTop: 22 }}>A little coffee house for the long way around. Find us on Willow Street, Bengaluru.</p></div>
      <div><h3>Explore</h3><Link href="/menu">The menu</Link><Link href="/about">Our story</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Find us</Link></div>
      <div><h3>Come by</h3><p>42 Willow Street<br />Bengaluru 560001</p><p style={{ marginTop: 12 }}>Mon–Fri · 7:00–22:00<br />Sat–Sun · 8:00–23:00</p></div>
      <div><h3>Stay in touch</h3><a href="mailto:hello@veloracoffee.demo"><Mail size={14} style={{ verticalAlign: 'middle', marginRight: 8 }} />hello@veloracoffee.demo</a><a href="tel:+918045678900"><Phone size={14} style={{ verticalAlign: 'middle', marginRight: 8 }} />+91 80 4567 8900</a><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={14} style={{ verticalAlign: 'middle', marginRight: 8 }} />@veloracoffee</a></div>
    </div>
    <div className="container-wide footer-bottom"><span>© 2025 Velora Coffee</span><span>Good coffee, given time.</span></div>
  </footer>;
}

function ScrollTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <button className={`scroll-top ${visible ? 'visible' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Scroll to top" data-testid="button-scroll-top"><ArrowUp size={17} /></button>;
}

function Shell({ children }: { children: ReactNode }) {
  const [cursor, setCursor] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      setCursor({
        x: event.clientX,
        y: event.clientY,
      });
    };

    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(
      'main section:not(.hero-home)'
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-on-scroll', 'is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px',
      }
    );

    elements.forEach((element) => {
      element.classList.add('reveal-on-scroll');
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="site-shell grain">
      <div
        className="cursor-glow"
        style={{
          left: cursor.x,
          top: cursor.y,
        }}
        aria-hidden="true"
      />

      <ScrollTop />
      {children}
      <Footer />
    </div>
  );
}

function PageHero({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return <section className="page-hero"><div className="container-wide page-hero-grid"><div><span className="eyebrow" style={{ color: 'hsl(39 56% 78%)' }}>{eyebrow}</span><h1 className="font-display display-lg" style={{ margin: '20px 0 0' }}>{title}</h1></div><p>{body}</p></div></section>;
}

function Home() {
  return <>
    <Meta title="Crafted Slowly. Served Beautifully." description="Velora Coffee is an intimate Bengaluru coffee house for slow craft, warm light and thoughtful sourcing." />
    <Header dark />
    <main>
      <section className="hero-home">
 <div className="hero-home-bg">
  <div className="hero-parallax-image">
    <SafeImage
      src={images.hero}
      alt="Warm cup of coffee on a wooden table in a quiet coffee house"
      loading="eager"
    />
  </div>
</div>

  <div className="hero-content reveal">
    <span
      className="eyebrow"
      style={{ color: 'hsl(39 56% 78%)' }}
    >
      Bengaluru · Since 2017
    </span>

    <h1 className="font-display display-xl hero-copy">
      Crafted slowly.
      <br />
      <em>Served beautifully.</em>
    </h1>

    <p className="body-large hero-sub">
      An intimate coffee house for people who notice the details.
      Take the long way to Willow Street.
    </p>

    <div className="hero-actions">
      <Link
        href="/menu"
        className="button-quiet"
        data-testid="link-hero-menu"
      >
        Explore the menu <ArrowRight size={15} />
      </Link>

      <Link
        href="/reservations"
        className="button-hero-secondary"
        data-testid="link-hero-reserve"
      >
        Reserve a table <ArrowRight size={15} />
      </Link>
    </div>
  </div>

  <div className="hero-scroll">
    <span />
    Scroll to linger
  </div>
</section>
      <section className="section-pad"><div className="container-wide intro-grid"><div className="reveal"><span className="eyebrow">A daily ritual</span><h2 className="font-display display-md" style={{ margin: '20px 0 24px' }}>Coffee is better<br /><em>when you let it unfold.</em></h2><p className="body-large" style={{ maxWidth: 560 }}>There is no rush at Velora. We source with curiosity, roast with restraint and serve each cup at its own pace. Come in for ten minutes. Stay for the afternoon.</p><div className="intro-stat"><div><span className="stat-number">07</span><span className="stat-label">Years of slow craft</span></div><div><span className="stat-number">11</span><span className="stat-label">Origin stories</span></div><div><span className="stat-number">1</span><span className="stat-label">Willow Street</span></div></div></div><div className="photo-frame offset-photo reveal reveal-delay-2"><SafeImage src={images.pour} alt="Barista carefully pouring coffee through a ceramic dripper" /></div></div></section>
      <section className="split-feature"><div className="split-feature-copy"><div><span className="eyebrow" style={{ color: 'hsl(39 56% 78%)' }}>The house pour-over</span><h2 className="font-display display-md" style={{ margin: '22px 0 20px' }}>A clearer<br /><em>kind of bold.</em></h2><p style={{ color: 'hsl(37 48% 94% / .7)', maxWidth: 330 }}>A rotating single-origin brewed by hand, served warm. This month: a washed Caturra from Huila, Colombia, with notes of cacao nib, fig and orange peel.</p></div><Link href="/menu" className="button-outline" style={{ color: 'inherit', borderColor: 'hsl(37 48% 94% / .35)', width: 'fit-content' }} data-testid="link-feature-menu">See the menu <ArrowRight size={15} /></Link></div><div className="split-feature-image"><SafeImage src={images.latte} alt="Velora latte with delicate leaf art beside a linen napkin" /></div></section>
      <section className="section-pad"><div className="container-wide"><div className="section-heading"><div><span className="eyebrow">Something for every hour</span><h2 className="font-display display-md" style={{ marginTop: 18 }}>A short menu.<br /><em>Many good reasons.</em></h2></div><Link href="/menu" className="button-outline" data-testid="link-home-menu">Browse the full menu <ArrowRight size={15} /></Link></div><div className="menu-teaser-grid">{homeMenu.map((item) => <MenuLine key={item.name} item={item} />)}</div></div></section>
      <section className="quote-section section-pad"><div className="container-wide"><div className="quote-mark">“</div><p className="quote-text">Velora makes an ordinary Tuesday feel like a small occasion.</p><p className="quote-by">— Aditi Rao, regular since 2019</p></div></section>
      <section className="section-pad"><div className="container-wide"><div className="section-heading"><div><span className="eyebrow">Small details, held close</span><h2 className="font-display display-md" style={{ marginTop: 18 }}>Inside Velora</h2></div><Link href="/gallery" className="button-outline" data-testid="link-home-gallery">Visit the gallery <ArrowRight size={15} /></Link></div><div className="gallery-strip"><div className="photo-frame tall"><SafeImage src={images.room} alt="Sunlit Velora coffee house interior with communal table" /></div><div className="photo-frame"><SafeImage src={images.beans} alt="Freshly roasted coffee beans in a brass scoop" /></div><div className="photo-frame"><SafeImage src={images.pastry} alt="Golden cardamom pastry on a ceramic plate" /></div><div className="photo-frame wide"><SafeImage src={images.counter} alt="Velora coffee bar with cups and polished brass details" /></div></div></div></section>
      <LocationBand />
    </main>
  </>;
}

type MenuEntry = { name: string; description: string; price: string; category: string; image: string; imageAlt: string };
const menuItems: MenuEntry[] = [
  { name: 'Espresso', description: 'Our house blend, pulled short and syrupy.', price: '₹150', category: 'Espresso', image: images.cup, imageAlt: 'Velora espresso served in a small ceramic cup' },
  { name: 'Americano', description: 'Espresso lengthened with silky hot water.', price: '₹170', category: 'Espresso', image: images.coffeePour, imageAlt: 'Black coffee being poured into a ceramic cup' },
  { name: 'Cappuccino', description: 'Velvety milk, a soft cap of foam, cocoa finish.', price: '₹210', category: 'Espresso', image: images.latte, imageAlt: 'Cappuccino with delicate foam art' },
  { name: 'Flat White', description: 'Double ristretto with a soft milk finish.', price: '₹220', category: 'Espresso', image: images.latte, imageAlt: 'Flat white with leaf-shaped latte art' },
  { name: 'Latte', description: 'A gentle espresso with plenty of warm, textured milk.', price: '₹230', category: 'Espresso', image: images.cup, imageAlt: 'Latte in a warm ceramic cup on a wood table' },
  { name: 'Velora Honey Latte', description: 'Espresso, wildflower honey and steamed milk.', price: '₹260', category: 'Signature Coffee', image: images.latte, imageAlt: 'Honey latte with creamy foam art' },
  { name: 'Caramel Cloud', description: 'Butterscotch caramel, espresso and a cloud of foam.', price: '₹270', category: 'Signature Coffee', image: images.cup, imageAlt: 'Caramel coffee topped with a soft foam cloud' },
  { name: 'Vanilla Cinnamon Latte', description: 'Madagascan vanilla, cinnamon and a slow pour.', price: '₹260', category: 'Signature Coffee', image: images.pour, imageAlt: 'Milk being poured into a cinnamon latte' },
  { name: 'Mocha Noir', description: 'Dark cacao, espresso and steamed milk, barely sweet.', price: '₹280', category: 'Signature Coffee', image: images.coffeePour, imageAlt: 'Dark mocha coffee being prepared at the bar' },
  { name: 'Classic Cold Brew', description: '18-hour steep, bright and quietly sweet.', price: '₹230', category: 'Cold Brews', image: images.coffeePour, imageAlt: 'Cold brew coffee in a clear glass' },
  { name: 'Vanilla Cold Brew', description: 'Cold brew, vanilla cream and a little sea salt.', price: '₹250', category: 'Cold Brews', image: images.cup, imageAlt: 'Vanilla cold brew with cream' },
  { name: 'Orange Cold Brew', description: 'Cold brew, orange blossom and a twist of zest.', price: '₹270', category: 'Cold Brews', image: images.table, imageAlt: 'Iced coffee served beside a bright orange' },
  { name: 'Butter Croissant', description: 'Laminated overnight, baked until deeply golden.', price: '₹180', category: 'Pastries', image: images.pastry, imageAlt: 'Golden butter croissant on a ceramic plate' },
  { name: 'Almond Croissant', description: 'Frangipane, toasted almonds and a crackly top.', price: '₹220', category: 'Pastries', image: images.pastry, imageAlt: 'Almond croissant with toasted almond topping' },
  { name: 'Chocolate Danish', description: 'Dark chocolate folded into a flaky, buttery pastry.', price: '₹210', category: 'Pastries', image: images.pastry, imageAlt: 'Chocolate Danish pastry fresh from the oven' },
  { name: 'Blueberry Muffin', description: 'Wild blueberries, lemon sugar and a tender crumb.', price: '₹190', category: 'Pastries', image: images.pastry, imageAlt: 'Blueberry muffin on a small plate' },
];
const categories = ['All', 'Espresso', 'Signature Coffee', 'Cold Brews', 'Pastries'];
const homeMenu = menuItems.slice(4, 10);
function MenuLine({ item, showImage = false }: { item: MenuEntry; showImage?: boolean }) { return <div className="menu-item" data-testid={`menu-item-${item.name.toLowerCase().replaceAll(' ', '-')}`}>{showImage && <div className="menu-item-image"><SafeImage src={item.image} alt={item.imageAlt} /></div>}<div className="menu-meta"><h3>{item.name}</h3><p>{item.description}</p></div><span className="menu-price">{item.price}</span></div>; }

function MenuPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => menuItems.filter((item) => (category === 'All' || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
  return <><Meta title="The Menu" description="Browse Velora Coffee's espresso, signatures, cold brews and freshly baked pastries." /><Header /><main><PageHero eyebrow="Take your time" title="The menu" body="A considered list of coffees, cool things, and something warm from the oven. Everything made to order." /><section className="section-pad"><div className="container-wide"><div className="menu-controls"><div className="filter-row" aria-label="Filter menu categories">{categories.map((item) => <button key={item} className={`filter-btn ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)} data-testid={`button-filter-${item.toLowerCase().replaceAll(' ', '-')}`}>{item}</button>)}</div><label className="search-box"><Search size={15} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the menu" aria-label="Search menu" data-testid="input-menu-search" /></label></div>{categories.slice(1).map((cat) => { const entries = filtered.filter((item) => item.category === cat); if (!entries.length) return null; return <section className="menu-category" key={cat}><div className="menu-category-title"><h2>{cat}</h2><span>{entries.length} {entries.length === 1 ? 'item' : 'items'}</span></div><div className="menu-list">{entries.map((item) => <MenuLine key={item.name} item={item} showImage />)}</div></section>; })}{!filtered.length && <div style={{ padding: '70px 0', textAlign: 'center' }}><h2 className="font-display" style={{ fontSize: 42 }}>Nothing by that name.</h2><p style={{ color: 'hsl(var(--muted-foreground))' }}>Try a different search, or let us choose something for you.</p></div>}</div></section></main></>;
}

function AboutPage() {
  return <><Meta title="Our Story" description="Learn how Velora Coffee began in Bengaluru and why we believe the best coffee is given time." /><Header /><main><PageHero eyebrow="The long way around" title="A room with time in it." body="Velora started with a borrowed roaster, two good friends and a belief that coffee could feel less like a transaction and more like a place to land." /><section className="section-pad"><div className="container-wide two-col"><div className="story-copy"><span className="eyebrow">Our beginning</span><h2 className="font-display display-md" style={{ margin: '20px 0 25px' }}>For the curious,<br /><em>not the hurried.</em></h2><p>In 2017, Neha and Arjun opened a narrow room on Willow Street with six seats and a very particular idea of hospitality. The first months were quiet. The coffee got better. People stayed longer.</p><p>Today, the room is a little bigger, but the invitation is the same: come as you are, order what you like, and let us take care of the rest.</p></div><div className="photo-frame story-image"><SafeImage src={images.room} alt="Velora interior filled with warm daylight, plants and timber furniture" /></div></div></section><section className="section-pad" style={{ background: 'hsl(var(--secondary))' }}><div className="container-wide"><span className="eyebrow">What guides us</span><h2 className="font-display display-md" style={{ margin: '20px 0 0' }}>Care, from soil<br /><em>to saucer.</em></h2><div className="philosophy-grid">{[{ n: '01', h: 'Know the farmer', p: 'We build patient relationships with small producers in Karnataka, Colombia and beyond, paying for quality and consistency.' }, { n: '02', h: 'Leave room for nuance', p: 'Our roasting is light on ego and heavy on attention. We want the place, the season and the variety to speak clearly.' }, { n: '03', h: 'Make people comfortable', p: 'The best service is observant, never overbearing. A warm cup, a clean table, a little time when you need it.' }].map((item) => <article className="philosophy-card" key={item.n}><span className="number">{item.n}</span><h3>{item.h}</h3><p>{item.p}</p></article>)}</div></div></section><section className="section-pad"><div className="content-narrow"><span className="eyebrow">A few dates worth remembering</span><div className="timeline">{[{ y: '2017', h: 'The first cup', p: 'Velora opens its doors with six seats, one espresso machine and a hand-painted sign.' }, { y: '2019', h: 'The Willow table', p: 'Our long communal table arrives. It becomes a desk, a dinner table and a meeting point for half the neighbourhood.' }, { y: '2022', h: 'Closer to home', p: 'We begin working directly with two small farms in Chikmagalur, building a seasonal house espresso around their harvests.' }, { y: 'Today', h: 'Still learning', p: 'The menu changes often. The welcome does not.' }].map((item) => <div className="timeline-entry" key={item.y}><span className="timeline-year">{item.y}</span><div><h3>{item.h}</h3><p>{item.p}</p></div></div>)}</div></div></section><section className="section-pad" style={{ paddingTop: 10 }}><div className="container-wide"><div className="section-heading"><div><span className="eyebrow">The people behind the counter</span><h2 className="font-display display-md" style={{ marginTop: 18 }}>Say hello.</h2></div></div><div className="team-grid">{[{ n: 'Neha Menon', r: 'Co-founder · Roaster', i: images.barista, a: 'Velora co-founder preparing coffee behind the bar' }, { n: 'Arjun Rao', r: 'Co-founder · Host', i: images.people, a: 'Velora co-founder smiling in the coffee house' }, { n: 'Maya S.', r: 'Head baker · Morning person', i: images.pastry, a: 'Fresh pastry prepared for the Velora counter' }].map((person) => <article className="team-card" key={person.n}><div className="photo-frame"><SafeImage src={person.i} alt={person.a} /></div><h3>{person.n}</h3><p>{person.r}</p></article>)}</div></div></section></main></>;
}

const galleryItems = [
  { i: images.room, c: 'The morning light', alt: 'Warm morning light across Velora coffee house interior' },
  { i: images.pour, c: 'A careful pour', alt: 'Barista pouring hot water over freshly ground coffee' },
  { i: images.pastry, c: 'From the oven', alt: 'Freshly baked golden pastry on a ceramic plate' },
  { i: images.beans, c: 'This week’s lot', alt: 'Coffee beans and a brass scoop on a work table' },
  { i: images.people, c: 'Stay awhile', alt: 'Friends talking together over coffee in a cafe' },
  { i: images.coffeePour, c: 'The bar, 8:14am', alt: 'Coffee being prepared at a busy bar' },
  { i: images.latte, c: 'Soft landing', alt: 'Latte with delicate foam art on a wooden table' },
  { i: images.table, c: 'The Willow table', alt: 'A quiet cafe table set with coffee and notebooks' },
  { i: images.counter, c: 'Small details', alt: 'Coffee cups and brewing equipment at the Velora counter' },
];
function GalleryPage() {
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, []);
  return <><Meta title="Gallery" description="A glimpse inside Velora Coffee: warm light, careful pours, good company and the details between." /><Header /><main><PageHero eyebrow="A glimpse inside" title="The room, between moments." body="A little light, a few good people, and the small rituals that make a coffee house feel like yours." /><section className="section-pad"><div className="container-wide masonry">{galleryItems.map((item, index) => <button className="masonry-item" key={item.c} onClick={() => setSelected(index)} aria-label={`View ${item.c}`} data-testid={`button-gallery-${index}`}><SafeImage src={item.i} alt={item.alt} /><span className="masonry-caption">{item.c}</span></button>)}</div></section></main>{selected !== null && <div className="lightbox" role="dialog" aria-modal="true" aria-label={galleryItems[selected].c} onClick={() => setSelected(null)}><button className="lightbox-close" onClick={() => setSelected(null)} aria-label="Close image" data-testid="button-close-lightbox"><X size={18} /></button><img src={galleryItems[selected].i} alt={galleryItems[selected].alt} onClick={(e) => e.stopPropagation()} /><p className="lightbox-caption">{galleryItems[selected].c}</p></div>}</>;
}

type FormValues = { name: string; email: string; phone: string; date: string; time: string; guests: string; message: string };
const initialForm: FormValues = { name: '', email: '', phone: '', date: '', time: '', guests: '2', message: '' };
function ReservationPage() {
  const [form, setForm] = useState<FormValues>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [success, setSuccess] = useState(false);
  const update = (key: keyof FormValues, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const submit = (e: FormEvent) => { e.preventDefault(); const next: Partial<Record<keyof FormValues, string>> = {}; if (!form.name.trim()) next.name = 'Please tell us your name.'; if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email.'; if (!form.phone.trim()) next.phone = 'A phone number helps us hold your table.'; if (!form.date) next.date = 'Choose a date.'; if (!form.time) next.time = 'Choose a time.'; setErrors(next); if (Object.keys(next).length === 0) { localStorage.setItem('velora-last-reservation', JSON.stringify(form)); setSuccess(true); window.scrollTo({ top: 300, behavior: 'smooth' }); } };
  return <><Meta title="Reserve a Table" description="Reserve a table at Velora Coffee on Willow Street, Bengaluru. We would love to have you." /><Header /><main><PageHero eyebrow="Make an evening of it" title="Your table is waiting." body="For slow mornings, long lunches and the conversations that deserve a second cup. We keep a few tables for walk-ins, too." /><section className="section-pad"><div className="container-wide form-layout"><div><span className="eyebrow">Reservations</span><h2 className="font-display display-md" style={{ margin: '20px 0 25px' }}>Come as you are.<br /><em>We’ll save you a seat.</em></h2><p style={{ color: 'hsl(var(--muted-foreground))', maxWidth: 300 }}>Please make reservations at least two hours ahead. For groups of eight or more, call us and we’ll make a proper plan.</p><div style={{ marginTop: 38, color: 'hsl(var(--muted-foreground))', fontSize: 13 }}><p><Clock3 size={15} style={{ verticalAlign: 'middle', marginRight: 8, color: 'hsl(var(--accent))' }} />Mon–Fri 7:00 AM–10:00 PM</p><p><Clock3 size={15} style={{ verticalAlign: 'middle', marginRight: 8, color: 'hsl(var(--accent))' }} />Sat–Sun 8:00 AM–11:00 PM</p></div></div>{success ? <div className="success-box" data-testid="status-reservation-success"><Check size={24} /><h2>We’ll see you<br /><em>at the table.</em></h2><p>Your reservation request is safely noted. We’ll send a confirmation to {form.email} shortly.</p><Link href="/" className="button-quiet" style={{ marginTop: 24 }} data-testid="link-success-home">Back to Velora <ArrowRight size={15} /></Link></div> : <form className="form-card" onSubmit={submit} noValidate><div className="form-grid"><Field label="Your name" value={form.name} onChange={(v) => update('name', v)} error={errors.name} id="name" /><Field label="Email address" type="email" value={form.email} onChange={(v) => update('email', v)} error={errors.email} id="email" /><Field label="Phone number" type="tel" value={form.phone} onChange={(v) => update('phone', v)} error={errors.phone} id="phone" /><Field label="Number of guests" type="number" value={form.guests} onChange={(v) => update('guests', v)} id="guests" min="1" max="12" /><Field label="Preferred date" type="date" value={form.date} onChange={(v) => update('date', v)} error={errors.date} id="date" /><Field label="Preferred time" type="time" value={form.time} onChange={(v) => update('time', v)} error={errors.time} id="time" /><Field label="Anything we should know?" value={form.message} onChange={(v) => update('message', v)} id="message" textarea /><div className="field full"><button className="button-primary" type="submit" data-testid="button-submit-reservation">Request this table <ArrowRight size={15} /></button><p className="form-note">This is a demo reservation flow. Your details are stored locally for this session.</p></div></div></form>}</div></section></main></>;
}

function Field({ label, value, onChange, error, id, type = 'text', textarea = false, min, max }: { label: string; value: string; onChange: (value: string) => void; error?: string; id: string; type?: string; textarea?: boolean; min?: string; max?: string }) {
  return <div className={`field ${textarea ? 'full' : ''}`}><label htmlFor={id}>{label}</label>{textarea ? <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} data-testid={`input-${id}`} /> : <input id={id} type={type} value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} data-testid={`input-${id}`} />}{error && <span className="field-error" role="alert">{error}</span>}</div>;
}

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => { e.preventDefault(); if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || !message.trim()) { setError('Please add your name, a valid email and a note.'); return; } localStorage.setItem('velora-contact-message', JSON.stringify({ name, email, message })); setError(''); setSent(true); };
  return <><Meta title="Visit Velora" description="Find Velora Coffee at 42 Willow Street, Bengaluru. Opening hours, contact details and a way to say hello." /><Header /><main><PageHero eyebrow="Come find us" title="A good place to meet." body="42 Willow Street, Bengaluru. Look for the warm light, the green door and the smell of something fresh from the oven." /><section className="section-pad"><div className="container-wide form-layout"><div className="contact-info"><div className="contact-block"><span className="eyebrow">Address</span><h3>42 Willow Street</h3><p>Bengaluru 560001<br />Karnataka, India</p></div><div className="contact-block"><span className="eyebrow">Say hello</span><a href="tel:+918045678900">+91 80 4567 8900</a><a href="mailto:hello@veloracoffee.demo">hello@veloracoffee.demo</a></div><div className="contact-block"><span className="eyebrow">Opening hours</span><p>Monday–Friday · 7:00 AM–10:00 PM<br />Saturday–Sunday · 8:00 AM–11:00 PM</p></div><div className="contact-block"><span className="eyebrow">Follow along</span><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={15} style={{ verticalAlign: 'middle', marginRight: 7 }} />@veloracoffee</a></div></div><div><div className="contact-map" aria-label="Map showing Velora Coffee on Willow Street"><div className="location-pin" /><span className="map-label">Velora Coffee · 42 Willow St.</span></div><div className="form-card" style={{ marginTop: 16 }}>{sent ? <div className="success-box"><Check size={23} /><h2>Message received.</h2><p>Thanks, {name}. We’ll be in touch soon.</p></div> : <form onSubmit={submit} noValidate><span className="eyebrow">Leave a note</span><h2 className="font-display" style={{ fontSize: 40, lineHeight: 1, fontWeight: 400, margin: '12px 0 24px' }}>What’s on your mind?</h2><div className="form-grid"><Field label="Your name" value={name} onChange={setName} id="contact-name" /><Field label="Email address" type="email" value={email} onChange={setEmail} id="contact-email" /><Field label="Your message" value={message} onChange={setMessage} id="contact-message" textarea /><div className="field full">{error && <span className="field-error" role="alert">{error}</span>}<button className="button-primary" type="submit" data-testid="button-submit-contact">Send your note <ArrowRight size={15} /></button></div></div></form>}</div></div></div></section></main></>;
}

function LocationBand() {
  return <section className="location-band"><div className="location-map" aria-label="Map illustration showing 42 Willow Street"><div className="location-pin" /></div><div className="location-copy"><div><span className="eyebrow" style={{ color: 'hsl(39 56% 78%)' }}>Find us on Willow Street</span><h2 className="font-display display-md" style={{ margin: '20px 0 22px' }}>Make a little<br /><em>room for Velora.</em></h2><p style={{ color: 'hsl(37 48% 94% / .72)', maxWidth: 300 }}>42 Willow Street, Bengaluru<br />Mon–Fri 7:00–22:00<br />Sat–Sun 8:00–23:00</p></div><Link href="/contact" className="button-outline" style={{ color: 'inherit', borderColor: 'hsl(37 48% 94% / .35)', width: 'fit-content' }} data-testid="link-location">Get directions <ArrowRight size={15} /></Link></div></section>;
}

function NotFound() {
  return <><Header /><main className="section-pad"><div className="container-wide" style={{ minHeight: 520, display: 'grid', placeItems: 'center', textAlign: 'center' }}><div><span className="eyebrow">404 · Off the menu</span><h1 className="font-display display-lg" style={{ margin: '20px 0' }}>This page wandered<br /><em>off for a coffee.</em></h1><Link href="/" className="button-primary" data-testid="link-404-home">Return to Velora <ArrowRight size={15} /></Link></div></div></main></>;
}

function Router() {
  return <Switch><Route path="/" component={Home} /><Route path="/menu" component={MenuPage} /><Route path="/about" component={AboutPage} /><Route path="/gallery" component={GalleryPage} /><Route path="/reservations" component={ReservationPage} /><Route path="/contact" component={ContactPage} /><Route component={NotFound} /></Switch>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><ErrorBoundary><Router /></ErrorBoundary></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;