import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { resolveBrandImage } from '../lib/media';
import Seo from '../components/Seo';
import ProductCard from '../components/ProductCard';
import { BrandDiamond } from '../components/BrandMark';
import HeroShowcaseMedia from '../components/HeroShowcaseMedia';
import { Button, Input, Spinner, Textarea, EmptyState } from '../components/ui';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    api
      .get('/products', { params: { q, limit: 24 } })
      .then((r) => {
        if (alive) setData(r.data);
      })
      .catch(() => {
        if (alive) setData({ products: [] });
      });
    return () => {
      alive = false;
    };
  }, [q]);

  if (!data) return <Spinner label="Searching Atelier" />;

  return (
    <div className="container-pad py-14 md:py-20">
      <Seo title={`Search: ${q}`} />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Search Results</span>
      </p>
      <h1 className="mt-3 font-display text-5xl font-normal text-[#0a0a0a]">“{q}”</h1>
      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#666661]">
        {data.products.length} {data.products.length === 1 ? 'Match' : 'Matches'}
      </p>

      {data.products.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} compact />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState title="No compositions matched your search">
            <Link to="/collections/bestsellers" className="ink-link text-xs uppercase tracking-[0.2em] text-[#0a0a0a]">
              Browse Bestsellers →
            </Link>
          </EmptyState>
        </div>
      )}
    </div>
  );
}

export function BrandsPage() {
  const [brands, setBrands] = useState(null);

  useEffect(() => {
    api
      .get('/brands')
      .then((r) => setBrands(r.data.brands || []))
      .catch(() => setBrands([]));
  }, []);

  if (!brands) return <Spinner label="Loading Houses" />;

  const heroBrandImg = brands[0] ? resolveBrandImage(brands[0], 'banner') : '';

  return (
    <div>
      <section className="relative flex items-center overflow-hidden border-b border-[#D4AF6A]/20 bg-[#12100E]/68 py-8 text-[#F5EFE6] backdrop-blur-[2px] sm:py-12 lg:min-h-[calc(100svh-4rem)] lg:py-16">
        <div className="container-pad grid w-full items-center gap-6 sm:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="eyebrow-label text-[#D4AF6A]">
              <BrandDiamond className="h-1.5 w-1.5" />
              <span>Curated Directory</span>
            </p>
            <h1 className="mt-4 font-display text-5xl font-normal md:text-7xl">Fragrance Houses</h1>
            <p className="mt-4 max-w-lg text-sm text-[#F5EFE6]/70">
              Independent and atelier houses curated and stocked exclusively for AROMA LANE.
            </p>
          </div>
          {heroBrandImg && (
            <HeroShowcaseMedia
              image={heroBrandImg}
              alt="Fragrance Houses"
              badge="Curated Houses"
              edition="ATELIER DIRECTORY"
              isDark
              animKey="brands"
            />
          )}
        </div>
      </section>

      <div className="container-pad py-14 md:py-20">
        <Seo title="Brands" />
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {brands.map((b, idx) => (
            <Link
              key={b._id}
              to={`/brands/${b.slug}`}
              className="arch-corners group overflow-hidden border border-[#e3e3de] bg-white transition hover:border-[#0a0a0a]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#f4f4f2]">
                {(b.banner || b.logo) && (
                  <img
                    src={resolveBrandImage(b, 'banner')}
                    alt={b.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="border-t border-[#e3e3de] p-6">
                <span className="font-mono text-[10px] text-[#8f8f89]">0{idx + 1}</span>
                <h2 className="mt-1 font-display text-3xl text-[#0a0a0a]">{b.name}</h2>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#666661]">{b.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BrandPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    api.get(`/brands/${slug}`).then((r) => setData(r.data));
  }, [slug]);

  if (!data) return <Spinner label="Loading House" />;

  const brandImg = (data.brand.banner || data.brand.logo) ? resolveBrandImage(data.brand, 'banner') : '';

  return (
    <div>
      <Seo title={data.brand.name} description={data.brand.description} />
      <section className="relative flex items-center overflow-hidden border-b border-[#D4AF6A]/20 bg-[#12100E]/68 py-8 text-[#F5EFE6] backdrop-blur-[2px] sm:py-12 lg:min-h-[calc(100svh-4rem)] lg:py-16">
        <div className="container-pad relative grid w-full items-center gap-6 sm:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="eyebrow-label text-[#D4AF6A]">
              <Link to="/brands" className="hover:text-white">Houses</Link>
              <span>/</span>
              <span>{data.brand.name}</span>
            </p>
            <h1 className="mt-4 font-display text-5xl font-normal md:text-7xl">{data.brand.name}</h1>
            <p className="mt-4 max-w-2xl text-sm text-[#F5EFE6]/75">{data.brand.description}</p>
          </div>
          {brandImg && (
            <HeroShowcaseMedia
              image={brandImg}
              alt={data.brand.name}
              badge="Signature House"
              edition={data.brand.name}
              isDark
              animKey={slug}
            />
          )}
        </div>
      </section>

      <div className="container-pad py-14 md:py-20">
        <p className="mb-8 text-[11px] uppercase tracking-[0.22em] text-[#666661]">
          {data.products.length} {data.products.length === 1 ? 'Composition' : 'Compositions'}
        </p>
        {data.products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {data.products.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        ) : (
          <EmptyState title="No products for this house yet" />
        )}
      </div>
    </div>
  );
}

export function PageView() {
  const { slug } = useParams();
  const [page, setPage] = useState(undefined);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    setPage(undefined);
    if (slug === 'faq') {
      api.get('/faqs').then((r) => setFaqs(r.data.faqs || [])).catch(() => {});
      setPage({ title: 'Frequently Asked Questions', body: '' });
    } else {
      api
        .get(`/pages/${slug}`)
        .then((r) => setPage(r.data.page))
        .catch(() => setPage(null));
    }
  }, [slug]);

  if (page === undefined) return <Spinner />;
  if (page === null) return <div className="container-pad py-20"><EmptyState title="Page not found" /></div>;

  return (
    <div className="container-pad max-w-3xl py-16 md:py-24">
      <Seo title={page.title} />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Information</span>
      </p>
      <h1 className="mt-4 font-display text-5xl font-normal text-[#0a0a0a]">{page.title}</h1>
      <div className="my-6 h-px w-16 bg-[#0a0a0a]" />
      {slug === 'faq' ? (
        <div className="mt-8 space-y-3">
          {faqs.map((f, idx) => (
            <details key={f._id} className="group border border-[#e3e3de] bg-white p-5 transition hover:border-[#0a0a0a]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-[#0a0a0a]">
                <span className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-[#8f8f89]">0{idx + 1}</span>
                  <span>{f.question}</span>
                </span>
                <span className="text-sm transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-4 pl-7 text-sm leading-relaxed text-[#666661]">{f.answer}</p>
            </details>
          ))}
        </div>
      ) : (
        <p className="mt-6 whitespace-pre-line text-sm leading-8 text-[#4a4a46]">{page.body}</p>
      )}
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [ok, setOk] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setOk('');
    setErr('');
    try {
      await api.post('/contact', form);
      setOk('Message sent. Our concierge desk will reply shortly.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      setErr(error.response?.data?.error || 'Could not send message.');
    }
  }

  return (
    <div className="container-pad max-w-2xl py-16 md:py-24">
      <Seo title="Contact Concierge" />
      <p className="eyebrow-label text-[#666661]">
        <BrandDiamond className="h-1.5 w-1.5" />
        <span>Atelier Desk</span>
      </p>
      <h1 className="mt-4 font-display text-5xl font-normal text-[#0a0a0a]">Contact Concierge</h1>
      <p className="mt-3 text-sm text-[#666661]">
        Questions about sizing, decants, gifting, or an existing order — write directly to us.
      </p>

      <form onSubmit={submit} className="mt-10 space-y-4 border border-[#e3e3de] bg-[#f7f7f5] p-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input required type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <Input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Textarea required rows={5} placeholder="How can we assist you?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <Button type="submit">Send Message →</Button>
        {ok && <p className="flex items-center gap-2 text-xs text-[#0a0a0a]"><BrandDiamond className="h-1.5 w-1.5" /> {ok}</p>}
        {err && <p className="text-xs text-rose-800">{err}</p>}
      </form>
    </div>
  );
}
