import { useMemo, useState } from 'react'

function AmazonStylePage({
  user,
  shopList,
  products,
  selectedShopEmail,
  cart,
  totalItems,
  onShopChange,
  addToCart,
  deleteFromCart,
  onLogout,
}) {
  const [activeCategory, setActiveCategory] = useState('All')
  const PAGE_CATEGORIES = ['All', 'Electronics', 'Cosmetics']

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty * item.price, 0).toFixed(2),
    [cart]
  )

  const userLabel = user?.name || user?.email

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'All') return products
    return products.filter(
      (product) => (product.category || '').toLowerCase() === activeCategory.toLowerCase()
    )
  }, [activeCategory, products])

  return (
    <div className="amazon-page">
      <header className="amz-topbar">
        <div className="amz-logo-wrap">
          <span className="amz-dot" />
          <div>
            <p className="amz-deliver">Welcome {userLabel}</p>
            <p className="amz-name">AMZON STORE</p>
          </div>
        </div>

        <div className="amz-search-wrap">
          <select aria-label="Category" defaultValue="All">
            <option>All</option>
            <option>Electronics</option>
            <option>Cosmetics</option>
            <option>Home</option>
          </select>
          <input placeholder="Search products" aria-label="Search products" />
          <button type="button">Search</button>
        </div>

        <div className="amz-cart-pill">Cart ({totalItems})</div>

        <button className="amz-account-btn" type="button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="amz-hero">
        <p className="amz-hero-text">Fast delivery · Daily deals · Trusted quality</p>
      </section>

      <main className="amz-main">
        <section className="amz-products-area">
          <div className="amz-section-title-row">
            <h1>Client Shop View</h1>
            {shopList.length > 0 ? (
              <select
                value={selectedShopEmail}
                onChange={(event) => onShopChange(event.target.value)}
                className="shop-selector"
                aria-label="Choose shop"
              >
                {shopList.map((seller) => (
                  <option key={seller.email} value={seller.email}>
                    {seller.shopName || seller.name}
                  </option>
                ))}
              </select>
            ) : (
              <span>No shop accounts available</span>
            )}
          </div>

          <div className="page-tabs" role="tablist" aria-label="Browse product categories">
            {PAGE_CATEGORIES.map((category) => (
              <button
                type="button"
                key={category}
                className={`page-tab ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {!selectedShopEmail || visibleProducts.length === 0 ? (
            <p className="amz-empty">No products available for this section.</p>
          ) : (
            <div className="amz-grid">
              {visibleProducts.map((product) => (
                <article className="amz-card" key={product.id}>
                  <span className="amz-badge">{product.tag}</span>
                  <h2>{product.name}</h2>
                  <p className="amz-cat">{product.category}</p>
                  <p className="amz-desc">{product.desc}</p>
                  <p className="amz-price">₹{product.price.toFixed(2)}</p>
                  <button
                    type="button"
                    className="amz-btn"
                    onClick={() => addToCart(product.id)}
                  >
                    Add to Cart
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="amz-cart">
          <h2>Your Cart</h2>
          <p className="amz-sub">{cart.length} product(s) saved</p>

          {cart.length === 0 ? (
            <p className="amz-empty">Your cart is empty.</p>
          ) : (
            <ul>
              {cart.map((item) => (
                <li className="amz-cart-item" key={item.id}>
                  <div>
                    <p className="amz-item-name">{item.name}</p>
                    <p className="amz-item-qty">Qty: {item.qty}</p>
                  </div>
                  <div className="amz-item-right">
                    <p>₹{(item.price * item.qty).toFixed(2)}</p>
                    <button
                      type="button"
                      className="amz-btn danger"
                      onClick={() => deleteFromCart(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="amz-total">
            <p>Subtotal</p>
            <p>₹{totalPrice}</p>
          </div>
        </aside>
      </main>
    </div>
  )
}

export default AmazonStylePage
