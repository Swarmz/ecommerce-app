import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import debounce from 'lodash/debounce';
import { 
  Search, Package, ShoppingCart, Filter, ArrowUpDown, 
  User as UserIcon, LogOut, MapPin, ShoppingBag, X, Plus, Minus, Trash2, ArrowLeft, ArrowRight, CheckCircle 
} from 'lucide-react';
import type { Product, Category, User, CartItem } from './types';
import './App.css';

const API_BASE_URL = 'http://127.0.0.1:3001/api/v1';

type View = 'shop' | 'confirm' | 'checkout' | 'success';

const FALLBACK_IMAGE = "https://placehold.co/400x300/e2e8f0/64748b?text=No+Image";

function ProductImage({ src, alt }: { src?: string, alt: string }) {
  const [currentSrc, setCurrentSrc] = useState(src || FALLBACK_IMAGE);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || FALLBACK_IMAGE);
    setHasError(false);
  }, [src]);

  const handleError = () => {
    if (!hasError) {
      setCurrentSrc(FALLBACK_IMAGE);
      setHasError(true);
    }
  };

  return (
    <div className="product-image-container">
      <img 
        src={currentSrc} 
        alt={alt} 
        className="product-image" 
        onError={handleError}
        style={{ opacity: hasError ? 0.7 : 1 }}
      />
    </div>
  );
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('shop');

  // User State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authAddress, setAuthAddress] = useState('');
  const [authError, setAuthError] = useState('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Filter & Sort State (Initial sync from URL)
  const initialParams = new URLSearchParams(window.location.search);
  const [searchQuery, setSearchQuery] = useState(initialParams.get('q') || '');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(initialParams.get('q') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialParams.get('category_id') || '');
  const [minPrice, setMinPrice] = useState(initialParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(initialParams.get('max_price') || '');
  const [inStockOnly, setInStockOnly] = useState(initialParams.get('in_stock') === 'true');
  const [sortBy, setSortBy] = useState(initialParams.get('sort_by') || 'name');
  const [order, setOrder] = useState(initialParams.get('order') || 'asc');

  // Checkout Form State
  const [checkoutEmail, setCheckoutEmail] = useState(currentUser?.email || '');
  const [checkoutAddress, setCheckoutAddress] = useState(currentUser?.address || '');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Save changes to localStorage
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { 
    if (currentUser) {
      localStorage.setItem('user', JSON.stringify(currentUser));
      setCheckoutEmail(currentUser.email);
      setCheckoutAddress(currentUser.address);
    } else {
      localStorage.removeItem('user');
    }
  }, [currentUser]);

  // Load categories once
  useEffect(() => {
    axios.get(`${API_BASE_URL}/categories`)
      .then(res => setCategories(res.data))
      .catch(err => console.error('Error loading categories:', err));
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Products & Sync URL
  useEffect(() => {
    if (view !== 'shop') return;

    const params = new URLSearchParams();
    if (debouncedSearchQuery) params.append('q', debouncedSearchQuery);
    if (selectedCategoryId) params.append('category_id', selectedCategoryId);
    if (minPrice) params.append('min_price', minPrice);
    if (maxPrice) params.append('max_price', maxPrice);
    if (inStockOnly) params.append('in_stock', 'true');
    params.append('sort_by', sortBy);
    params.append('order', order);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({ path: newUrl }, '', newUrl);

    setLoading(true);
    axios.get(`${API_BASE_URL}/products?${params.toString()}`)
      .then(res => setProducts(res.data))
      .catch(err => {
        console.error('Fetch error:', err);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [debouncedSearchQuery, selectedCategoryId, minPrice, maxPrice, inStockOnly, sortBy, order, view]);

  // Handlers
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const url = isRegistering ? `${API_BASE_URL}/users` : `${API_BASE_URL}/login`;
      const data = isRegistering 
        ? { user: { email: authEmail, password: authPassword, address: authAddress } }
        : { email: authEmail, password: authPassword };
      
      const response = await axios.post(url, data);
      setCurrentUser(response.data.user);
      setShowAuthForm(false);
      setAuthEmail(''); setAuthPassword(''); setAuthAddress('');
    } catch (err: any) {
      setAuthError(err.response?.data?.error || err.response?.data?.errors?.join(', ') || 'Authentication failed');
    }
  };

  const handleLogout = () => setCurrentUser(null);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) return { ...item, quantity: Math.max(0, item.quantity + delta) };
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartTotal = cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setView('success');
    setCart([]);
  };

  // View Components
  const renderShop = () => (
    <div className="main-layout">
      <aside className="sidebar">
        <div className="filter-section">
          <div className="filter-group">
            <h3>Categories</h3>
            <div className="category-list">
              <label className="category-item">
                <input type="radio" name="category" value="" checked={selectedCategoryId === ''} onChange={e => setSelectedCategoryId(e.target.value)} />
                All Categories
              </label>
              {categories.map(cat => (
                <label key={cat.id} className="category-item">
                  <input type="radio" name="category" value={cat.id} checked={selectedCategoryId === cat.id.toString()} onChange={e => setSelectedCategoryId(e.target.value)} />
                  {cat.name}
                </label>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <h3>Price Range</h3>
            <div className="price-inputs">
              <div><span>Min:</span> <input type="number" value={minPrice} onChange={e => setMinPrice(e.target.value)} /></div>
              <div><span>Max:</span> <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} /></div>
            </div>
          </div>
          <div className="filter-group">
            <h3>Availability</h3>
            <label className="category-item">
              <input type="checkbox" checked={inStockOnly} onChange={e => setInStockOnly(e.target.checked)} />
              In Stock Only
            </label>
          </div>
        </div>
      </aside>

      <main className="content">
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input type="text" className="search-input" placeholder="Search products..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>

        <div className="sort-container">
          <span style={{color: 'var(--text-light)', fontSize: '14px'}}>{products.length} products found</span>
          <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <ArrowUpDown size={16} />
            <select className="search-input" style={{padding: '5px', width: 'auto'}} value={`${sortBy}-${order}`} onChange={e => { const [s, o] = e.target.value.split('-'); setSortBy(s); setOrder(o); }}>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="price-desc">Price (High to Low)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <ProductImage src={product.image_url} alt={product.name} />
                <h2 className="product-name">{product.name}</h2>
                <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>
                <p className="product-description">{product.description}</p>
                <div className="category-tag-list">
                  {product.categories?.map(cat => <span key={cat.id} className="category-tag">{cat.name}</span>)}
                </div>
                <div className="product-meta">
                  <span className={`stock-badge ${product.stock_count < 5 ? 'low' : ''}`} style={{fontSize: '12px', color: product.stock_count < 5 ? 'var(--accent)' : 'var(--text-light)'}}>
                    <Package size={12} style={{marginRight: '0.25rem'}} />
                    {product.stock_count} in stock
                  </span>
                </div>
                <button className="btn-add-cart" onClick={() => addToCart(product)}>
                  <ShoppingCart size={16} /> Add to Cart
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">No products found matching your criteria.</div>
        )}
      </main>
    </div>
  );

  const renderConfirm = () => (
    <div className="view-container">
      <button className="btn-back" onClick={() => setView('shop')} style={{marginBottom: '2rem'}}><ArrowLeft size={16} /> Back to Shopping</button>
      <h2>Confirm Your Order</h2>
      <p style={{color: 'var(--text-light)', marginBottom: '2rem'}}>Please review your items before proceeding to payment.</p>
      <table className="confirmation-table">
        <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th></tr></thead>
        <tbody>
          {cart.map(item => (
            <tr key={item.product.id}>
              <td><div style={{fontWeight: 700, color: 'var(--primary)'}}>{item.product.name}</div><div style={{fontSize: '0.85rem', color: 'var(--text-light)'}}>{item.product.description.substring(0, 80)}...</div></td>
              <td>${parseFloat(item.product.price).toFixed(2)}</td>
              <td>{item.quantity}</td>
              <td style={{fontWeight: 700, color: 'var(--primary)'}}>${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '2rem'}}>
        <div style={{textAlign: 'right'}}><div style={{color: 'var(--text-light)', fontSize: '0.875rem'}}>Total Amount</div><div style={{fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)'}}>${cartTotal.toFixed(2)}</div></div>
        <button className="btn-primary" style={{padding: '15px 30px', fontSize: '16px'}} onClick={() => setView('checkout')}>Continue to Payment <ArrowRight size={18} /></button>
      </div>
    </div>
  );

  const renderCheckout = () => (
    <div className="view-container">
      <button className="btn-back" onClick={() => setView('confirm')} style={{marginBottom: '2rem'}}><ArrowLeft size={16} /> Back to Confirmation</button>
      <div className="checkout-grid">
        <form onSubmit={handlePlaceOrder}>
          <div className="checkout-section">
            <h3 style={{marginTop: 0}}><MapPin size={20} style={{verticalAlign: 'bottom', marginRight: '0.5rem'}} /> Shipping Information</h3>
            <div className="auth-form" style={{marginTop: '1.5rem'}}>
              <input type="email" placeholder="Email Address" value={checkoutEmail} onChange={e => setCheckoutEmail(e.target.value)} required />
              <textarea placeholder="Shipping Address" value={checkoutAddress} onChange={e => setCheckoutAddress(e.target.value)} required rows={3} />
            </div>
          </div>
          <div className="checkout-section">
            <h3 style={{marginTop: 0}}><UserIcon size={20} style={{verticalAlign: 'bottom', marginRight: '0.5rem'}} /> Payment Details</h3>
            <div className="auth-form" style={{marginTop: '1.5rem'}}>
              <input type="text" placeholder="Name on Card" value={cardName} onChange={e => setCardName(e.target.value)} required />
              <input type="text" placeholder="Card Number" maxLength={16} value={cardNumber} onChange={e => setCardNumber(e.target.value)} required />
              <div style={{display: 'flex', gap: '1rem'}}>
                <input type="text" placeholder="MM/YY" maxLength={5} value={cardExpiry} onChange={e => setCardExpiry(e.target.value)} required />
                <input type="text" placeholder="CVV" maxLength={3} value={cardCvv} onChange={e => setCardCvv(e.target.value)} required />
              </div>
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{width: '100%', padding: '1.25rem', fontSize: '1.25rem', backgroundColor: 'var(--secondary)'}}>Place Order (${cartTotal.toFixed(2)})</button>
        </form>
        <aside className="order-summary-sidebar">
          <h3 style={{marginTop: 0}}>Order Summary</h3>
          <div style={{marginTop: '1.5rem'}}>
            {cart.map(item => (
              <div key={item.product.id} className="summary-item" style={{marginBottom: '1rem'}}>
                <div style={{fontWeight: 600}}>{item.quantity}x {item.product.name}</div>
                <div style={{color: 'var(--text-light)', fontSize: '0.9rem'}}>${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</div>
              </div>
            ))}
            <div style={{borderTop: '1px solid #fde68a', marginTop: '1.5rem', paddingTop: '1.5rem'}} className="summary-item">
              <span style={{fontSize: '1.1rem', fontWeight: 700}}>Total</span>
              <span style={{fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)'}}>${cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="success-view">
      <CheckCircle size={80} color="#10b981" style={{marginBottom: '2rem'}} />
      <h2 style={{fontSize: '36px', color: 'var(--primary)'}}>Success!</h2>
      <p style={{color: 'var(--text-light)', marginBottom: '3rem', fontSize: '1.2rem', maxWidth: '500px', margin: '0 auto 3rem'}}>Your order #ESHOP-{Math.floor(Math.random() * 900000) + 100000} has been placed and is being prepared for shipping.</p>
      <button className="btn-primary" style={{padding: '15px 40px'}} onClick={() => setView('shop')}>Return to Shop</button>
    </div>
  );

  return (
    <div className="app-container">
      {isCartOpen && <div className="overlay" onClick={() => setIsCartOpen(false)} />}
      <div className="header-actions">
        {view === 'shop' ? (
          <>
            {currentUser ? (
              <div className="user-info">
                <UserIcon size={16} /> <span style={{fontWeight: 600}}>{currentUser.email}</span> <span style={{color: 'var(--border)'}}>|</span> <MapPin size={16} /> <span>{currentUser.address}</span>
                <button className="btn-secondary" style={{padding: '5px 10px'}} onClick={handleLogout}><LogOut size={14} /></button>
              </div>
            ) : (
              <button className="btn-secondary" onClick={() => setShowAuthForm(!showAuthForm)}><UserIcon size={14} /> Login / Register</button>
            )}
            <button className="btn-secondary" style={{position: 'relative', padding: '8px 20px', border: '2px solid var(--primary)', color: 'var(--primary)'}} onClick={() => setIsCartOpen(true)}>
              <ShoppingCart size={18} /> <b style={{marginLeft: '5px'}}>Cart</b>
              {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
            </button>
          </>
        ) : (
          <button className="btn-secondary" onClick={() => setView('shop')}><ArrowLeft size={14} /> Back to Shop</button>
        )}
      </div>

      <header><h1><ShoppingBag size={32} /> E-Shop</h1><p>Premium Electronics & Lifestyle Store</p></header>

      {isCartOpen && (
        <div className="cart-drawer">
          <div className="cart-header"><h3>Shopping Cart</h3><button className="btn-secondary" style={{padding: '5px', borderRadius: '50%'}} onClick={() => setIsCartOpen(false)}><X size={20} /></button></div>
          <div className="cart-items">
            {cart.length === 0 ? (
              <div style={{textAlign: 'center', color: 'var(--text-light)', marginTop: '4rem'}}><ShoppingCart size={48} style={{opacity: 0.2, marginBottom: '1rem'}} /><p>Your cart is empty.</p></div>
            ) : (
              cart.map(item => (
                <div key={item.product.id} className="cart-item">
                  <div style={{flexGrow: 1}}><div style={{fontWeight: 700, marginBottom: '5px', color: 'var(--primary)'}}>{item.product.name}</div><div className="quantity-controls"><button className="btn-secondary" style={{padding: '2px 6px'}} onClick={() => updateQuantity(item.product.id, -1)}>{item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button><span style={{fontWeight: 700, minWidth: '20px', textAlign: 'center'}}>{item.quantity}</span><button className="btn-secondary" style={{padding: '2px 6px'}} onClick={() => updateQuantity(item.product.id, 1)}><Plus size={12} /></button></div></div>
                  <div style={{fontWeight: 800, color: 'var(--primary)', marginLeft: '1rem'}}>${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</div>
                </div>
              ))
            )}
          </div>
          {cart.length > 0 && (
            <div style={{borderTop: '2px solid var(--bg)', paddingTop: '20px'}}><div className="cart-total"><span style={{fontSize: '14px', color: 'var(--text-light)', fontWeight: 400}}>Subtotal</span><div>${cartTotal.toFixed(2)}</div></div><button className="btn-primary" style={{width: '100%', padding: '15px', fontSize: '16px'}} onClick={() => { setIsCartOpen(false); setView('confirm'); }}>Checkout Now</button></div>
          )}
        </div>
      )}

      {showAuthForm && !currentUser && (
        <div className="auth-container">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}><h2 style={{margin: 0}}>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2><button className="btn-secondary" style={{padding: '5px', borderRadius: '50%'}} onClick={() => setShowAuthForm(false)}><X size={18} /></button></div>
          <form className="auth-form" onSubmit={handleAuth}>
            <input type="email" placeholder="Email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={authPassword} onChange={e => setAuthPassword(e.target.value)} required />
            {isRegistering && <textarea placeholder="Shipping Address" value={authAddress} onChange={e => setAuthAddress(e.target.value)} required />}
            {authError && <div style={{color: 'var(--accent)', fontSize: '0.875rem', marginBottom: '1rem', fontWeight: 600}}>{authError}</div>}
            <button type="submit" className="btn-primary" style={{width: '100%', padding: '12px'}}>{isRegistering ? 'Sign Up' : 'Log In'}</button>
          </form>
          <div className="auth-toggle" style={{textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-light)'}}>{isRegistering ? 'Already have an account?' : "Don't have an account?"} <button style={{background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, padding: 0, textDecoration: 'underline'}} onClick={() => { setIsRegistering(!isRegistering); setAuthError(''); }}>{isRegistering ? 'Log In' : 'Sign Up'}</button></div>
        </div>
      )}

      {view === 'shop' && renderShop()}
      {view === 'confirm' && renderConfirm()}
      {view === 'checkout' && renderCheckout()}
      {view === 'success' && renderSuccess()}
    </div>
  );
}

export default App;
