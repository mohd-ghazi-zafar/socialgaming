import React, { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft,
  Search,
  ShoppingBag,
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  Loader2,
  Package,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  getAuthToken,
  getShopProductsApi,
  addToCartApi,
  getMyCartApi,
  updateCartItemQtyApi,
  removeCartItemApi,
  clearMyCartApi,
  createBuyNowApi,
  getBuyNowItemApi,
  normalizeImageUrl,
} from '../services/api'

interface ShopPageProps {
  onClose: () => void
}

interface CartItem {
  cart_item_id?: number
  product_id?: number
  product_uid: string
  name: string
  currency: string
  unitPrice: number
  image: string | null
  qty: number
}

const CART_KEY = 'uada_shop_cart'

function isVideoMediaUrl(url: string): boolean {
  return /\.(mp4|webm|mov|mkv|ogg|m4v)(\?.*)?$/i.test(url)
}

function getProductMediaUrls(product: any): string[] {
  if (!Array.isArray(product?.media)) return []
  return product.media
    .map((m: any) => normalizeImageUrl(typeof m === 'string' ? m : m?.url || m?.path))
    .filter(Boolean) as string[]
}

function getPrimaryPrice(product: any) {
  const p = Array.isArray(product?.pricing) && product.pricing.length > 0 ? product.pricing[0] : null
  if (!p) return { currency: 'USD', price: 0, finalPrice: 0, discount: 0, discountType: 'percent' }
  return {
    currency: p.currency || 'USD',
    price: Number(p.price || 0),
    finalPrice: Number(p.final_price ?? p.price ?? 0),
    discount: Number(p.discount || 0),
    discountType: p.discount_type || 'percent',
  }
}

export const ShopPage: React.FC<ShopPageProps> = ({ onClose }) => {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeProduct, setActiveProduct] = useState<any | null>(null)
  const [activeMediaIdx, setActiveMediaIdx] = useState(0)
  const [productVideoMuted, setProductVideoMuted] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cartLoading, setCartLoading] = useState(false)
  const [buyNowSession, setBuyNowSession] = useState<any | null>(null)
  const [buyNowBusy, setBuyNowBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch { }
  }, [cart])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2000)
  }

  const syncServerCart = async (token: string) => {
    setCartLoading(true)
    try {
      const res: any = await getMyCartApi(token)
      const serverItems = res?.data?.items || res?.items
      if (Array.isArray(serverItems)) {
        const mapped: CartItem[] = serverItems.map((it: any) => {
          const urls = getProductMediaUrls(it)
          return {
            cart_item_id: Number(it.cart_item_id || it.id),
            product_id: Number(it.product_id),
            product_uid: String(it.product_uid || ''),
            name: String(it.name || 'Product'),
            currency: String(it.currency || 'USD'),
            unitPrice: Number(it.unit_price ?? 0),
            image: urls[0] || null,
            qty: Number(it.quantity || 1),
          }
        })
        setCart(mapped)
      }
    } catch {
      // Keep local cart fallback if /api/cart isn't deployed yet
    } finally {
      setCartLoading(false)
    }
  }

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setError('Please sign in to browse the shop.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    getShopProductsApi(token, { limit: 100 })
      .then((res: any) => {
        const list = res?.products || res?.data || (Array.isArray(res) ? res : [])
        setProducts(Array.isArray(list) ? list : [])
      })
      .catch((err: any) => {
        setError(err?.message || 'Shop is not available right now.')
      })
      .finally(() => setLoading(false))

    syncServerCart(token)
  }, [])

  const categories = useMemo(() => {
    const set = new Set<string>(['All'])
    products.forEach((p) => {
      if (p?.category) set.add(String(p.category))
    })
    return Array.from(set)
  }, [products])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      if (selectedCategory !== 'All' && String(p.category) !== selectedCategory) return false
      if (!q) return true
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
      )
    })
  }, [products, selectedCategory, search])

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0), [cart])
  const cartCurrency = cart[0]?.currency || 'USD'

  const addToCart = async (product: any) => {
    const price = getPrimaryPrice(product)
    const media = getProductMediaUrls(product)
    const token = getAuthToken()

    if (token && product?.id) {
      try {
        await addToCartApi(Number(product.id), 1, price.currency, token)
        await syncServerCart(token)
        showToast(`Added ${product.name} to cart`)
        return
      } catch (err: any) {
        if (err?.message && !/404|not found/i.test(err.message)) {
          showToast(err.message)
          return
        }
      }
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.product_uid === product.product_uid)
      if (existing) {
        return prev.map((i) =>
          i.product_uid === product.product_uid ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [
        ...prev,
        {
          product_id: product.id ? Number(product.id) : undefined,
          product_uid: product.product_uid,
          name: product.name || 'Product',
          currency: price.currency,
          unitPrice: price.finalPrice,
          image: media[0] || null,
          qty: 1,
        },
      ]
    })
    showToast(`Added ${product.name} to cart`)
  }

  const updateCartQty = async (item: CartItem, delta: number) => {
    const nextQty = item.qty + delta
    const token = getAuthToken()

    if (token && item.cart_item_id) {
      try {
        if (nextQty <= 0) {
          await removeCartItemApi(item.cart_item_id, token)
        } else {
          await updateCartItemQtyApi(item.cart_item_id, nextQty, token)
        }
        await syncServerCart(token)
        return
      } catch (err: any) {
        showToast(err?.message || 'Could not update cart item')
        return
      }
    }

    setCart((prev) =>
      prev
        .map((i) => (i.product_uid === item.product_uid ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    )
  }

  const handleClearCart = async () => {
    const token = getAuthToken()
    if (token) {
      try {
        await clearMyCartApi(token)
      } catch { }
    }
    setCart([])
    showToast('Cart cleared')
  }

  const handleBuyNow = async (product: any) => {
    const token = getAuthToken()
    if (!token) {
      showToast('Please sign in to buy now')
      return
    }
    if (!product?.id) {
      showToast('Product ID missing')
      return
    }
    const price = getPrimaryPrice(product)
    setBuyNowBusy(true)
    try {
      const created: any = await createBuyNowApi(Number(product.id), 1, price.currency, token)
      const bnId = created?.buy_now_id || created?.data?.id
      let details = created?.data || created
      if (bnId) {
        try {
          const fetched: any = await getBuyNowItemApi(bnId, token)
          if (fetched?.data) details = fetched.data
        } catch { }
      }
      setActiveProduct(null)
      setBuyNowSession(details)
    } catch (err: any) {
      showToast(err?.message || 'Could not start Buy Now session')
    } finally {
      setBuyNowBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[85] w-full max-w-[471px] mx-auto bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col overflow-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[120] bg-[#1D1D1F]/90 text-white backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="px-3.5 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-black/5 dark:border-white/10 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="neu-btn w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
        <div className="flex items-center gap-1.5 min-w-0">
          <ShoppingBag className="w-4 h-4 text-[var(--accent)]" />
          <h1 className="text-[15px] font-black truncate">Shop</h1>
        </div>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="neu-btn relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer shrink-0"
          aria-label="Cart"
        >
          <ShoppingCart className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent)] text-white text-[10px] font-black flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Search & Categories */}
      <div className="px-3.5 pt-3 pb-2 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="neu-inset w-full rounded-full pl-9 pr-3.5 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : 'neu-btn text-[var(--text-muted)]'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto px-3.5 pb-6 pt-1 no-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-xs text-[var(--text-muted)]">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--accent)]" />
            <span>Loading shop...</span>
          </div>
        ) : error ? (
          <div className="neu-card rounded-2xl p-6 mt-6 text-center space-y-2">
            <Package className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
            <p className="text-xs font-semibold text-[var(--text-primary)]">{error}</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Make sure <code>/api/products</code> is mounted on the backend.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="neu-card rounded-2xl p-8 mt-6 text-center space-y-2">
            <ShoppingBag className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
            <p className="text-xs font-semibold text-[var(--text-primary)]">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((p) => {
              const media = getProductMediaUrls(p)
              const price = getPrimaryPrice(p)
              return (
                <div
                  key={p.product_uid}
                  onClick={() => {
                    setActiveProduct(p)
                    setActiveMediaIdx(0)
                  }}
                  className="neu-card rounded-2xl overflow-hidden flex flex-col cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <div className="relative aspect-square bg-black/5 dark:bg-black/30 overflow-hidden">
                    {media[0] ? (
                      isVideoMediaUrl(media[0]) ? (
                        <video
                          src={media[0]}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover bg-black"
                        />
                      ) : (
                        <img src={media[0]} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                      )
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                        <Package className="w-7 h-7" />
                      </div>
                    )}
                    {price.discount > 0 && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                        -{price.discount}
                        {price.discountType === 'percent' ? '%' : ''}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5 flex-1 flex flex-col gap-1">
                    <span className="text-[10px] font-semibold text-[var(--text-muted)] truncate">
                      {p.category}
                    </span>
                    <h3 className="text-xs font-bold text-[var(--text-primary)] line-clamp-2 leading-snug">
                      {p.name}
                    </h3>
                    <div className="mt-auto pt-1.5 flex items-center justify-between gap-1">
                      <div className="min-w-0">
                        <span className="text-xs font-black text-[var(--accent)]">
                          {price.currency} {price.finalPrice}
                        </span>
                        {price.discount > 0 && (
                          <span className="ml-1 text-[10px] line-through text-[var(--text-muted)]">
                            {price.price}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          addToCart(p)
                        }}
                        className="w-7 h-7 rounded-full bg-[var(--accent)] text-white flex items-center justify-center cursor-pointer active:scale-90 shrink-0"
                        title="Add to cart"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Product Detail Sheet */}
      {activeProduct && (() => {
        const media = getProductMediaUrls(activeProduct)
        const price = getPrimaryPrice(activeProduct)
        const currentUrl = media[activeMediaIdx]
        return (
          <div
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-[2px] flex items-end justify-center"
            onClick={() => setActiveProduct(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[471px] max-h-[85vh] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] overflow-hidden flex flex-col border-t border-black/10 dark:border-white/10"
            >
              <div className="relative aspect-[4/3] bg-black/10 dark:bg-black/40 shrink-0">
                {currentUrl ? (
                  /\.(mp4|webm|ogg|mov|mkv|m4v)(\?.*)?$/i.test(currentUrl) ? (
                    <>
                      <video
                        key={currentUrl}
                        src={currentUrl}
                        autoPlay
                        loop
                        muted={productVideoMuted}
                        playsInline
                        onClick={() => setProductVideoMuted((m) => !m)}
                        onCanPlay={(e) => {
                          const v = e.currentTarget
                          if (v.paused) {
                            v.play().catch(() => {
                              setProductVideoMuted(true)
                              v.muted = true
                              v.play().catch(() => { })
                            })
                          }
                        }}
                        className="w-full h-full object-contain bg-black cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setProductVideoMuted((m) => !m)
                        }}
                        className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
                        title={productVideoMuted ? 'Unmute' : 'Mute'}
                      >
                        {productVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </>
                  ) : (
                    <img src={currentUrl} alt={activeProduct.name} className="w-full h-full object-contain" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                    <Package className="w-10 h-10" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {media.length > 1 && (
                <div className="flex gap-2 px-4 pt-3 overflow-x-auto no-scrollbar shrink-0">
                  {media.map((u, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveMediaIdx(i)}
                      className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer ${
                        i === activeMediaIdx ? 'border-[var(--accent)]' : 'border-transparent opacity-60'
                      }`}
                    >
                      {isVideoMediaUrl(u) ? (
                        <video src={u} muted playsInline preload="metadata" className="w-full h-full object-cover bg-black" />
                      ) : (
                        <img src={u} alt="" className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 overflow-y-auto space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {activeProduct.category} · {activeProduct.product_type || 'physical'}
                    </span>
                    <h2 className="text-base font-black leading-snug mt-0.5">{activeProduct.name}</h2>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-[var(--accent)]">
                      {price.currency} {price.finalPrice}
                    </div>
                    {price.discount > 0 && (
                      <div className="text-[11px] line-through text-[var(--text-muted)]">
                        {price.currency} {price.price}
                      </div>
                    )}
                  </div>
                </div>
                {activeProduct.description && (
                  <p className="text-xs text-[var(--text-primary)]/85 leading-relaxed">
                    {activeProduct.description}
                  </p>
                )}
                <p className="text-[11px] text-[var(--text-muted)]">
                  Available stock: <strong>{activeProduct.quantity ?? 0}</strong>
                  {activeProduct.country ? ` · Ships in ${activeProduct.country}` : ''}
                </p>
              </div>

              <div className="p-4 border-t border-black/5 dark:border-white/10 shrink-0 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct)
                    setActiveProduct(null)
                  }}
                  className="flex-1 py-3 rounded-2xl neu-btn text-[var(--text-primary)] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  disabled={buyNowBusy}
                  onClick={() => handleBuyNow(activeProduct)}
                  className="flex-1 py-3 rounded-2xl bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99] disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{buyNowBusy ? 'Starting...' : 'Buy Now'}</span>
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Cart Bottom Sheet */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/60 backdrop-blur-[2px] flex items-end justify-center"
          onClick={() => setCartOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[471px] max-h-[75vh] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] flex flex-col border-t border-black/10 dark:border-white/10"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-black/5 dark:border-white/10">
              <span className="text-sm font-black">Your Cart ({cartCount})</span>
              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-500 text-[11px] font-bold cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cartLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--accent)]" />
                </div>
              ) : cart.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-10">Your cart is empty.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.cart_item_id || item.product_uid} className="neu-card rounded-2xl p-2.5 flex items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-[var(--text-muted)]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold truncate">{item.name}</div>
                      <div className="text-[11px] font-black text-[var(--accent)]">
                        {item.currency} {(item.unitPrice * item.qty).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item, -1)}
                        className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item, 1)}
                        className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item, -item.qty)}
                        className="p-1 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-black/5 dark:border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-sm font-black">
                  <span>Total</span>
                  <span className="text-[var(--accent)]">
                    {cartCurrency} {cartTotal.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Cart ready! Connect payment/order endpoint to complete checkout')}
                  className="w-full py-3 rounded-2xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Buy Now Session Sheet */}
      {buyNowSession && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-[2px] flex items-end justify-center"
          onClick={() => setBuyNowSession(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[471px] bg-[var(--bg-primary)] text-[var(--text-primary)] rounded-t-[28px] p-4 space-y-3 border-t border-black/10 dark:border-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black">Buy Now Summary</h3>
                {buyNowSession.buy_now_uid && (
                  <p className="text-[10px] font-mono text-[var(--text-muted)]">
                    {buyNowSession.buy_now_uid}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBuyNowSession(null)}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="neu-card rounded-2xl p-3 space-y-1.5 text-xs">
              <div className="font-bold">{buyNowSession.product_name || 'Product'}</div>
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>Quantity</span>
                <span className="font-semibold text-[var(--text-primary)]">{buyNowSession.quantity || 1}</span>
              </div>
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>Unit Price</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {buyNowSession.currency} {Number(buyNowSession.unit_price || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black pt-1 border-t border-black/5 dark:border-white/10">
                <span>Total</span>
                <span className="text-[var(--accent)]">
                  {buyNowSession.currency} {Number(buyNowSession.total_price || 0).toFixed(2)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setBuyNowSession(null)
                showToast('Buy Now session saved! Connect order/payment API to finalize')
              }}
              className="w-full py-3 rounded-2xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
            >
              Continue to Payment
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
