import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { inr } from '../lib/api';
import { resolveProductImages } from '../lib/media';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { BrandDiamond } from '../components/BrandMark';
import { Button, Input, Select, Spinner, Textarea } from '../components/ui';
import { addToCart } from '../store/cartSlice';
import { openCart, showToast } from '../store/uiSlice';
import { useSiteContent } from '../lib/siteContent';

function pushRecent(slug) {
  try {
    const key = 'al_recent';
    const prev = JSON.parse(localStorage.getItem(key) || '[]').filter((s) => s !== slug);
    localStorage.setItem(key, JSON.stringify([slug, ...prev].slice(0, 8)));
  } catch {
    /* ignore */
  }
}

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const site = useSiteContent();
  const pageCopy = site?.productPage;

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [sku, setSku] = useState('');
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [tab, setTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    let alive = true;
    setProduct(null);
    api.get(`/products/${slug}`).then((r) => {
      if (!alive) return;
      const prod = { ...r.data.product, images: resolveProductImages(r.data.product) };
      setProduct(prod);
      setImg(0);
      setQty(1);
      setTab('description');
      const first = prod.variants.find((v) => v.stock > 0) || prod.variants[0];
      setSku(first?.sku || '');
      pushRecent(slug);
      try {
        const slugs = JSON.parse(localStorage.getItem('al_recent') || '[]')
          .filter((s) => s !== slug)
          .slice(0, 4);
        if (slugs.length) {
          Promise.all(
            slugs.map((s) => api.get(`/products/${s}`).then((res) => res.data.product).catch(() => null))
          ).then((list) => {
            if (!alive) return;
            setRecent(
              list.filter(Boolean).map((p) => ({
                id: p.id,
                name: p.name,
                slug: p.slug,
                brand: p.brand,
                concentration: p.concentration,
                images: p.images,
                fromPrice: p.fromPrice,
                fromMrp: p.fromMrp,
                discountPercent: p.discountPercent,
                ratingAvg: p.ratingAvg,
                ratingCount: p.ratingCount,
                inStock: p.inStock,
                defaultSku: p.defaultSku,
                newArrival: p.newArrival,
                bestseller: p.bestseller,
              }))
            );
          });
        } else {
          setRecent([]);
        }
      } catch {
        setRecent([]);
      }
    });
    api.get(`/products/${slug}/reviews`).then((r) => {
      if (alive) setReviews(r.data.reviews || []);
    }).catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  const variant = useMemo(() => product?.variants.find((v) => v.sku === sku), [product, sku]);
  const off = variant?.mrp > variant?.price ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100) : 0;
  const crumb = product?.collections?.[0];
  const extras = (product?.related || []).slice(0, 2);

  if (!product) return <Spinner label="Loading Composition" />;

  async function add(buyNow = false) {
    try {
      await dispatch(addToCart({ productId: product.id, sku, qty })).unwrap();
      if (buyNow) navigate('/checkout');
      else {
        dispatch(openCart());
        dispatch(showToast('Added to bag'));
      }
    } catch (e) {
      dispatch(showToast(e?.response?.data?.error || e.message || 'Could not add'));
    }
  }

  async function toggleWishlist() {
    if (!user) {
      navigate(`/account/login?next=/products/${slug}`);
      return;
    }
    try {
      const { data } = await api.post(`/wishlist/${product.id}`);
      dispatch(showToast(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist'));
    } catch {
      dispatch(showToast('Wishlist update failed'));
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    try {
      await api.post(`/products/${slug}/reviews`, reviewForm);
      dispatch(showToast('Review submitted for approval'));
      setReviewForm({ rating: 5, title: '', body: '' });
    } catch (err) {
      dispatch(showToast(err.response?.data?.error || 'Could not submit review'));
    }
  }

  return (
    <div className="bg-white">
      <Seo
        title={product.name}
        description={product.description?.slice(0, 155)}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          brand: product.brand?.name,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: variant?.price,
            availability: variant?.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
        }}
      />

      {/* Primary Split Product Showcase */}
      <section className="border-b border-[#e3e3de]">
        <div className="container-pad py-8 lg:py-14">
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#666661]">
            <Link to="/" className="hover:text-[#0a0a0a]">Home</Link>
            <span>/</span>
            {crumb?.slug && (
              <>
                <Link to={`/collections/${crumb.slug}`} className="hover:text-[#0a0a0a]">{crumb.name}</Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#0a0a0a]">{product.name}</span>
          </nav>

          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Gallery */}
            <div className="lg:sticky lg:top-24">
              <div className="arch-corners relative overflow-hidden border border-[#e3e3de] bg-[#f4f4f2] p-2.5">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#ededeb]">
                  <img
                    key={img}
                    src={product.images[img]?.url}
                    alt={product.images[img]?.alt || product.name}
                    className="hero-ken h-full w-full object-cover"
                  />
                  {off > 0 && (
                    <span className="absolute left-3 top-3 bg-[#0a0a0a] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
                      −{off}%
                    </span>
                  )}
                  {product.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => setImg((i) => (i - 1 + product.images.length) % product.images.length)}
                        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#0a0a0a]/15 bg-white/90 text-base transition hover:bg-[#0a0a0a] hover:text-white"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => setImg((i) => (i + 1) % product.images.length)}
                        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#0a0a0a]/15 bg-white/90 text-base transition hover:bg-[#0a0a0a] hover:text-white"
                      >
                        →
                      </button>
                    </>
                  )}
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="mt-3 flex gap-3 overflow-x-auto">
                  {product.images.map((image, i) => (
                    <button
                      key={image.url || i}
                      type="button"
                      onClick={() => setImg(i)}
                      className={`h-20 w-16 shrink-0 overflow-hidden border p-1 transition ${
                        img === i ? 'border-[#0a0a0a]' : 'border-[#e3e3de] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={image.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="fade-up">
              <div className="flex items-center justify-between gap-4">
                <Link
                  to={`/brands/${product.brand?.slug}`}
                  className="eyebrow-label text-[#666661] hover:text-[#0a0a0a]"
                >
                  <BrandDiamond className="h-1.5 w-1.5" />
                  <span>{product.brand?.name}</span>
                </Link>
                {product.concentration && (
                  <span className="border border-[#0a0a0a]/15 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] text-[#0a0a0a]">
                    {product.concentration}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-4xl font-normal leading-[1.04] text-[#0a0a0a] md:text-6xl">
                {product.name}
              </h1>

              <div className="mt-5 flex items-baseline gap-3 border-y border-[#e3e3de] py-4">
                <span className="text-2xl font-medium tabular-nums text-[#0a0a0a]">
                  {inr(variant?.price)}
                </span>
                {variant?.mrp > variant?.price && (
                  <span className="text-base tabular-nums text-[#8f8f89] line-through">
                    {inr(variant.mrp)}
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Copy product link"
                  className="ml-auto text-[10px] uppercase tracking-[0.2em] text-[#666661] hover:text-[#0a0a0a]"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    dispatch(showToast('Link copied'));
                  }}
                >
                  Share ↗
                </button>
              </div>

              <p className="mt-3 text-xs tracking-wide text-[#666661]">
                ★ {Number(product.ratingAvg).toFixed(1)} · {product.ratingCount} reviews · Inclusive of taxes
              </p>

              {/* Size Selector */}
              {product.variants.length > 0 && (
                <div className="mt-7">
                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#0a0a0a]">
                    Select Volume
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {product.variants.map((v) => {
                      const active = sku === v.sku;
                      return (
                        <button
                          key={v.sku}
                          type="button"
                          disabled={v.stock < 1}
                          onClick={() => setSku(v.sku)}
                          className={`border px-3.5 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-35 ${
                            active
                              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                              : 'border-[#d6d6d0] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
                          }`}
                        >
                          <p className="text-xs font-medium uppercase tracking-[0.14em]">{v.sizeLabel}</p>
                          <p className={`mt-1 text-xs tabular-nums ${active ? 'text-white/75' : 'text-[#666661]'}`}>
                            {v.stock < 1 ? 'Sold out' : inr(v.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-7 flex items-stretch gap-3">
                <div className="flex items-center border border-[#d6d6d0] bg-white">
                  <button
                    type="button"
                    className="h-12 w-10 text-base transition hover:bg-[#0a0a0a] hover:text-white"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="min-w-9 text-center text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    className="h-12 w-10 text-base transition hover:bg-[#0a0a0a] hover:text-white"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <Button
                  className="flex-1 py-3.5"
                  onClick={() => add(false)}
                  disabled={!variant || variant.stock < 1}
                >
                  {variant?.stock < 1 ? 'Sold Out' : 'Add to Bag'}
                </Button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={toggleWishlist}>
                  Save to Wishlist
                </Button>
                <Button
                  variant="outline"
                  onClick={() => add(true)}
                  disabled={!variant || variant.stock < 1}
                >
                  Buy Now →
                </Button>
              </div>

              {/* Complete Your Order */}
              {extras.length > 0 && (
                <div className="mt-8 border border-[#e3e3de] bg-[#f7f7f5] p-5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#0a0a0a]">
                    Pair With
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {extras.map((item) => (
                      <Link
                        key={item.id || item.slug}
                        to={`/products/${item.slug}`}
                        className="group flex gap-3 border border-transparent bg-white p-2 transition hover:border-[#0a0a0a]"
                      >
                        <img src={resolveProductImages(item)[0]?.url} alt="" className="h-16 w-14 bg-[#f4f4f2] object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-display text-lg leading-tight text-[#0a0a0a]">{item.name}</p>
                          <p className="mt-1 text-xs tabular-nums text-[#666661]">{inr(item.fromPrice)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Promises Grid */}
              <div className="mt-8 border border-[#e3e3de] bg-white">
                <div className="border-b border-[#e3e3de] bg-[#0a0a0a] p-5 text-white">
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em]">
                    {pageCopy?.authenticityTitle || '100% Authentic — Guaranteed'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-white/70">
                    {pageCopy?.authenticityBody ||
                      'Retail bottles are sealed. Decants are poured from authentic bottles. Every order is checked before dispatch.'}
                  </p>
                </div>
                <div className="grid grid-cols-1 divide-y divide-[#e3e3de] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {(pageCopy?.assurances || [
                    { kicker: 'Payment', title: 'Partial COD', detail: 'Advance now, balance on delivery' },
                    { kicker: 'Delivery', title: 'Fast Dispatch', detail: 'Free shipping above ₹999' },
                    { kicker: 'Assurance', title: '100% Authentic', detail: 'Sealed & honest decants' },
                  ]).map((item, i) => (
                    <div key={item.kicker || i} className="p-4 text-center">
                      <p className="text-[9px] uppercase tracking-[0.22em] text-[#666661]">{item.kicker}</p>
                      <p className="mt-1 text-xs font-medium text-[#0a0a0a]">{item.title}</p>
                      <p className="mt-1 text-[11px] leading-snug text-[#666661]">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Details & Scent Pyramid Section */}
      <section id="product-details" className="scroll-mt-24 border-b border-[#e3e3de] bg-[#f7f7f5]">
        <div className="container-pad py-14 lg:py-20">
          <div className="flex gap-7 overflow-x-auto border-b border-[#d6d6d0] text-[10px] font-medium uppercase tracking-[0.24em]">
            {[
              ['description', 'Composition'],
              ['notes', 'Olfactory Notes'],
              ['returns', 'Returns'],
              ['decants', 'Decants'],
              ['reviews', `Reviews (${reviews.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`shrink-0 pb-4 transition ${
                  tab === id
                    ? 'border-b-2 border-[#0a0a0a] text-[#0a0a0a]'
                    : 'text-[#666661] hover:text-[#0a0a0a]'
                }`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="fade-up pt-10" key={tab}>
            {tab === 'description' && (
              <div className="grid items-center gap-12 lg:grid-cols-2">
                <div>
                  <h2 className="font-display text-4xl text-[#0a0a0a]">About this composition</h2>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-[#4a4a46]">{product.description}</p>
                  {product.bundleItems?.length > 0 && (
                    <ul className="mt-6 divide-y divide-[#e3e3de] border-y border-[#e3e3de] text-sm">
                      {product.bundleItems.map((item, i) => (
                        <li key={i} className="flex justify-between py-3">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-[#666661]">{item.sizeLabel}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-8 grid grid-cols-3 border border-[#d6d6d0] bg-white text-center">
                    {[
                      ['Longevity', product.longevity],
                      ['Sillage', product.sillage],
                      ['Family', product.fragranceFamily],
                    ].map(([label, value], i) => (
                      <div key={label} className={`p-4 ${i ? 'border-l border-[#e3e3de]' : ''}`}>
                        <p className="text-[9px] uppercase tracking-[0.22em] text-[#666661]">{label}</p>
                        <p className="mt-1.5 font-display text-lg text-[#0a0a0a]">{value || '—'}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="overflow-hidden border border-[#e3e3de] bg-white p-2">
                  <img src={product.images[0]?.url} alt="" className="aspect-[4/3] w-full object-cover" />
                </div>
              </div>
            )}

            {tab === 'notes' && (
              <div className="grid gap-5 md:grid-cols-3">
                {[
                  ['01', 'Top Notes', product.notes?.top, 'w-1/3'],
                  ['02', 'Heart Notes', product.notes?.heart, 'w-2/3'],
                  ['03', 'Base Notes', product.notes?.base, 'w-full'],
                ].map(([num, label, list, width]) => (
                  <div key={num} className="border border-[#d6d6d0] bg-white p-7">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#666661]">
                        {label}
                      </span>
                      <span className="font-mono text-[10px] text-[#0a0a0a]/40">{num}</span>
                    </div>
                    <div className="my-4 h-[2px] w-full bg-[#efefec]">
                      <div className={`h-full bg-[#0a0a0a] ${width}`} />
                    </div>
                    <p className="font-display text-2xl leading-snug text-[#0a0a0a]">
                      {(list || []).join(' · ') || '—'}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'returns' && (
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl text-[#0a0a0a]">
                  {pageCopy?.returnsTitle || 'Return & refund'}
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#4a4a46]">
                  {pageCopy?.returnsBody ||
                    'Unopened sealed bottles can be returned within 7 days of delivery. Decants and samples are made to order and are not returnable once shipped.'}
                </p>
                <Link
                  to={pageCopy?.returnsHref || '/pages/return-refund-policy'}
                  className="ink-link mt-5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#0a0a0a]"
                >
                  Read full policy →
                </Link>
              </div>
            )}

            {tab === 'decants' && (
              <div>
                <div className="grid items-center gap-12 lg:grid-cols-2">
                  <div>
                    <h2 className="font-display text-4xl text-[#0a0a0a]">
                      {pageCopy?.decantsTitle || 'What are decants?'}
                    </h2>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-[#4a4a46]">
                      {pageCopy?.decantsBody ||
                        'Decants are small pours taken from authentic full bottles. They let you wear a fragrance on skin before you commit to a larger size.'}
                    </p>
                  </div>
                  <div className="overflow-hidden border border-[#e3e3de] bg-white p-2">
                    <img src={product.images[img]?.url} alt="" className="aspect-[4/3] w-full object-cover" />
                  </div>
                </div>
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {(pageCopy?.decantPoints || [
                    { title: 'Test first', body: 'Wear the scent before committing to a full bottle.' },
                    { title: 'Travel ready', body: 'Compact glass atomizers built for transit.' },
                    { title: 'Switch moods', body: 'Rotate signatures from morning to evening.' },
                    { title: 'Accessible luxury', body: 'Experience rare extraits at a fraction of cost.' },
                  ]).map((point, idx) => (
                    <div key={point.title} className="border border-[#d6d6d0] bg-white p-5">
                      <span className="font-mono text-[10px] text-[#8f8f89]">0{idx + 1}</span>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0a0a0a]">
                        {point.title}
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[#666661]">{point.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="grid gap-10 md:grid-cols-2">
                <div className="space-y-4">
                  {reviews.length === 0 && (
                    <p className="text-sm text-[#666661]">No reviews yet. Be the first to leave a note.</p>
                  )}
                  {reviews.map((r) => (
                    <div key={r._id} className="border border-[#d6d6d0] bg-white p-5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#0a0a0a]">{r.title || 'Customer Note'}</span>
                        <span className="tracking-widest text-[#0a0a0a]">{'★'.repeat(r.rating)}</span>
                      </div>
                      <p className="mt-2 text-sm text-[#555550]">{r.body}</p>
                      <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#8f8f89]">{r.user?.name}</p>
                    </div>
                  ))}
                </div>
                {user ? (
                  <form onSubmit={submitReview} className="space-y-4 border border-[#d6d6d0] bg-white p-6">
                    <h4 className="font-display text-3xl text-[#0a0a0a]">Write a note</h4>
                    <Select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </Select>
                    <Input
                      placeholder="Headline"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    />
                    <Textarea
                      rows={4}
                      placeholder="Share wear time, projection, and dry-down"
                      value={reviewForm.body}
                      onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
                    />
                    <Button type="submit">Submit Review</Button>
                  </form>
                ) : (
                  <div className="flex items-center justify-center border border-dashed border-[#d6d6d0] bg-white p-8 text-sm text-[#666661]">
                    <span>
                      <Link to={`/account/login?next=/products/${slug}`} className="font-medium text-[#0a0a0a] underline">
                        Sign in
                      </Link>{' '}
                      to leave a review.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {product.related?.length > 0 && (
        <section className="container-pad py-16 lg:py-24">
          <h2 className="mb-8 font-display text-4xl text-[#0a0a0a]">You may also appreciate</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {product.related.map((p) => (
              <ProductCard key={p.id || p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recent.length > 0 && (
        <section className="border-t border-[#e3e3de] bg-[#f7f7f5] pb-24 lg:pb-0">
          <div className="container-pad py-16 lg:py-20">
            <h2 className="mb-8 font-display text-4xl text-[#0a0a0a]">Recently viewed</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {recent.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile Sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#0a0a0a]/15 bg-white/95 p-3 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium tabular-nums text-[#0a0a0a]">{inr(variant?.price)}</p>
            <p className="truncate text-[10px] uppercase tracking-wider text-[#666661]">{variant?.sizeLabel}</p>
          </div>
          <Button className="ml-auto flex-1 py-3" onClick={() => add(false)} disabled={!variant || variant.stock < 1}>
            Add to Bag
          </Button>
        </div>
      </div>
    </div>
  );
}
