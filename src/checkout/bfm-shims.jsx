/**
 * BFM Context Shims for Mega Chicken
 * Single-vendor restaurant — all items go to one vendor
 */
import { createContext, useContext, useState, useCallback } from "react"

export const COUNTRY_CODE = "NG"

const COUNTRY_REGISTRY = {
  NG: { name: "Nigeria", code: "NG", currencyCode: "NGN", currencySymbol: "\u20A6", phonePrefix: "+234", paymentGateway: "paystack", flag: "\uD83C\uDDF3\uD83C\uDDEC" },
  IE: { name: "Ireland", code: "IE", currencyCode: "EUR", currencySymbol: "\u20AC", phonePrefix: "+353", paymentGateway: "stripe", flag: "\uD83C\uDDEE\uD83C\uDDEA" },
  GB: { name: "United Kingdom", code: "GB", currencyCode: "GBP", currencySymbol: "\u00A3", phonePrefix: "+44", paymentGateway: "stripe", flag: "\uD83C\uDDEC\uD83C\uDDE7" },
  US: { name: "United States", code: "US", currencyCode: "USD", currencySymbol: "$", phonePrefix: "+1", paymentGateway: "stripe", flag: "\uD83C\uDDFA\uD83C\uDDF8" },
  CA: { name: "Canada", code: "CA", currencyCode: "CAD", currencySymbol: "C$", phonePrefix: "+1", paymentGateway: "stripe", flag: "\uD83C\uDDE8\uD83C\uDDE6" },
}
export default COUNTRY_REGISTRY

const API_BASE = "https://api.bestfoodmarket.com/api"

const apiShim = {
  get: async (url, config) => {
    const headers = { "X-Country-Code": "NG", ...config?.headers }
    const res = await fetch(`${API_BASE}${url}`, { headers })
    return { data: await res.json() }
  },
  post: async (url, body, config) => {
    const headers = { "Content-Type": "application/json", "X-Country-Code": "NG", ...config?.headers }
    const res = await fetch(`${API_BASE}${url}`, { method: "POST", headers, body: JSON.stringify(body) })
    return { data: await res.json() }
  },
  put: async (url, body, config) => {
    const headers = { "Content-Type": "application/json", "X-Country-Code": "NG", ...config?.headers }
    const res = await fetch(`${API_BASE}${url}`, { method: "PUT", headers, body: JSON.stringify(body) })
    return { data: await res.json() }
  },
}
export { apiShim as api }

export const useAuth = () => ({ user: null, login: () => {}, logout: () => {}, loading: false })

const CartContext = createContext({})
export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const addToCart = useCallback((item) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: (i.quantity || 1) + (item.quantity || 1) } : i)
      return [...prev, { ...item, quantity: item.quantity || 1 }]
    })
  }, [])
  const removeFromCart = useCallback((id) => setItems(prev => prev.filter(i => i.id !== id)), [])
  const updateQuantity = useCallback((id, qty) => {
    if (qty <= 0) return setItems(prev => prev.filter(i => i.id !== id))
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: qty } : i))
  }, [])
  const clearCart = useCallback(() => setItems([]), [])
  const cart = items
  const itemCount = items.reduce((s, i) => s + (i.quantity || 1), 0)
  const total = items.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0)
  return (
    <CartContext.Provider value={{
      cart, items, itemCount, total, addToCart, removeFromCart, updateQuantity, clearCart,
      orderType: "meal",
      vendorId: items[0]?.vendor_id || null,
      vendorName: "Mega Chicken",
    }}>
      {children}
    </CartContext.Provider>
  )
}
export const useCart = () => useContext(CartContext)

const reg = COUNTRY_REGISTRY.NG
export const useCountry = () => ({
  formatPrice: (n) => `${reg.currencySymbol}${Number(n || 0).toLocaleString()}`,
  country: { code: "NG", name: "Nigeria" },
})
export const useSym = () => reg.currencySymbol

export const useCountryPath = () => (path) => `/ng${path || ""}`
export const useCountryNavigate = () => (path) => { window.location.href = path }

export function SEO() { return null }

export function Logo({ size = 28 }) {
  return <span style={{ fontSize: size * 0.5, fontWeight: 900, color: "#39b54a", fontFamily: "Playfair Display, serif" }}>MC</span>
}
