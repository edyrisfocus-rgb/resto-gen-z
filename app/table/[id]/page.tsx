'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { 
  ArrowLeft, 
  Search, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  AlertTriangle, 
  Loader2,
  Clock,
  Receipt
} from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
}

export default function TablePage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrap parameters for Next.js 15+ App Router
  const resolvedParams = use(params);
  const tableIdFromUrl = resolvedParams.id;

  const { 
    cart, 
    tableId, 
    setTableId, 
    addToCart, 
    updateQuantity, 
    clearCart, 
    totalItems, 
    totalPrice 
  } = useCart();

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDbMocked, setIsDbMocked] = useState(false);
  
  // UI states
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<any>(null);

  // Sync Table ID from URL with Cart Context
  useEffect(() => {
    if (tableIdFromUrl) {
      setTableId(tableIdFromUrl);
    }
  }, [tableIdFromUrl, setTableId]);

  // Fetch Menu Items
  useEffect(() => {
    async function fetchMenu() {
      try {
        setLoading(true);
        const res = await fetch('/api/menu');
        const json = await res.json();
        
        if (json.success) {
          setMenuItems(json.data);
          setIsDbMocked(!!json.isMocked);
        } else {
          throw new Error(json.error || 'Gagal memuat menu');
        }
      } catch (err: any) {
        setError(err.message || 'Terjadi kesalahan saat memuat data');
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  // Format currency helper
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Filters
  const categories = ['Semua', 'Makanan', 'Minuman', 'Dessert'];
  
  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'Semua' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && item.isAvailable;
  });

  // Handle Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    try {
      setIsSubmitting(true);
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: tableId,
          items: cart
        })
      });
      
      const result = await response.json();
      if (result.success) {
        setOrderResult(result);
        clearCart();
        setIsMobileCartOpen(false);
      } else {
        alert(result.error || 'Gagal mengirimkan pesanan.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi error koneksi ke server saat memproses checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Offline Database Notification Alert */}
      {isDbMocked && (
        <div style={styles.offlineAlert} className="animate-fade">
          <AlertTriangle size={16} color="#d4af37" />
          <span style={styles.offlineText}>
            <strong>Mode Demo Offline:</strong> Database MongoDB sedang offline. Pesanan Anda akan diproses di memori lokal.
          </span>
        </div>
      )}

      {/* Main Header */}
      <header style={styles.header} className="glass">
        <div className="container" style={styles.headerGrid}>
          <Link href="/" style={styles.btnBack}>
            <ArrowLeft size={20} />
            <span style={styles.btnBackText}>Home</span>
          </Link>
          <div style={styles.tableBadge}>
            <span style={styles.tableBadgeLabel}>Meja</span>
            <span style={styles.tableBadgeNum}>{tableId || tableIdFromUrl}</span>
          </div>
          <button 
            style={styles.cartBtnHeader} 
            onClick={() => setIsMobileCartOpen(true)}
            aria-label="Buka Keranjang"
          >
            <ShoppingBag size={22} color="var(--primary)" />
            {totalItems > 0 && <span style={styles.cartCountBadge}>{totalItems}</span>}
          </button>
        </div>
      </header>

      {/* Hero Welcome section */}
      <section style={styles.heroSection} className="container animate-slide-up">
        <div style={styles.heroBannerContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src="/hero.png" 
            alt="RestoGenZ Gourmet Dining" 
            style={styles.heroBannerImage}
          />
        </div>
        <h2 style={styles.heroTitle}>Sensasi Kuliner <span>RestoGenZ</span></h2>
        <p style={styles.heroSubtitle}>Pilih menu favorit Anda langsung dari meja. Pesanan akan diantar segera.</p>
      </section>

      {/* Main Catalog and Cart Grid */}
      <div className="container" style={styles.contentLayout}>
        {/* Menu Section (Left Side) */}
        <main style={styles.menuSection}>
          {/* Search & Categories sticky container */}
          <div style={styles.filtersBar} className="animate-slide-up">
            <div style={styles.searchBox}>
              <Search size={18} color="var(--muted)" style={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Cari makanan, minuman, dessert..." 
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div style={styles.categoryScroll}>
              {categories.map(cat => (
                <button
                  key={cat}
                  style={{
                    ...styles.categoryTab,
                    backgroundColor: activeCategory === cat ? 'var(--primary)' : 'var(--input-bg)',
                    color: activeCategory === cat ? 'var(--background)' : 'var(--foreground)',
                  }}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Menu items Loader */}
          {loading ? (
            <div style={styles.loaderContainer}>
              <Loader2 className="animate-spin" size={40} color="var(--primary)" />
              <p style={{ marginTop: '12px', color: 'var(--muted)' }}>Memuat menu lezat...</p>
            </div>
          ) : error ? (
            <div style={styles.errorContainer}>
              <AlertTriangle size={40} color="var(--accent)" />
              <p style={{ marginTop: '12px', fontWeight: 600 }}>{error}</p>
            </div>
          ) : filteredMenuItems.length === 0 ? (
            <div style={styles.errorContainer}>
              <p style={{ color: 'var(--muted)' }}>Menu yang Anda cari tidak ditemukan.</p>
            </div>
          ) : (
            <div style={styles.menuGrid}>
              {filteredMenuItems.map(item => {
                const cartItem = cart.find(c => c.id === item.id);
                const quantity = cartItem ? cartItem.quantity : 0;

                return (
                  <div key={item.id} style={styles.menuCard} className="animate-scale">
                    <div style={styles.imageWrapper}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        style={styles.menuImage}
                        loading="lazy"
                      />
                      <span style={styles.itemCategoryBadge}>{item.category}</span>
                    </div>

                    <div style={styles.menuInfo}>
                      <h3 style={styles.menuName}>{item.name}</h3>
                      <p style={styles.menuDesc}>{item.description}</p>
                      
                      <div style={styles.menuFooter}>
                        <span style={styles.menuPrice}>{formatRupiah(item.price)}</span>
                        
                        {quantity === 0 ? (
                          <button 
                            style={styles.btnAdd}
                            onClick={() => addToCart({
                              id: item.id,
                              name: item.name,
                              price: item.price,
                              category: item.category,
                              image: item.image
                            })}
                          >
                            <Plus size={16} />
                            <span>Tambah</span>
                          </button>
                        ) : (
                          <div style={styles.qtyControl}>
                            <button 
                              style={styles.qtyBtn} 
                              onClick={() => updateQuantity(item.id, quantity - 1)}
                            >
                              <Minus size={14} />
                            </button>
                            <span style={styles.qtyNum}>{quantity}</span>
                            <button 
                              style={styles.qtyBtn} 
                              onClick={() => updateQuantity(item.id, quantity + 1)}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* Sticky Sidebar Cart (Desktop Only) */}
        <aside style={styles.sidebarCart}>
          <div style={styles.cartCard}>
            <div style={styles.cartCardHeader}>
              <ShoppingBag size={20} color="var(--primary)" />
              <h3 style={styles.cartCardTitle}>Detail Pesanan</h3>
            </div>

            {cart.length === 0 ? (
              <div style={styles.emptyCartState}>
                <ShoppingBag size={48} color="var(--card-border)" />
                <p style={{ marginTop: '16px', color: 'var(--muted)', fontSize: '14px' }}>
                  Keranjang masih kosong. Pilih menu lezat di sebelah kiri.
                </p>
              </div>
            ) : (
              <>
                <div style={styles.cartList}>
                  {cart.map(item => (
                    <div key={item.id} style={styles.cartItem}>
                      <div style={styles.cartItemDetails}>
                        <span style={styles.cartItemName}>{item.name}</span>
                        <span style={styles.cartItemPrice}>{formatRupiah(item.price)}</span>
                      </div>
                      
                      <div style={styles.cartItemActions}>
                        <div style={styles.qtyControlSmall}>
                          <button 
                            style={styles.qtyBtnSmall} 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus size={10} />
                          </button>
                          <span style={styles.qtyNumSmall}>{item.quantity}</span>
                          <button 
                            style={styles.qtyBtnSmall} 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        <button 
                          style={styles.btnDelete} 
                          onClick={() => updateQuantity(item.id, 0)}
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={styles.cartSummary}>
                  <div style={styles.summaryRow}>
                    <span>Total Item</span>
                    <strong>{totalItems} Porsi</strong>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Total Harga</span>
                    <strong style={styles.grandPrice}>{formatRupiah(totalPrice)}</strong>
                  </div>
                  
                  <button 
                    style={styles.btnCheckout} 
                    onClick={handleCheckout}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>Checkout Pesanan</span>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Floating Bottom Bar (Mobile Only) */}
      {totalItems > 0 && (
        <div style={styles.mobileFloatingBar}>
          <div style={styles.mobileFloatingContent} onClick={() => setIsMobileCartOpen(true)}>
            <div style={styles.mobileFloatingText}>
              <div style={styles.mobileCartSummary}>
                <ShoppingBag size={18} />
                <span>{totalItems} Item</span>
              </div>
              <span style={styles.mobileTotalPrice}>{formatRupiah(totalPrice)}</span>
            </div>
            <button style={styles.mobileCartOpenBtn}>Lihat Keranjang</button>
          </div>
        </div>
      )}

      {/* Mobile Cart Bottom Sheet Modal */}
      {isMobileCartOpen && (
        <div style={styles.modalOverlay} onClick={() => setIsMobileCartOpen(false)}>
          <div style={styles.bottomSheet} onClick={(e) => e.stopPropagation()} className="animate-slide-up">
            <div style={styles.bottomSheetHeader}>
              <h3 style={styles.bottomSheetTitle}>Keranjang Belanja (Meja {tableId})</h3>
              <button style={styles.btnCloseSheet} onClick={() => setIsMobileCartOpen(false)}>Tutup</button>
            </div>

            <div style={styles.bottomSheetScroll}>
              {cart.map(item => (
                <div key={item.id} style={styles.cartItem}>
                  <div style={styles.cartItemDetails}>
                    <span style={styles.cartItemName}>{item.name}</span>
                    <span style={styles.cartItemPrice}>{formatRupiah(item.price)}</span>
                  </div>
                  
                  <div style={styles.cartItemActions}>
                    <div style={styles.qtyControlSmall}>
                      <button 
                        style={styles.qtyBtnSmall} 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus size={10} />
                      </button>
                      <span style={styles.qtyNumSmall}>{item.quantity}</span>
                      <button 
                        style={styles.qtyBtnSmall} 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={10} />
                      </button>
                    </div>
                    <button 
                      style={styles.btnDelete} 
                      onClick={() => updateQuantity(item.id, 0)}
                      aria-label={`Hapus ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.bottomSheetFooter}>
              <div style={styles.summaryRow}>
                <span>Subtotal</span>
                <strong style={styles.grandPrice}>{formatRupiah(totalPrice)}</strong>
              </div>
              <button 
                style={styles.btnCheckout} 
                onClick={handleCheckout}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <span>Konfirmasi Order ({formatRupiah(totalPrice)})</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Success Fullscreen Overlay */}
      {orderResult && (
        <div style={styles.successOverlay}>
          <div style={styles.receiptCard} className="animate-scale">
            <div style={styles.receiptHeader}>
              <div style={styles.successIconWrapper}>
                <Check size={40} color="#ffffff" />
              </div>
              <h3 style={styles.receiptTitle}>Pesanan Dikirim!</h3>
              <p style={styles.receiptSubtitle}>Dapur sedang mempersiapkan hidangan Anda.</p>
            </div>

            <div style={styles.receiptDivider}>
              <div style={styles.receiptDividerCircleLeft} />
              <div style={styles.receiptDividerLine} />
              <div style={styles.receiptDividerCircleRight} />
            </div>

            <div style={styles.receiptBody}>
              <div style={styles.receiptItemRow}>
                <span style={styles.receiptItemLabel}>Nomor Pesanan</span>
                <strong style={styles.receiptItemValue}>{orderResult.orderId}</strong>
              </div>
              <div style={styles.receiptItemRow}>
                <span style={styles.receiptItemLabel}>Nomor Meja</span>
                <strong style={styles.receiptItemValue}>Meja {tableId}</strong>
              </div>
              <div style={styles.receiptItemRow}>
                <span style={styles.receiptItemLabel}>Waktu</span>
                <span style={styles.receiptItemValue}>
                  <Clock size={12} style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }} />
                  {new Date(orderResult.data.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                </span>
              </div>

              <div style={styles.receiptTableWrapper}>
                <h4 style={styles.receiptTableTitle}>Detail Item</h4>
                {orderResult.data.items.map((item: any, i: number) => (
                  <div key={i} style={styles.receiptTableItem}>
                    <span>{item.name} <strong style={{ color: 'var(--muted)' }}>x{item.quantity}</strong></span>
                    <span>{formatRupiah(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div style={styles.receiptDividerLine} />

              <div style={{ ...styles.receiptItemRow, marginTop: '16px' }}>
                <span style={{ fontWeight: 600 }}>Total Pembayaran</span>
                <strong style={{ fontSize: '18px', color: 'var(--primary)' }}>{formatRupiah(orderResult.data.totalPrice)}</strong>
              </div>

              {orderResult.isMocked && (
                <div style={styles.receiptWarning}>
                  <AlertTriangle size={14} color="#b8932c" />
                  <span>MongoDB Atlas Offline: Transaksi ini disimulasikan secara lokal di browser Anda.</span>
                </div>
              )}
            </div>

            <div style={styles.receiptFooter}>
              <button 
                style={styles.receiptCloseBtn} 
                onClick={() => setOrderResult(null)}
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Styling Object for Vanilla CSS Elements
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--background)',
    paddingBottom: '80px',
  },
  offlineAlert: {
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
    padding: '10px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    justifyContent: 'center',
  },
  offlineText: {
    fontSize: '13px',
    color: 'var(--foreground)',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    padding: '14px 0',
  },
  headerGrid: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnBack: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--muted)',
    transition: 'var(--transition-fast)',
  },
  btnBackText: {
    display: 'inline-block',
  },
  tableBadge: {
    backgroundColor: 'var(--primary)',
    color: '#000000',
    padding: '6px 16px',
    borderRadius: '100px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: 800,
    fontSize: '14px',
    boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)',
  },
  tableBadgeLabel: {
    textTransform: 'uppercase',
    fontSize: '10px',
    opacity: 0.8,
    letterSpacing: '0.5px',
  },
  tableBadgeNum: {
    fontSize: '16px',
  },
  cartBtnHeader: {
    position: 'relative',
    backgroundColor: 'var(--input-bg)',
    width: '42px',
    height: '42px',
    borderRadius: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-fast)',
  },
  cartCountBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: 'var(--accent)',
    color: '#ffffff',
    fontSize: '10px',
    fontWeight: 700,
    width: '18px',
    height: '18px',
    borderRadius: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
  },
  heroSection: {
    textAlign: 'center',
    padding: '40px 20px 20px 20px',
  },
  heroBannerContainer: {
    width: '100%',
    height: '240px',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    marginBottom: '24px',
    boxShadow: '0 8px 30px var(--shadow)',
    border: '1px solid var(--card-border)',
  },
  heroBannerImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  heroTitle: {
    fontSize: '32px',
    fontWeight: 800,
    letterSpacing: '-0.5px',
    marginBottom: '8px',
  },
  heroSubtitle: {
    color: 'var(--muted)',
    fontSize: '15px',
  },
  contentLayout: {
    display: 'flex',
    gap: '30px',
    marginTop: '30px',
    alignItems: 'flex-start',
  },
  menuSection: {
    flex: 1,
    minWidth: 0, // prevents grid blowout
  },
  filtersBar: {
    position: 'sticky',
    top: '80px',
    zIndex: 90,
    backgroundColor: 'var(--background)',
    paddingBottom: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  searchBox: {
    position: 'relative',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  searchInput: {
    width: '100%',
    backgroundColor: 'var(--card-bg)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 16px 14px 46px',
    fontSize: '14px',
    color: 'var(--foreground)',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.01)',
    transition: 'var(--transition)',
  },
  categoryScroll: {
    display: 'flex',
    gap: '10px',
    overflowX: 'auto',
    paddingBottom: '4px',
    msOverflowStyle: 'none',
    scrollbarWidth: 'none',
  },
  categoryTab: {
    padding: '10px 20px',
    borderRadius: '100px',
    fontSize: '14px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    transition: 'var(--transition-fast)',
    boxShadow: '0 2px 10px var(--shadow)',
  },
  loaderContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 0',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 0',
    textAlign: 'center',
  },
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
  },
  menuCard: {
    backgroundColor: 'var(--card-bg)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--card-border)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 15px var(--shadow)',
    transition: 'var(--transition)',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    paddingBottom: '60%', // 5:3 Aspect Ratio
    backgroundColor: 'var(--input-bg)',
  },
  menuImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'var(--transition)',
  },
  itemCategoryBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: 600,
    padding: '3px 8px',
    borderRadius: '6px',
    backdropFilter: 'blur(4px)',
  },
  menuInfo: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  menuName: {
    fontSize: '16px',
    fontWeight: 700,
    marginBottom: '6px',
  },
  menuDesc: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.4',
    marginBottom: '16px',
    flex: 1,
  },
  menuFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  menuPrice: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--foreground)',
  },
  btnAdd: {
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
    fontWeight: 700,
    fontSize: '13px',
    padding: '8px 16px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    transition: 'var(--transition-fast)',
  },
  qtyControl: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--input-bg)',
    borderRadius: '8px',
    border: '1px solid var(--card-border)',
    overflow: 'hidden',
  },
  qtyBtn: {
    padding: '8px 10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    transition: 'var(--transition-fast)',
  },
  qtyNum: {
    fontSize: '13px',
    fontWeight: 700,
    width: '24px',
    textAlign: 'center',
  },
  sidebarCart: {
    width: '360px',
    position: 'sticky',
    top: '94px',
    alignSelf: 'flex-start',
  },
  cartCard: {
    backgroundColor: 'var(--card-bg)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--card-border)',
    padding: '24px',
    boxShadow: '0 10px 30px var(--shadow)',
    maxHeight: 'calc(100vh - 120px)',
    display: 'flex',
    flexDirection: 'column',
  },
  cartCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    borderBottom: '1px solid var(--card-border)',
    paddingBottom: '16px',
    marginBottom: '16px',
  },
  cartCardTitle: {
    fontSize: '18px',
    fontWeight: 700,
  },
  emptyCartState: {
    padding: '40px 0',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  cartList: {
    overflowY: 'auto',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    paddingRight: '4px',
    marginBottom: '16px',
  },
  cartItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '12px',
    borderBottom: '1px solid var(--card-border)',
  },
  cartItemDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: 1,
    paddingRight: '12px',
  },
  cartItemName: {
    fontSize: '14px',
    fontWeight: 600,
  },
  cartItemPrice: {
    fontSize: '13px',
    color: 'var(--muted)',
  },
  cartItemActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  qtyControlSmall: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--input-bg)',
    borderRadius: '6px',
    border: '1px solid var(--card-border)',
  },
  qtyBtnSmall: {
    padding: '6px 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNumSmall: {
    fontSize: '12px',
    fontWeight: 700,
    width: '18px',
    textAlign: 'center',
  },
  btnDelete: {
    color: 'var(--muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-fast)',
  },
  cartSummary: {
    borderTop: '1px solid var(--card-border)',
    paddingTop: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
  },
  grandPrice: {
    fontSize: '18px',
    fontWeight: 800,
    color: 'var(--primary)',
  },
  btnCheckout: {
    width: '100%',
    backgroundColor: 'var(--primary)',
    color: '#000000',
    fontWeight: 700,
    padding: '14px 0',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'var(--transition)',
    boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)',
  },
  mobileFloatingBar: {
    position: 'fixed',
    bottom: '20px',
    left: '20px',
    right: '20px',
    zIndex: 95,
  },
  mobileFloatingContent: {
    backgroundColor: 'var(--foreground)',
    color: 'var(--background)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
    cursor: 'pointer',
  },
  mobileFloatingText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  mobileCartSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    opacity: 0.8,
  },
  mobileTotalPrice: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--primary)',
  },
  mobileCartOpenBtn: {
    fontSize: '13px',
    fontWeight: 700,
    color: 'var(--primary)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'flex-end',
  },
  bottomSheet: {
    width: '100%',
    backgroundColor: 'var(--card-bg)',
    borderTopLeftRadius: 'var(--radius-lg)',
    borderTopRightRadius: 'var(--radius-lg)',
    padding: '24px',
    boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
  },
  bottomSheetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--card-border)',
    paddingBottom: '14px',
    marginBottom: '16px',
  },
  bottomSheetTitle: {
    fontSize: '16px',
    fontWeight: 700,
  },
  btnCloseSheet: {
    color: 'var(--accent)',
    fontWeight: 600,
    fontSize: '14px',
  },
  bottomSheetScroll: {
    overflowY: 'auto',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: '16px',
  },
  bottomSheetFooter: {
    borderTop: '1px solid var(--card-border)',
    paddingTop: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  successOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    zIndex: 300,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    overflowY: 'auto',
  },
  receiptCard: {
    backgroundColor: '#ffffff', // classic clean paper white receipt
    color: '#1c1a17',
    borderRadius: 'var(--radius-lg)',
    width: '100%',
    maxWidth: '440px',
    padding: '30px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
    position: 'relative',
  },
  receiptHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: '20px',
  },
  successIconWrapper: {
    width: '64px',
    height: '64px',
    borderRadius: '50px',
    backgroundColor: '#10b981', // emerald green
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)',
  },
  receiptTitle: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#111827',
  },
  receiptSubtitle: {
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '4px',
  },
  receiptDivider: {
    height: '20px',
    position: 'relative',
    margin: '10px -30px 20px -30px',
    display: 'flex',
    alignItems: 'center',
  },
  receiptDividerCircleLeft: {
    width: '20px',
    height: '20px',
    borderRadius: '50px',
    backgroundColor: 'rgba(0, 0, 0, 0.8)', // matches overlay
    position: 'absolute',
    left: '-10px',
  },
  receiptDividerCircleRight: {
    width: '20px',
    height: '20px',
    borderRadius: '50px',
    backgroundColor: 'rgba(0, 0, 0, 0.8)', // matches overlay
    position: 'absolute',
    right: '-10px',
  },
  receiptDividerLine: {
    width: '100%',
    borderTop: '2px dashed #e5e7eb',
  },
  receiptBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  receiptItemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
  },
  receiptItemLabel: {
    color: '#6b7280',
  },
  receiptItemValue: {
    fontWeight: 600,
    color: '#111827',
  },
  receiptTableWrapper: {
    marginTop: '16px',
    borderTop: '1px solid #f3f4f6',
    paddingTop: '16px',
  },
  receiptTableTitle: {
    fontSize: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    color: '#9ca3af',
    marginBottom: '10px',
  },
  receiptTableItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    padding: '4px 0',
  },
  receiptWarning: {
    marginTop: '16px',
    backgroundColor: '#fffbeb',
    border: '1px solid #fef3c7',
    borderRadius: '8px',
    padding: '10px 12px',
    display: 'flex',
    gap: '8px',
    fontSize: '11px',
    color: '#b8932c',
    lineHeight: '1.4',
  },
  receiptFooter: {
    marginTop: '30px',
  },
  receiptCloseBtn: {
    width: '100%',
    backgroundColor: '#111827',
    color: '#ffffff',
    fontWeight: 700,
    padding: '14px 0',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    transition: 'var(--transition)',
  },
};
