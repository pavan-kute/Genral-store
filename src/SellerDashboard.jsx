import { useMemo, useState } from 'react'

const CATEGORY_OPTIONS = ['Electronics', 'Cosmetics']

function SellerDashboard({ user, products, onAddProduct, onDeleteProduct, onLogout }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const [form, setForm] = useState({
    name: '',
    desc: '',
    price: '',
    category: 'Electronics',
    tag: '',
  })
  const [message, setMessage] = useState('')

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'All') return products
    return products.filter((product) =>
      (product.category || '').toLowerCase() === activeCategory.toLowerCase()
    )
  }, [products, activeCategory])

  const total = useMemo(
    () => (products || []).reduce((sum, item) => sum + item.price, 0),
    [products]
  )

  const shopTitle = user.shopName || `${user.name}'s Shop`

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = onAddProduct({
      ...form,
      sellerEmail: user.email,
    })
    if (result?.ok) {
      setForm({
        name: '',
        desc: '',
        price: '',
        category: 'Electronics',
        tag: '',
      })
      setMessage('Product added.')
      return
    }
    setMessage(result?.message || 'Could not add product.')
  }

  return (
    <main className="seller-shell">
      <header className="seller-topbar">
        <div>
          <p className="seller-subtitle">Seller Login</p>
          <h1>{shopTitle}</h1>
        </div>
        <button className="amz-account-btn" type="button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <section className="seller-layout">
        <form className="seller-card" onSubmit={handleSubmit}>
          <h2>Add Product</h2>
          <label>Product name</label>
          <input name="name" value={form.name} onChange={handleChange} required />

          <label>Description</label>
          <textarea
            name="desc"
            value={form.desc}
            onChange={handleChange}
            required
            rows="3"
          />

          <label>Price</label>
          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />

          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORY_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label>Tag</label>
          <input
            name="tag"
            value={form.tag}
            onChange={handleChange}
            placeholder="Prime, New, Deal"
          />

          {message && <p className="auth-message">{message}</p>}

          <button className="auth-btn" type="submit">
            Add Product
          </button>
        </form>

        <section className="seller-products">
          <div className="seller-product-title-row">
            <h2>Products in your shop</h2>
            <span>{products.length} item(s)</span>
          </div>

          <div className="page-tabs" role="tablist" aria-label="Product category tabs">
            <button
              type="button"
              className={`page-tab ${activeCategory === 'All' ? 'active' : ''}`}
              onClick={() => setActiveCategory('All')}
            >
              All
            </button>
            {CATEGORY_OPTIONS.map((category) => (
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

          {visibleProducts.length === 0 ? (
            <p className="amz-empty">No products in this section.</p>
          ) : (
            <ul className="seller-list">
              {visibleProducts.map((product) => (
                <li className="amz-cart-item" key={product.id}>
                  <div>
                    <p className="amz-item-name">{product.name}</p>
                    <p className="amz-item-qty">
                      ₹{product.price.toFixed(2)} · {product.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="amz-btn danger"
                    onClick={() => onDeleteProduct(product.id, user.email)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="seller-stats">
            <p>Products total value</p>
            <strong>₹{total.toFixed(2)}</strong>
          </div>
        </section>
      </section>
    </main>
  )
}

export default SellerDashboard
