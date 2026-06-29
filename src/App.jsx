import { useEffect, useMemo, useState } from 'react'
import AmazonStylePage from './AmazonStylePage'
import SellerDashboard from './SellerDashboard'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'
import './App.css'

const USERS_KEY = 'amz_users_v1'
const SESSION_KEY = 'amz_session_v1'
const CART_KEY_PREFIX = 'amz_cart_'
const PRODUCTS_KEY = 'amz_products_v1'

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || []
  } catch {
    return []
  }
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null
  } catch {
    return null
  }
}

function loadProducts() {
  try {
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || {}
  } catch {
    return {}
  }
}

function loadCartForClient(clientEmail, shopEmail) {
  if (!clientEmail || !shopEmail) return []
  try {
    return JSON.parse(localStorage.getItem(`${CART_KEY_PREFIX}${clientEmail}_shop_${shopEmail}`)) || []
  } catch {
    return []
  }
}

function App() {
  const initialSession = loadSession()
  const initialUsers = loadUsers()
  const initialSellers = initialUsers.filter((user) => user.role === 'seller')

  const [users, setUsers] = useState(() => initialUsers)
  const [productsBySeller, setProductsBySeller] = useState(() => loadProducts())
  const [currentUser, setCurrentUser] = useState(() => initialSession)
  const [screen, setScreen] = useState(() =>
    initialSession
      ? (initialSession.role === 'seller' ? 'seller' : 'client')
      : 'login'
  )
  const [selectedShopEmail, setSelectedShopEmail] = useState(() =>
    initialSession?.role === 'client' ? initialSellers[0]?.email || '' : ''
  )
  const [cart, setCart] = useState(() => {
    if (!initialSession || initialSession.role !== 'client') return []
    const firstShop = initialSellers[0]?.email
    return firstShop ? loadCartForClient(initialSession.email, firstShop) : []
  })

  const sellerAccounts = useMemo(() => users.filter((user) => user.role === 'seller'), [users])

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(productsBySeller))
  }, [productsBySeller])

  useEffect(() => {
    if (!currentUser) {
      localStorage.removeItem(SESSION_KEY)
      return
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser))

    if (currentUser.role === 'client' && selectedShopEmail) {
      localStorage.setItem(
        `${CART_KEY_PREFIX}${currentUser.email}_shop_${selectedShopEmail}`,
        JSON.stringify(cart)
      )
    }
  }, [cart, currentUser, selectedShopEmail])

  const handleLogin = ({ email, password }) => {
    const emailValue = email.trim().toLowerCase()
    const account = users.find((user) => user.email.toLowerCase() === emailValue)

    if (!account) {
      return { ok: false, message: 'Account not found. Create one first.' }
    }

    if (account.password !== password) {
      return { ok: false, message: 'Incorrect password.' }
    }

    setCurrentUser(account)
    localStorage.setItem(SESSION_KEY, JSON.stringify(account))

    if (account.role === 'seller') {
      setScreen('seller')
      setSelectedShopEmail('')
      setCart([])
      return { ok: true }
    }

    const shop = sellerAccounts[0]?.email || ''
    setSelectedShopEmail(shop)
    setCart(shop ? loadCartForClient(account.email, shop) : [])
    setScreen('client')
    return { ok: true }
  }

  const handleRegister = ({
    email,
    name,
    password,
    confirmPassword,
    role,
    shopName,
  }) => {
    const emailValue = email.trim().toLowerCase()

    if (!name.trim() || !emailValue || !password || !role) {
      return { ok: false, message: 'All fields are required.' }
    }

    if (password !== confirmPassword) {
      return { ok: false, message: 'Passwords do not match.' }
    }

    if (users.some((user) => user.email.toLowerCase() === emailValue)) {
      return { ok: false, message: 'This email is already registered.' }
    }

    if (role === 'seller' && !shopName.trim()) {
      return { ok: false, message: 'Shop name is required for seller accounts.' }
    }

    const account = {
      email: emailValue,
      name: name.trim(),
      password,
      role,
      shopName: role === 'seller' ? shopName.trim() : '',
    }

    setUsers((prev) => [...prev, account])

    if (role === 'seller') {
      setProductsBySeller((prev) => ({ ...prev, [emailValue]: prev[emailValue] || [] }))
      setCurrentUser(account)
      localStorage.setItem(SESSION_KEY, JSON.stringify(account))
      setScreen('seller')
      setSelectedShopEmail('')
      setCart([])
      return { ok: true }
    }

    const shop = sellerAccounts[0]?.email || ''
    setCurrentUser(account)
    localStorage.setItem(SESSION_KEY, JSON.stringify(account))
    setSelectedShopEmail(shop)
    setCart(shop ? loadCartForClient(emailValue, shop) : [])
    setScreen('client')
    return { ok: true }
  }

  const switchShop = (shopEmail) => {
    if (!currentUser || currentUser.role !== 'client') return
    const nextCart = loadCartForClient(currentUser.email, shopEmail)
    setSelectedShopEmail(shopEmail)
    setCart(nextCart)
  }

  const addProduct = ({ name, desc, price, category, tag }) => {
    if (!currentUser || currentUser.role !== 'seller') {
      return { ok: false, message: 'Only sellers can add products.' }
    }

    const trimmedName = name.trim()
    const trimmedDesc = desc.trim()
    const amount = Number(price)

    if (!trimmedName || !trimmedDesc || Number.isNaN(amount) || amount <= 0) {
      return { ok: false, message: 'Enter valid product name, description, and price.' }
    }

    const newProduct = {
      id: Date.now(),
      name: trimmedName,
      desc: trimmedDesc,
      price: amount,
      category: category.trim() || 'General',
      tag: tag.trim() || 'Shop',
      sellerEmail: currentUser.email,
    }

    setProductsBySeller((prev) => ({
      ...prev,
      [currentUser.email]: [...(prev[currentUser.email] || []), newProduct],
    }))
    return { ok: true }
  }

  const deleteProduct = (productId) => {
    if (!currentUser || currentUser.role !== 'seller') return
    setProductsBySeller((prev) => ({
      ...prev,
      [currentUser.email]: (prev[currentUser.email] || []).filter((product) => product.id !== productId),
    }))
  }

  const clientProducts = useMemo(() => {
    if (!selectedShopEmail) return []
    return productsBySeller[selectedShopEmail] || []
  }, [productsBySeller, selectedShopEmail])

  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart])

  const addToCart = (productId) => {
    setCart((prev) => {
      const found = prev.find((item) => item.id === productId)
      const source = clientProducts.find((item) => item.id === productId)

      if (!source) return prev

      if (found) {
        return prev.map((item) => (item.id === productId ? { ...item, qty: item.qty + 1 } : item))
      }

      return [...prev, { ...source, qty: 1 }]
    })
  }

  const deleteFromCart = (productId) => {
    setCart((prev) => {
      const found = prev.find((item) => item.id === productId)
      if (!found) return prev
      if (found.qty === 1) {
        return prev.filter((item) => item.id !== productId)
      }
      return prev.map((item) =>
        item.id === productId ? { ...item, qty: item.qty - 1 } : item
      )
    })
  }

  const logout = () => {
    setCurrentUser(null)
    setCart([])
    setSelectedShopEmail('')
    setScreen('login')
    localStorage.removeItem(SESSION_KEY)
  }

  if (screen === 'login') {
    return <LoginPage users={users} onSubmit={handleLogin} onCreate={() => setScreen('register')} />
  }

  if (screen === 'register') {
    return <RegisterPage onSubmit={handleRegister} onSignIn={() => setScreen('login')} />
  }

  if (!currentUser) {
    return <LoginPage users={users} onSubmit={handleLogin} onCreate={() => setScreen('register')} />
  }

  if (currentUser.role === 'seller' || screen === 'seller') {
    return (
      <SellerDashboard
        user={currentUser}
        products={productsBySeller[currentUser.email] || []}
        onAddProduct={addProduct}
        onDeleteProduct={deleteProduct}
        onLogout={logout}
      />
    )
  }

  return (
    <AmazonStylePage
      user={currentUser}
      shopList={sellerAccounts}
      products={clientProducts}
      selectedShopEmail={selectedShopEmail}
      cart={cart}
      totalItems={totalItems}
      onShopChange={switchShop}
      addToCart={addToCart}
      deleteFromCart={deleteFromCart}
      onLogout={logout}
    />
  )
}

export default App
