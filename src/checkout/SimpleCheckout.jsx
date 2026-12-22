/**
 * SimpleCheckout — 3-step checkout for both meals and groceries.
 *
 * Step 1: Details (name, email, phone)
 * Step 2: Delivery (address, standard default, express checkbox upgrade, schedule, collection)
 * Step 3: Pay (summary, promo, Stripe)
 *
 * Order saved to DB in Step 2 (awaiting_payment) — never lost.
 */
import { useState, useEffect, useMemo, useRef } from "react"
import { useAuth, useCart, useCountry, useSym, useCountryPath, useCountryNavigate, api, SEO, Logo } from "./bfm-shims"
import COUNTRY_REGISTRY, { COUNTRY_CODE } from "./bfm-shims"
import AddressAutocomplete from "./AddressAutocomplete"
import StripeInlinePayment from "./StripeInlinePayment"
import toast from "react-hot-toast"
import {
  ArrowLeft, ArrowRight, Zap, Truck, Calendar, MapPin, CreditCard, AlertTriangle,
  Check, Loader2, ShoppingBag, Clock, Shield, Tag, Store, LogIn, User, ChevronRight,
} from "lucide-react"
import { Link } from "react-router-dom"
import DeliveryValueCard from "./DeliveryValueCard"

const F = '"Inter", system-ui, -apple-system, sans-serif'
const S = '"Fraunces", Georgia, "Times New Roman", serif'

// ── Inject checkout-specific CSS (animations, dark mode, mobile) ──────────────
if (typeof document !== "undefined" && !document.getElementById("simple-checkout-css")) {
  const style = document.createElement("style")
  style.id = "simple-checkout-css"
  style.textContent = `
    @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .sc-card { animation: fadeUp .35s ease-out both; }
    .sc-spin { animation: spin 1s linear infinite; }

    /* ── Focus states ─────────────────────────────────────────── */
    .sc-input:focus { border-color: #10b981 !important; box-shadow: 0 0 0 3px rgba(16,185,129,.12) !important; }
    .sc-btn-primary:hover:not(:disabled) { filter: brightness(1.06); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(16,185,129,.35); }
    .sc-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .sc-btn-back:hover { background: #f9fafb !important; border-color: #d1d5db !important; }
    .sc-tab:hover { border-color: #10b981 !important; color: #10b981 !important; }
    .sc-express-box:hover { border-color: #f59e0b !important; background: #fffbeb !important; }
    .sc-tip-btn:hover { border-color: #10b981 !important; }

    /* ── Keyboard avoidance ───────────────────────────────────── */
    .sc-input:focus, .sc-address-input:focus { scroll-margin-bottom: 140px; }

    /* ── Responsive: mobile-first layout ─────────────────────── */
    @media (max-width: 768px) {
      .sc-two-col { flex-direction: column !important; padding: 0 12px 220px !important; }
      .sc-two-col > div:first-child { min-width: 100% !important; }
      .sc-sidebar { position: static !important; width: 100% !important; order: -1 !important; }
      .sc-hide-mobile { display: none !important; }
      .sc-card { padding: 20px 16px !important; }
      .sc-step-sub { display: none !important; }
      .sc-step-label { font-size: 13px !important; }
      .sc-step-circle { width: 32px !important; height: 32px !important; font-size: 13px !important; }
      .sc-steps-wrap { padding: 12px 8px 10px !important; }
      .sc-header-title { font-size: 15px !important; }
    }
    @media (max-width: 380px) {
      .sc-step-label { display: none !important; }
      .sc-steps-wrap { padding: 10px 6px !important; }
    }

    /* ── Dark mode — html.dark class set by ThemeContext (handles OS pref too) ── */
    html.dark {
      .sc-checkout-root { background: #0f1419 !important; }
      .sc-header {
        background: rgba(15,20,25,0.97) !important;
        border-color: #1e2d3d !important;
      }
      .sc-header-title { color: #4ade80 !important; }
      .sc-header-sub { color: #64748b !important; }
      .sc-steps-wrap { background: transparent !important; }
      .sc-step-label { color: #f1f5f9 !important; }
      .sc-step-label-inactive { color: #64748b !important; }
      .sc-step-sub { color: #475569 !important; }
      .sc-step-circle-inactive { background: #1e2d3d !important; color: #475569 !important; }
      .sc-step-line-inactive { background: #1e2d3d !important; }

      /* Cards */
      .sc-card { background: #141c27 !important; border-color: #1e2d3d !important; box-shadow: 0 2px 12px rgba(0,0,0,.4) !important; }
      .sc-section-title { color: #f1f5f9 !important; }
      .sc-section-sub { color: #64748b !important; }

      /* Inputs — most critical: white bg + dark text = invisible typed text */
      .sc-input {
        background: #0f1419 !important;
        color: #f1f5f9 !important;
        border-color: #1e2d3d !important;
      }
      .sc-input::placeholder { color: #374151 !important; }
      .sc-input:focus { border-color: #10b981 !important; box-shadow: 0 0 0 3px rgba(16,185,129,.15) !important; }

      /* Labels */
      .sc-label { color: #94a3b8 !important; }
      .sc-muted-text { color: #475569 !important; }
      .sc-ink-text { color: #f1f5f9 !important; }

      /* Buttons */
      .sc-btn-back { background: #141c27 !important; color: #94a3b8 !important; border-color: #1e2d3d !important; }
      .sc-btn-back:hover { background: #1e2d3d !important; border-color: #2d3f52 !important; }

      /* Delivery tabs */
      .sc-tab { background: #141c27 !important; color: #64748b !important; border-color: #1e2d3d !important; }
      .sc-tab:hover { border-color: #10b981 !important; color: #10b981 !important; }

      /* Benefits strip */
      .sc-benefit { background: rgba(16,185,129,0.08) !important; color: #4ade80 !important; }

      /* Guest sign-in box */
      .sc-guest-box { background: #141c27 !important; border-color: #1e2d3d !important; }
      .sc-guest-sep { color: #374151 !important; }

      /* Order summary items */
      .sc-summary-item { border-color: #1e2d3d !important; }
      .sc-summary-text { color: #f1f5f9 !important; }
      .sc-summary-sub { color: #475569 !important; }

      /* Address autocomplete */
      .sc-address-input {
        background: #0f1419 !important;
        color: #f1f5f9 !important;
        border-color: #1e2d3d !important;
      }

      /* Stripe element wrapper */
      .sc-stripe-wrap { background: #141c27 !important; border-color: #1e2d3d !important; }

      /* Express / tip boxes */
      .sc-express-box { background: #1a1500 !important; border-color: #3d2e00 !important; }
      .sc-tip-btn { background: #141c27 !important; border-color: #1e2d3d !important; color: #94a3b8 !important; }
    }
  `
  document.head.appendChild(style)
}

// ── Detect cart from context or localStorage ────────────────────────────────
function useCheckoutCart() {
  const ctx = useCart()
  if (ctx.itemCount > 0) return ctx
  try {
    const grocery = JSON.parse(localStorage.getItem("bfm_cart_grocery") || "null")
    const meal = JSON.parse(localStorage.getItem("bfm_cart_meals") || "null")
    const source = (grocery?.cart?.length > 0) ? grocery : (meal?.cart?.length > 0) ? meal : null
    if (source) {
      const items = source.cart || []
      return { ...ctx, cart: items, itemCount: items.reduce((s, i) => s + (i.quantity || 1), 0), total: items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 1), 0), orderType: source.orderType || (grocery?.cart?.length > 0 ? "grocery" : "meal"), vendorId: source.vendorId || null }
    }
  } catch {}
  return ctx
}

// ── Design tokens (matching reference: warm cream BG, dark green accent) ─────
const GREEN = "#15603d"
const GREEN_LIGHT = "#e8f5ee"
const GREEN_BTN = "#1a8a52"
const BG = "#f5f0eb"
const CARD = "#ffffff"
const INK = "#1a2332"
const SUB = "#3d4f5f"
const MUTED = "#7a8a9a"
const LINE = "#e4e4e4"
const RADIUS = 16

const cardStyle = {
  background: CARD, borderRadius: RADIUS, border: `1px solid ${LINE}`,
  padding: "28px 28px", boxShadow: "0 2px 8px rgba(0,0,0,.04)",
}
const inputStyle = {
  width: "100%", padding: "14px 16px", borderRadius: 12, border: `1.5px solid ${LINE}`,
  fontFamily: F, fontSize: 15, color: INK, outline: "none", boxSizing: "border-box",
  transition: "border .2s, box-shadow .2s", background: "#fff",
}
const btnPrimary = {
  padding: "17px 32px", borderRadius: 14, border: "none",
  background: GREEN_BTN, color: "#fff", fontFamily: F, fontSize: 16, fontWeight: 700,
  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
  transition: "all .2s", boxShadow: "0 2px 8px rgba(26,138,82,.3)",
}
const btnBack = {
  padding: "14px 24px", borderRadius: 12, border: `1.5px solid ${LINE}`,
  background: "#fff", color: SUB, fontFamily: F, fontSize: 14, fontWeight: 600,
  cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "all .15s",
}
const labelStyle = { display: "block", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 6, fontFamily: F }
const errStyle = { fontSize: 12, color: "#dc2626", marginTop: 4, fontWeight: 500 }
const ACCENT = GREEN_BTN
const ACCENT_DARK = GREEN
const ACCENT_LIGHT = GREEN_LIGHT

export default function SimpleCheckout() {
  const navigate = useCountryNavigate()
  const countryPath = useCountryPath()
  const { user } = useAuth()
  const ctxCart = useCheckoutCart()
  const { formatPrice, country: ctxCountry } = useCountry()
  const cc = ctxCountry?.code || COUNTRY_CODE || "IE"
  const sym = useSym()

  const { cart, clearCart, total: cartTotal, itemCount, orderType, vendorId, addToCart } = ctxCart
  const isMeal = orderType === "meal" || (!orderType && !cart[0]?.platform_product_id)
  const isGrocery = !isMeal

  // ── Vendor cart handoff (from external vendor websites) ──
  const vendorCartDone = useRef(false)
  useEffect(() => {
    if (vendorCartDone.current) return
    try {
      const sp = new URLSearchParams(window.location.search)
      const vc = sp.get("vendor_cart")
      if (!vc) return
      vendorCartDone.current = true
      const items = JSON.parse(decodeURIComponent(atob(vc)))
      if (!Array.isArray(items) || !items.length) return
      const vid = sp.get("vendor_id") || ""
      const vname = decodeURIComponent(sp.get("vendor_name") || "Vendor")
      // Inject into localStorage so useCheckoutCart picks it up on next render
      const cartData = {
        cart: items.map(i => ({ id: i.id, name: i.name, price: Number(i.price), image_url: i.image || "", quantity: i.qty || 1 })),
        vendorId: vid, vendorName: vname, orderType: "meal",
      }
      localStorage.setItem("bfm_cart_meals", JSON.stringify(cartData))
      window.history.replaceState({}, "", window.location.pathname)
      window.location.reload() // reload to pick up the new cart data
    } catch (e) { console.warn("vendor_cart handoff failed:", e) }
  }, [])


  // ── Step management (persisted to sessionStorage so refresh doesn't lose progress) ──
  // Auto-skip Step 1 for logged-in users with complete profile
  const userHasDetails = user && user.name && user.email && user.phone
  const [step, _setStep] = useState(() => {
    try {
      const s = parseInt(sessionStorage.getItem("bfm_checkout_step") || "1")
      if (s >= 1 && s <= 3) return s
    } catch {}
    return userHasDetails ? 2 : 1
  })
  const setStep = (s) => { _setStep(s); try { sessionStorage.setItem("bfm_checkout_step", String(s)) } catch {} }

  // Saved addresses for logged-in users
  const [savedAddresses, setSavedAddresses] = useState([])

  // ── Step 1: Details (persisted to sessionStorage) ────────────────────────────
  const ss = (key, fallback) => { try { return sessionStorage.getItem("bfm_co_" + key) || fallback } catch { return fallback } }
  const [name, _setName] = useState(ss("name", user?.name || user?.full_name || ""))
  const [email, _setEmail] = useState(ss("email", user?.email || ""))
  const [phone, _setPhone] = useState(ss("phone", user?.phone || ""))
  const setName = v => { _setName(v); try { sessionStorage.setItem("bfm_co_name", v) } catch {} }
  const setEmail = v => { _setEmail(v); try { sessionStorage.setItem("bfm_co_email", v) } catch {} }
  const setPhone = v => { _setPhone(v); try { sessionStorage.setItem("bfm_co_phone", v) } catch {} }

  // ── Step 2: Delivery ────────────────────────────────────────────────────────
  const [address, _setAddress] = useState(ss("address", ""))
  const [addressObj, _setAddressObj] = useState(() => { try { const v = sessionStorage.getItem("bfm_co_addrObj"); return v ? JSON.parse(v) : null } catch { return null } })
  const [houseStreet, _setHouseStreet] = useState(ss("houseStreet", ""))
  const [eircode, _setEircode] = useState(ss("eircode", ""))
  const setAddress = v => { _setAddress(v); try { sessionStorage.setItem("bfm_co_address", v) } catch {} }
  const setAddressObj = v => { _setAddressObj(v); try { sessionStorage.setItem("bfm_co_addrObj", JSON.stringify(v)) } catch {} }
  const setHouseStreet = v => { _setHouseStreet(v); try { sessionStorage.setItem("bfm_co_houseStreet", v) } catch {} }
  const setEircode = v => { _setEircode(v); try { sessionStorage.setItem("bfm_co_eircode", v) } catch {} }
  const [deliveryMode, setDeliveryMode] = useState("collection") // collection is default, user can switch to standard/scheduled/dine_in
  const [expressUpgrade, setExpressUpgrade] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [deliveryOptions, setDeliveryOptions] = useState([])
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [expressFee, setExpressFee] = useState(0)
  const [storeDeliveryFees, setStoreDeliveryFees] = useState({}) // { storeName: { standard, express } }
  const [scheduledOnly, setScheduledOnly] = useState(false) // vendor is closed, only accepts pre-orders
  const [vendorIsOpen, setVendorIsOpen] = useState(true)
  const [scheduledDate, setScheduledDate] = useState("")
  const [showSchedulePicker, setShowSchedulePicker] = useState(false)
  const [scheduledFulfilment, setScheduledFulfilment] = useState("delivery") // "delivery" or "collection"
  // Generate next 7 days as fallback (overridden by API response if available)
  const [scheduledDates, setScheduledDates] = useState(() => {
    const dates = []
    for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); dates.push(d.toISOString().split("T")[0]) }
    return dates
  })
  const [deliveryNotes, setDeliveryNotes] = useState("")
  const [collectionPoints, setCollectionPoints] = useState([])
  const [selectedPoint, setSelectedPoint] = useState(null)
  const [distanceKm, setDistanceKm] = useState(null)
  const [farDistanceAccepted, setFarDistanceAccepted] = useState(false)
  const [etaStandard, setEtaStandard] = useState("1-2 hours")
  const [trafficLevel, setTrafficLevel] = useState("normal")
  const [trafficLabel, setTrafficLabel] = useState("")
  const [etaExpress, setEtaExpress] = useState("30-60 min")
  const [calculating, setCalculating] = useState(false)

  // ── Step 3: Pay ─────────────────────────────────────────────────────────────
  const [serviceFee, setServiceFee] = useState(0)
  const [platformFee, setPlatformFee] = useState(0)
  const [smallOrderFee, setSmallOrderFee] = useState(0)
  const [promoCode, setPromoCode] = useState("")
  const [promoApplied, setPromoApplied] = useState(false)
  const [promoDiscount, setPromoDiscount] = useState(0)
  const [tipAmount, setTipAmount] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [policiesAccepted, setPoliciesAccepted] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [trackingCode, setTrackingCode] = useState(null)

  // Payment methods
  const [payMethod, setPayMethod] = useState("card") // card, bank_transfer, delegate, payment_link
  const [walletBalance, setWalletBalance] = useState(0)
  const [useWallet, setUseWallet] = useState(false)
  const [bankAccounts, setBankAccounts] = useState([])
  const [showMorePay, setShowMorePay] = useState(false)
  // Delegate (Someone Else Pays)
  const [payerName, setPayerName] = useState("")
  const [payerEmail, setPayerEmail] = useState("")
  const [payerPhone, setPayerPhone] = useState("")
  const [payerMessage, setPayerMessage] = useState("")

  // ── Errors ──────────────────────────────────────────────────────────────────
  const [errors, setErrors] = useState({})

  // ── Group cart items by store ────────────────────────────────────────────────
  const storeGroups = useMemo(() => {
    const groups = {}
    for (const item of cart) {
      const storeName = item.source_store || item.store_name || item.vendor_name || "Store"
      if (!groups[storeName]) groups[storeName] = { name: storeName, items: [], subtotal: 0, store_id: item.store_id || item.source_store_id || null }
      groups[storeName].items.push(item)
      groups[storeName].subtotal += (parseFloat(item.price) || 0) * (item.quantity || 1)
    }
    return Object.values(groups)
  }, [cart])
  const isMultiStore = storeGroups.length > 1

  // ── Computed ────────────────────────────────────────────────────────────────
  const addressConfirmed = !!(addressObj?.lat && addressObj?.lng)
  const totalStoreDeliveryFee = isMultiStore && Object.keys(storeDeliveryFees).length > 0
    ? Object.values(storeDeliveryFees).reduce((sum, f) => sum + (expressUpgrade ? (f.express || f.standard || 0) : (f.standard || 0)), 0)
    : (expressUpgrade ? expressFee : deliveryFee)
  // Only include delivery fee in total if address has been entered and fee calculated
  const effectiveDeliveryFee = deliveryMode === "collection" || deliveryMode === "dine_in" || (deliveryMode === "scheduled" && scheduledFulfilment === "collection") ? 0
    : !addressConfirmed ? 0
    : totalStoreDeliveryFee
  const subtotal = cartTotal || cart.reduce((s, i) => s + (parseFloat(i.price) || 0) * (i.quantity || 1), 0)
  const preWalletTotal = Math.max(0, subtotal + effectiveDeliveryFee + serviceFee + platformFee + smallOrderFee + tipAmount - promoDiscount)
  const walletApplied = useWallet && walletBalance > 0 ? Math.min(walletBalance, preWalletTotal) : 0
  const total = Math.max(0, preWalletTotal - walletApplied)
  const walletCoversAll = useWallet && walletApplied >= preWalletTotal && total === 0
  const expressDiff = expressFee > deliveryFee ? expressFee - deliveryFee : 0

  // ── Empty cart guard ────────────────────────────────────────────────────────
  if (itemCount === 0) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F, gap: 16 }}>
        <ShoppingBag size={48} color={MUTED} />
        <p style={{ fontSize: 18, color: INK, fontWeight: 600 }}>Your cart is empty</p>
        <button onClick={() => navigate("/")} style={{ ...btnPrimary, width: "auto", padding: "12px 32px" }}>Browse Menu</button>
      </div>
    )
  }

  // ── Browser tab title change when user leaves ──
  useEffect(() => {
    const originalTitle = document.title
    const handleVisibility = () => {
      if (document.hidden && cart?.length > 0) {
        document.title = `🛒 You left ${cart.length} item${cart.length > 1 ? "s" : ""} in your cart!`
      } else {
        document.title = originalTitle
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)
    return () => { document.removeEventListener("visibilitychange", handleVisibility); document.title = originalTitle }
  }, [cart?.length])

  // ── Auto-save abandoned cart (debounced 3s) ──
  const saveTimerRef = useRef(null)
  const [recoveryToken, setRecoveryToken] = useState(null)
  const abandonedCartIdRef = useRef(null) // track cart ID so we always update the same record
  useEffect(() => {
    // Load recovery token from URL if present
    const params = new URLSearchParams(window.location.search)
    const recoverToken = params.get("recover")
    if (recoverToken) {
      api.get(`/orders/abandoned-cart/recover/${recoverToken}`).then(r => {
        const d = r.data?.data
        if (!d) return
        // Restore cart items
        if (d.items?.length && (!cart?.length || cart.length === 0)) {
          const restored = d.items.map(it => ({
            id: it.id || it.name, name: it.name, price: it.price,
            quantity: it.qty || it.quantity || 1, image: it.image || "",
            vendor_name: it.vendor_name || d.vendor_name || "",
            vendor_id: d.vendor_id || null,
          }))
          replaceCart(restored, d.vendor_id, d.vendor_name, d.source || "meal")
        }
        // Pre-fill contact details
        if (d.guest_name && !name) setName(d.guest_name)
        if (d.guest_email && !email) setEmail(d.guest_email)
        if (d.guest_phone && !phone) setPhone(d.guest_phone)
        // Pre-fill delivery
        if (d.delivery_mode) setDeliveryMode(d.delivery_mode)
        if (d.delivery_address) setAddress(d.delivery_address)
        if (d.delivery_fee) setDeliveryFee(d.delivery_fee)
        // Pre-fill coupon
        if (d.coupon_code) setPromoCode(d.coupon_code)
        if (d.recovery_token) setRecoveryToken(d.recovery_token)
        // Skip to the step they were on
        if (d.checkout_step === "payment") setStep(3)
        else if (d.checkout_step === "delivery") setStep(2)
        toast.success("Your cart has been restored! Continue where you left off.")
      }).catch(() => {})
    }
    // Check for payment recovery
    const paymentToken = params.get("payment")
    if (paymentToken) {
      api.get(`/orders/payment-recovery/${paymentToken}`).then(r => {
        const d = r.data?.data
        if (!d) return
        if (d.items?.length && (!cart?.length || cart.length === 0)) {
          const restored = d.items.map(it => ({
            id: it.id || it.name, name: it.name, price: it.price,
            quantity: it.qty || it.quantity || 1, image: it.image || "",
            vendor_name: it.vendor_name || d.vendor_name || "",
          }))
          replaceCart(restored, d.vendor_id, d.vendor_name, "meal")
        }
        if (d.customer_name) setName(d.customer_name)
        if (d.customer_email) setEmail(d.customer_email)
        if (d.customer_phone) setPhone(d.customer_phone)
        if (d.delivery_address) setAddress(d.delivery_address)
        setStep(3) // Go straight to payment
        toast.success("Your order is ready — complete your payment!")
      }).catch(() => {})
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!cart?.length) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      api.post("/orders/abandoned-cart", {
        items: cart.map(i => ({ id: i.id, name: i.name, qty: i.quantity, price: i.price, image: i.image_url || i.image, vendor_name: i.vendor_name || "", modifiers: i.modifiers || undefined, special_instructions: i.special_instructions || undefined })),
        total: preWalletTotal, vendor_id: vendorId || null,
        email: email || null, full_name: name || null, phone: phone || null,
        source: isMeal ? "meal" : "grocery", checkout_step: step === 1 ? "details" : step === 2 ? "delivery" : "payment",
        delivery_mode: deliveryMode, delivery_address: address || null, delivery_fee: effectiveDeliveryFee,
        country_code: cc,
        cart_id: abandonedCartIdRef.current || null,
      }).then(r => {
        if (r.data?.data?.id && !abandonedCartIdRef.current) abandonedCartIdRef.current = r.data.data.id
        if (r.data?.data?.recovery_token && !recoveryToken) setRecoveryToken(r.data.data.recovery_token)
      }).catch(() => {})
    }, 3000)
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current) }
  }, [name, email, phone, step, deliveryMode, address, cart?.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load base fees on mount (service fee, platform fee) — no coords needed ──
  useEffect(() => {
    const storeId = isGrocery ? (cart[0]?.store_id || cart[0]?.source_store_id || null) : null
    api.post("/checkout/calculate", {
      subtotal, country_code: cc, order_type: isMeal ? "meal" : "grocery",
      vendor_id: isMeal ? (vendorId || null) : "platform",
      store_id: storeId,
      items: cart.map(it => ({ id: it.id, platform_product_id: it.platform_product_id || it.id, name: it.name, price: it.price, quantity: it.quantity })),
    }).then(r => {
      const d = r.data?.data
      if (!d) return
      setServiceFee(d.service_fee || 0)
      setPlatformFee(d.buyer_platform_fee || 0)
      setSmallOrderFee(d.small_order_fee || 0)
    }).catch(() => {})
  }, [cc, subtotal]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load delivery options when address changes ──────────────────────────────
  useEffect(() => {
    if (!addressObj?.lat || !addressObj?.lng) return
    setCalculating(true)
    const storeId = isGrocery ? (cart[0]?.store_id || cart[0]?.source_store_id || null) : null
    api.post("/checkout/calculate", {
      subtotal, country_code: cc, order_type: isMeal ? "meal" : "grocery",
      vendor_id: isMeal ? (vendorId || null) : "platform",
      store_id: storeId,
      items: cart.map(it => ({ id: it.id, platform_product_id: it.platform_product_id || it.id, name: it.name, price: it.price, quantity: it.quantity })),
      lat: addressObj.lat, lng: addressObj.lng,
      delivery_city: addressObj.city || "", delivery_address: addressObj.display || address,
    }).then(r => {
      const d = r.data?.data
      if (!d) return
      // Geocode mismatch — address resolved to wrong city
      if (d.geocode_mismatch) {
        toast.error(d.geocode_message || "Your address couldn't be verified. Please re-enter it with full details.", { duration: 8000 })
        setDeliveryFee(0)
        setDeliveryOptions([])
        setAddressObj(prev => ({ ...prev, lat: null, lng: null }))
        return
      }
      setDeliveryOptions(d.delivery_options || [])
      setFarDistanceAccepted(false) // reset on new address
      setServiceFee(d.service_fee || 0)
      setPlatformFee(d.buyer_platform_fee || 0)
      setSmallOrderFee(d.small_order_fee || 0)

      // Vendor availability
      if (d.scheduled_only != null) setScheduledOnly(d.scheduled_only)
      if (d.vendor_is_open != null) setVendorIsOpen(d.vendor_is_open)
      if (d.scheduled_only && deliveryMode !== "collection") {
        setDeliveryMode("scheduled")
      }

      // Capture distance
      const anyOpt = (d.delivery_options || []).find(o => o.distance_km != null)
      if (anyOpt?.distance_km) setDistanceKm(parseFloat(anyOpt.distance_km))

      // Find standard car price
      const stdOpt = (d.delivery_options || []).find(o => o.type === "standard" && (o.vehicle === "car" || !o.vehicle))
      const expOpt = (d.delivery_options || []).find(o => o.type === "fast" && (o.vehicle === "car" || !o.vehicle))
      if (stdOpt) setDeliveryFee(stdOpt.price || 0)
      if (expOpt) setExpressFee(expOpt.price || 0)
      else if (stdOpt) setExpressFee(Math.round(stdOpt.price * 1.43 * 100) / 100) // fallback

      // Multi-store: calculate delivery fee per store
      if (isGrocery && storeGroups.length > 1) {
        const fees = {}
        Promise.all(storeGroups.map(sg =>
          api.post("/checkout/calculate", {
            subtotal: sg.subtotal, country_code: cc, order_type: "grocery",
            vendor_id: null, store_id: sg.store_id,
            items: sg.items.map(it => ({ id: it.id, platform_product_id: it.platform_product_id || it.id, name: it.name, price: it.price, quantity: it.quantity })),
            lat: addressObj.lat, lng: addressObj.lng,
            delivery_city: addressObj.city || "", delivery_address: addressObj.display || address,
          }).then(r => {
            const dd = r.data?.data
            const std = (dd?.delivery_options || []).find(o => o.type === "standard" && (o.vehicle === "car" || !o.vehicle))
            const exp = (dd?.delivery_options || []).find(o => o.type === "fast" && (o.vehicle === "car" || !o.vehicle))
            fees[sg.name] = { standard: std?.price || 0, express: exp?.price || (std ? Math.round(std.price * 1.43 * 100) / 100 : 0) }
          }).catch(() => { fees[sg.name] = { standard: 0, express: 0 } })
        )).then(() => setStoreDeliveryFees(fees))
      }

      // ETAs from response or admin config
      if (stdOpt?.etaLabel) setEtaStandard(stdOpt.etaLabel)
      if (expOpt?.etaLabel) setEtaExpress(expOpt.etaLabel)
      // Traffic info
      if (stdOpt?.traffic_level) setTrafficLevel(stdOpt.traffic_level)
      if (stdOpt?.traffic_label) setTrafficLabel(stdOpt.traffic_label)

      // Scheduled dates
      const schOpt = (d.delivery_options || []).find(o => o.type === "scheduled")
      if (schOpt?.available_dates) setScheduledDates(schOpt.available_dates)

      // Collection points
      const colOpt = (d.delivery_options || []).find(o => o.type === "collection")
      if (colOpt) setCollectionPoints([{ name: colOpt.pickup_name, address: colOpt.pickup_address }])
    }).catch(() => toast.error("Could not calculate delivery options"))
      .finally(() => setCalculating(false))
  }, [addressObj?.lat, addressObj?.lng])

  // ── Auto-geocode: if user typed address but didn't select from dropdown ─────
  // IE/UK/US/CA: skip — postcode is the sole geocode source
  useEffect(() => {
    if (["IE", "GB", "US", "CA"].includes(cc)) return // postcode countries use postcode only
    if (addressObj?.lat || !address || address.length < 5 || deliveryMode === "collection") return
    const timer = setTimeout(async () => {
      try {
        const r = await api.get(`/areas/autocomplete?q=${encodeURIComponent(address)}&country=${cc.toLowerCase()}`)
        const first = r.data?.data?.[0]
        if (first?.lat && first?.lng) {
          setAddressObj({ display: first.display || address, address: first.display || address, lat: first.lat, lng: first.lng, city: first.city || "", state: first.state || "", postcode: first.postcode || "" })
        }
      } catch {}
    }, 1500) // wait 1.5s after user stops typing
    return () => clearTimeout(timer)
  }, [address, addressObj?.lat, deliveryMode]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load admin ETAs + wallet + bank accounts ────────────────────────────────
  useEffect(() => {
    api.get(`/fee-config/${cc}`).then(r => {
      const fc = r.data?.data
      if (fc?.eta_standard) setEtaStandard(fc.eta_standard)
      if (fc?.eta_express) setEtaExpress(fc.eta_express)
    }).catch(() => {})
    // Wallet balance (logged-in users only)
    if (user) {
      api.get("/financial/wallet/balance").then(r => {
        const b = parseFloat(r.data?.data?.wallet_balance || 0)
        if (b > 0) { setWalletBalance(b); setUseWallet(true) }
      }).catch(() => {})
    }
    // Bank accounts for bank transfer
    api.get(`/bank-transfer/accounts?country=${cc}`).then(r => setBankAccounts(r.data?.data || [])).catch(() => {})
    // Saved addresses for logged-in users
    if (user) {
      api.get("/auth/addresses").then(r => setSavedAddresses(r.data?.data || [])).catch(() => {})
    }
  }, [cc])

  // ── Validation ──────────────────────────────────────────────────────────────
  const validateStep1 = () => {
    const e = {}
    if (!name.trim()) e.name = "Name is required"
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = "Valid email required"
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) e.phone = "Valid phone number required"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e = {}
    const isDelivery = deliveryMode !== "collection" && deliveryMode !== "dine_in"
    if (isDelivery) {
      if (!houseStreet.trim()) e.houseStreet = "House number & street required for the driver"
      // Postcode is mandatory for IE/UK/US/CA — sole source of geocoding
      const postcodeCountries = ["IE", "GB", "US", "CA"]
      if (postcodeCountries.includes(cc)) {
        const cleanCode = eircode.replace(/\s/g, "")
        const minLen = { IE: 7, GB: 5, US: 5, CA: 6 }[cc] || 5
        const labels = { IE: "Eircode (e.g. D12 PT73)", GB: "Postcode (e.g. SW1A 1AA)", US: "ZIP code (e.g. 10001)", CA: "Postal code (e.g. M5V 2T6)" }
        if (!cleanCode || cleanCode.length < minLen) e.eircode = `${labels[cc] || "Postcode"} is required for delivery`
        if (!addressObj?.lat || !addressObj?.lng) e.eircode = `Please enter a valid ${cc === "IE" ? "Eircode" : "postcode"} so we can calculate your delivery fee`
      } else {
        // NG, GH, ZA etc. — require GPS location or valid address with coordinates
        if (!addressObj?.lat || !addressObj?.lng) e.address = "Please use 'Use My Location' or select an address from the dropdown so we can calculate your delivery fee"
        if (!address.trim() && !houseStreet.trim()) e.address = "Please enter your delivery address"
      }
      if (effectiveDeliveryFee <= 0 && deliveryMode !== "scheduled") e.delivery = "Delivery fee could not be calculated. Please re-enter your address."
      if (distanceKm > 50 && !farDistanceAccepted) e.delivery = "Please accept or switch to collection for long-distance delivery."
    }
    // Collection: don't block if no collection points — vendor address is the pickup point
    if ((deliveryMode === "scheduled" || showSchedulePicker) && !scheduledDate) e.schedule = deliveryMode === "collection" ? "Pick a collection date" : "Pick a delivery date"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Log checkout attempt (fire-and-forget) ──────────────────────────────────
  const logAttempt = (stage) => {
    api.post("/checkout-attempts", {
      user_id: user?.id || null,
      guest_email: !user ? email.trim() : null,
      guest_name: !user ? name.trim() : null,
      guest_phone: !user ? phone.trim() : null,
      order_type: isMeal ? "meal" : "grocery",
      items: cart.map(i => ({ id: i.id, name: i.name, qty: i.quantity, price: i.price })),
      total: preWalletTotal,
      currency: sym || "EUR",
      delivery_type: deliveryMode,
      delivery_address: address || null,
      vendor_name: cart[0]?.vendor_name || null,
      payment_provider: payMethod,
      country_code: cc,
      stage,
    }).catch(() => {})
  }

  // ── Step transitions ────────────────────────────────────────────────────────
  const goStep2 = () => {
    if (validateStep1()) {
      setErrors({})
      setStep(2)
      logAttempt("details_completed")
    }
  }

  const goStep3 = () => {
    const e = {}
    const isDelivery = deliveryMode !== "collection" && deliveryMode !== "dine_in"
    if (isDelivery) {
      if (!houseStreet.trim()) e.houseStreet = "House number & street required for the driver"
      const postcodeCountries = ["IE", "GB", "US", "CA"]
      if (postcodeCountries.includes(cc)) {
        const cleanCode = eircode.replace(/\s/g, "")
        const minLen = { IE: 7, GB: 5, US: 5, CA: 6 }[cc] || 5
        if (!cleanCode || cleanCode.length < minLen) e.eircode = "Postcode is required for delivery"
        if (!addressObj?.lat || !addressObj?.lng) e.eircode = "Please enter a valid address so we can calculate delivery fee"
      } else {
        if (!addressObj?.lat || !addressObj?.lng) e.address = "Please use 'Use My Location' or enter your address"
        if (!address.trim() && !houseStreet.trim()) e.address = "Please enter your delivery address"
      }
      if (effectiveDeliveryFee <= 0 && deliveryMode !== "scheduled") e.delivery = "Delivery fee could not be calculated. Please re-enter your address."
      if (distanceKm > 50 && !farDistanceAccepted) e.delivery = "Please accept or switch to collection for long-distance delivery."
    }
    if ((deliveryMode === "scheduled" || showSchedulePicker) && !scheduledDate) e.schedule = deliveryMode === "collection" ? "Pick a collection date" : "Pick a delivery date"

    if (Object.keys(e).length > 0) {
      setErrors(e)
      toast.error(Object.values(e)[0])
      return
    }
    setErrors({})
    setStep(3)
    logAttempt("delivery_completed")
  }

  // ── Build order data (shared between summary + pay) ─────────────────────────
  const buildOrderData = () => {
    const speed = expressUpgrade ? "express" : deliveryMode === "scheduled" ? "scheduled" : "standard"
    const fulType = deliveryMode === "collection" ? "collection" : "delivery"
    const addrData = deliveryMode !== "collection" ? { line1: [houseStreet, address].filter(Boolean).join(", "), line2: houseStreet, ...(addressObj || {}), postcode: eircode || addressObj?.postcode || "", country: cc } : null
    return {
      items: cart.map(i => isMeal
        ? { menu_item_id: (i.menu_item_id || i.id || "").toString().replace("platform_", ""), quantity: i.quantity, variant_id: i.variant_id || null, addons: i.addons || null, modifiers: i.modifiers || null, name: i.name, price: i.price }
        : { id: i.id, platform_product_id: i.platform_product_id || i.id, name: i.name, price: i.price, quantity: i.quantity, store_id: i.store_id || null }
      ),
      fulfillment_type: fulType, delivery_type: fulType,
      delivery_address: addrData, delivery_instructions: deliveryNotes || null,
      country_code: cc, type: isMeal ? "meal" : "grocery",
      ...(!user && { guest_name: name.trim(), guest_email: email.trim(), guest_phone: phone.trim(), is_guest: true, privacy_consent: true }),
      ...(isMeal && { vendor_id: vendorId || cart[0]?.vendor_id }),
      ...((deliveryMode === "scheduled" || scheduledDate) && {
        scheduled_for: scheduledDate, is_scheduled: true,
        delivery_type: deliveryMode === "scheduled" ? scheduledFulfilment : deliveryMode,
        fulfillment_type: deliveryMode === "scheduled" ? scheduledFulfilment : deliveryMode,
      }),
      ...(promoApplied && { coupon_code: promoCode.trim().toUpperCase() }),
      tip_amount: tipAmount,
      payment_method: walletCoversAll ? "wallet" : walletApplied > 0 ? "wallet_card" : payMethod,
      wallet_amount: walletApplied > 0 ? walletApplied : undefined,
      ...(payMethod === "delegate" && { payment_mode: "delegate", payer_name: payerName.trim(), payer_email: payerEmail.trim(), payer_phone: payerPhone.trim(), payer_message: payerMessage.trim() || null }),
      verified_breakdown: {
        subtotal, delivery_fee: effectiveDeliveryFee, service_fee: serviceFee,
        platform_fee: platformFee, small_order_fee: smallOrderFee, tip: tipAmount,
        promo_discount: promoDiscount, speed, vehicle: "car",
      },
    }
  }

  // ── Pay: handles card, wallet, bank transfer, delegate, payment link ──────
  const [clientSecret, setClientSecret] = useState(null)
  const handlePay = async () => {
    // Validate policies accepted
    if (!policiesAccepted) {
      setErrors(prev => ({ ...prev, policies: "Please accept the terms and policies to continue" }))
      toast.error("Please accept the terms and policies")
      return
    }
    // Validate delegate fields
    if (payMethod === "delegate") {
      if (!payerName.trim() || !payerEmail.trim()) { toast.error("Payer name and email are required"); return }
    }
    setSubmitting(true)
    logAttempt("payment_initiated")
    try {
      const orderData = buildOrderData()
      localStorage.setItem("bfm_pending_order", JSON.stringify(orderData))

      // Wallet covers all — no Stripe needed
      if (walletCoversAll) {
        const endpoint = isMeal ? (user ? "/orders" : "/orders/guest") : (user ? "/platform-orders" : "/platform-orders/guest")
        const res = await api.post(endpoint, orderData)
        if (res.data?.success) {
          clearCart(); localStorage.removeItem("bfm_pending_order")
          toast.success("Order placed with wallet credit!")
          navigate(`/order-confirmed/${res.data.data?.id || "success"}`)
          return
        }
        toast.error(res.data?.error || "Order failed"); setSubmitting(false); return
      }

      // Bank transfer / payment link / delegate — create order without Stripe
      if (["bank_transfer", "payment_link", "delegate"].includes(payMethod)) {
        const endpoint = isMeal ? (user ? "/orders" : "/orders/guest") : (user ? "/platform-orders" : "/platform-orders/guest")
        const res = await api.post(endpoint, orderData)
        if (res.data?.success) {
          clearCart(); localStorage.removeItem("bfm_pending_order")
          const oid = res.data.data?.id || res.data.data?.order_id
          const onum = res.data.data?.order_number || res.data.data?.tracking_code
          api.post("/orders/abandoned-cart/recover", { recovery_token: recoveryToken, recovery_source: "checkout", order_id: oid, order_number: onum }).catch(() => {})
          if (payMethod === "bank_transfer") {
            toast.success("Order placed! Complete bank transfer to confirm.")
            navigate(`${countryPath}/payment-proof/${oid}`)
          } else if (payMethod === "delegate") {
            toast.success("Order placed! Payment link sent to " + payerEmail)
            navigate(`/order-confirmed/${oid || "success"}`)
          } else {
            toast.success("Order placed! Payment link will be sent.")
            navigate(`/order-confirmed/${oid || "success"}`)
          }
          return
        }
        toast.error(res.data?.error || "Order failed"); setSubmitting(false); return
      }

      // Card payment — route to Stripe or Paystack based on country
      const countryConf = COUNTRY_REGISTRY?.[cc] || {}
      const gateway = countryConf.paymentGateway || "stripe"

      if (gateway === "paystack") {
        // Paystack: create order first, then initialize Paystack redirect
        const endpoint = isMeal ? (user ? "/orders" : "/orders/guest") : (user ? "/platform-orders" : "/platform-orders/guest")
        const orderRes = await api.post(endpoint, { ...orderData, payment_provider: "paystack", payment_status: "pending" })
        if (!orderRes.data?.success) { toast.error(orderRes.data?.error || "Order failed"); setSubmitting(false); return }
        const oid = orderRes.data.data?.id || orderRes.data.data?.order_id
        const onum = orderRes.data.data?.order_number || orderRes.data.data?.tracking_code
        api.post("/orders/abandoned-cart/recover", { recovery_token: recoveryToken, recovery_source: "checkout", order_id: oid, order_number: onum }).catch(() => {})
        // Initialize Paystack payment
        const psRes = await api.post("/paystack/initialize", {
          order_id: oid,
          amount: total,
          email: email || user?.email,
          currency: countryConf.currencyCode || "NGN",
          metadata: { order_id: oid, order_type: isMeal ? "meal" : "grocery" },
          callback_url: `${window.location.origin}/${cc.toLowerCase()}/order-confirmed/${oid}`,
        })
        if (psRes.data?.success && psRes.data.data?.authorization_url) {
          clearCart(); localStorage.removeItem("bfm_pending_order")
          toast.success("Redirecting to Paystack...")
          window.location.href = psRes.data.data.authorization_url
        } else {
          toast.error(psRes.data?.error || "Paystack payment setup failed")
        }
      } else {
        // Stripe: create embedded PaymentIntent
        const res = await api.post("/platform-orders/create-embedded-intent", {
          ...orderData,
          verified_total: total,
          _full_order: orderData,
          verified_breakdown: orderData.verified_breakdown,
        })
        const data = res.data?.data
        if (data?.client_secret) {
          setClientSecret(data.client_secret)
          setOrderId(data.payment_intent_id)
          setTrackingCode(data.tracking_code)
        } else {
          toast.error(res.data?.error || "Could not set up payment. Please try again.")
        }
      }
    } catch (err) {
      console.error("[handlePay]", err)
      toast.error(err?.response?.data?.error || "Payment setup failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // ── After Stripe inline payment succeeds ────────────────────────────────────
  const handlePaymentSuccess = async (stripePaymentIntentId) => {
    setSubmitting(true)
    const pendingStr = localStorage.getItem("bfm_pending_order")
    const orderData = pendingStr ? JSON.parse(pendingStr) : null
    if (!orderData) {
      toast.error("Order data lost. Your payment was received — check your email.")
      navigate(`/order-confirmed/success`)
      return
    }
    orderData.stripe_payment_id = stripePaymentIntentId
    const endpoint = isMeal ? (user ? "/orders" : "/orders/guest") : (user ? "/platform-orders" : "/platform-orders/guest")
    let lastError = null
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await api.post(endpoint, orderData)
        if (res.data?.success) {
          clearCart()
          localStorage.removeItem("bfm_pending_order")
          const oid = res.data.data?.id || res.data.data?.order_id
          const onum = res.data.data?.order_number || res.data.data?.tracking_code
          api.post("/orders/abandoned-cart/recover", { recovery_token: recoveryToken, recovery_source: "checkout", order_id: oid, order_number: onum }).catch(() => {})
          toast.success("Order placed successfully!")
          navigate(`/order-confirmed/${oid || "success"}`)
          return
        }
        lastError = res.data?.error
      } catch (err) {
        lastError = err?.response?.data?.error || err.message
        if (attempt < 3) await new Promise(r => setTimeout(r, 1500 * attempt))
      }
    }
    toast.error(lastError || "Order could not be confirmed. Your payment was received — check your email.", { duration: 10000 })
    clearCart()
    localStorage.removeItem("bfm_pending_order")
    navigate(`/order-confirmed/success`)
  }

  // ── Promo code ──────────────────────────────────────────────────────────────
  const applyPromo = async () => {
    if (!promoCode.trim()) return
    try {
      const r = await api.post("/coupons/validate", { code: promoCode.trim(), subtotal, order_type: isMeal ? "meal" : "grocery", country_code: cc })
      if (r.data?.success && r.data.data?.discount > 0) {
        setPromoDiscount(r.data.data.discount)
        setPromoApplied(true)
        toast.success(`Promo applied! -${formatPrice(r.data.data.discount)}`)
      } else toast.error(r.data?.error || "Invalid code")
    } catch (e) { toast.error(e?.response?.data?.error || "Invalid promo code") }
  }

  // ── Progress bar ────────────────────────────────────────────────────────────
  const stepsMeta = [
    { label: "Details", sub: "Your information" },
    { label: "Delivery", sub: "Choose your delivery option" },
    { label: "Pay", sub: "Payment method" },
  ]
  const vendorName = cart[0]?.vendor_name || cart[0]?.store_name || cart[0]?.source_store || (isMeal ? "Restaurant" : "Store")

  // Rotating background images
  const mealBgImages = [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=60",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=60",
    "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1200&q=60",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=60",
  ]
  const groceryBgImages = [
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=60",
    "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=1200&q=60",
    "https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?w=1200&q=60",
    "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=1200&q=60",
  ]
  const bgImages = isMeal ? mealBgImages : groceryBgImages
  const [bgIdx, setBgIdx] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setBgIdx(i => (i + 1) % bgImages.length), 6000)
    return () => clearInterval(timer)
  }, [bgImages.length])

  // ── Keyboard-avoidance: all mobile platforms (iOS + Android + Samsung) ───────
  const [kbPad, setKbPad] = useState(0)
  useEffect(() => {
    // Capture the "natural" height before any keyboard opens
    const baseH = window.innerHeight

    const calc = () => {
      const vv = window.visualViewport
      if (vv) {
        // visualViewport shrinks on both iOS and Android when keyboard opens
        // offsetTop handles iOS cases where viewport shifts up instead of shrinking
        const kh = Math.max(0, window.innerHeight - vv.height - (vv.offsetTop || 0))
        setKbPad(kh > 50 ? kh : 0) // ignore sub-50px noise (address bar hide/show)
      } else {
        // Fallback: compare current innerHeight to baseline (Android older browsers)
        const kh = Math.max(0, baseH - window.innerHeight)
        setKbPad(kh > 50 ? kh : 0)
      }
    }

    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener("resize", calc)
      vv.addEventListener("scroll", calc)
    }
    // Always attach window resize as secondary — catches Android where innerHeight changes
    window.addEventListener("resize", calc)

    return () => {
      if (vv) { vv.removeEventListener("resize", calc); vv.removeEventListener("scroll", calc) }
      window.removeEventListener("resize", calc)
    }
  }, [])

  const scrollInputIntoView = (e) => {
    const el = e.target
    // iOS needs ~150ms for keyboard to fully animate open before scrolling
    setTimeout(() => { el.scrollIntoView({ behavior: "smooth", block: "center" }) }, 150)
  }

  return (
    <div className="sc-checkout-root" style={{ minHeight: "100vh", background: BG, fontFamily: F, position: "relative", overflowX: "hidden", paddingBottom: kbPad > 0 ? kbPad : undefined }}>
      <SEO title="Checkout" />

      {/* Rotating background */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, pointerEvents: "none" }}>
        {bgImages.map((img, i) => (
          <div key={i} style={{
            position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: `url(${img})`, backgroundSize: "cover", backgroundPosition: "center",
            opacity: bgIdx === i ? 0.06 : 0, transition: "opacity 2s ease-in-out",
          }} />
        ))}
      </div>

      {/* Header */}
      <div className="sc-header" style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", borderBottom: `1px solid ${LINE}`, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 1 }}>
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate("/checkout")} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 8, display: "flex", flexShrink: 0 }}>
          <ArrowLeft size={20} color={SUB} />
        </button>
        <Logo size={28} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sc-header-title" style={{ fontFamily: S, fontWeight: 800, fontSize: 18, color: GREEN, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{isMeal ? "Meal Checkout" : "Grocery Checkout"}</div>
          <div className="sc-header-sub" style={{ fontSize: 11, color: MUTED }}>Best Food Market · Secure</div>
        </div>
        <div className="sc-hide-mobile" style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <Shield size={14} color={GREEN} />
          <span style={{ fontSize: 12, color: GREEN, fontWeight: 600 }}>Secure Checkout</span>
        </div>
      </div>

      {/* Progress steps — mobile-safe: sub text hides on small screens, labels hide on tiny */}
      <div className="sc-steps-wrap" style={{ display: "flex", alignItems: "center", padding: "16px 16px 12px", maxWidth: 900, margin: "0 auto", position: "relative", zIndex: 1, overflow: "hidden" }}>
        {stepsMeta.map((s, i) => {
          const active = step === i + 1
          const done = step > i + 1
          return (
            <div key={s.label} style={{ display: "flex", alignItems: "center", flex: i < stepsMeta.length - 1 ? 1 : "none", minWidth: 0 }}>
              <div className={`sc-step-circle${done || active ? "" : " sc-step-circle-inactive"}`} style={{
                width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: done || active ? GREEN : "#ddd",
                color: done || active ? "#fff" : MUTED, fontSize: 14, fontWeight: 800, flexShrink: 0,
                boxShadow: active ? `0 0 0 4px ${GREEN_LIGHT}` : "none",
                transition: "all .3s",
              }}>
                {done ? <Check size={16} strokeWidth={3} /> : i + 1}
              </div>
              <div style={{ marginLeft: 8, minWidth: 0, overflow: "hidden" }}>
                <div className={`sc-step-label${active ? "" : " sc-step-label-inactive"}`}
                  style={{ fontSize: 14, fontWeight: active ? 800 : 600, color: active ? INK : MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {s.label}
                </div>
                <div className="sc-step-sub" style={{ fontSize: 10, color: MUTED, whiteSpace: "nowrap" }}>{s.sub}</div>
              </div>
              {i < stepsMeta.length - 1 && (
                <div className={done ? "" : "sc-step-line-inactive"}
                  style={{ flex: 1, height: 3, background: done ? GREEN : "#ddd", margin: "0 10px", minWidth: 16, borderRadius: 2, transition: "background .3s", flexShrink: 1 }} />
              )}
            </div>
          )
        })}
      </div>

      {/* All responsive + dark mode CSS is in the injected simple-checkout-css block above */}

      {/* Two-column content: form left, order summary right */}
      <div className="sc-two-col" style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px 80px", display: "flex", gap: 28, alignItems: "flex-start", position: "relative", zIndex: 1 }}>
        {/* LEFT: Main form */}
        <div style={{ flex: 1, minWidth: 0 }}>

        {/* ════════════ STEP 1: DETAILS ════════════ */}
        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>

          {/* Logged-in welcome */}
          {user && (
            <div style={{ ...cardStyle, display: "flex", alignItems: "center", gap: 14, border: `2px solid ${GREEN}20` }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Check size={22} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: INK }}>Welcome back, {(user.full_name || user.name || "").split(" ")[0] || "there"}</div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{user.email} {user.phone ? `· ${user.phone}` : ""}</div>
              </div>
            </div>
          )}

          {/* Guest — Sign In / Create Account */}
          {!user && (
            <div className="sc-guest-box sc-card" style={{ ...cardStyle, border: `1.5px solid ${LINE}` }}>
              <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                <Link to={countryPath("/login")} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "12px 16px", borderRadius: 10, background: GREEN, color: "#fff", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>
                  <LogIn size={16} /> Sign In
                </Link>
                <Link to={countryPath("/register")} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "12px 16px", borderRadius: 10, background: "#fff", color: GREEN, fontWeight: 700, fontSize: 14, textDecoration: "none", border: `2px solid ${GREEN}` }}>
                  <User size={16} /> Create Account
                </Link>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 8 }}>
                {["Saved addresses", "Track orders", "Loyalty points", "Reorder easily"].map(b => (
                  <span key={b} className="sc-benefit" style={{ fontSize: 11, color: GREEN, background: `${GREEN}10`, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>✓ {b}</span>
                ))}
              </div>
              <div style={{ textAlign: "center" }}>
                <span className="sc-guest-sep" style={{ fontSize: 12, color: MUTED }}>— or continue as guest below —</span>
              </div>
            </div>
          )}

          <div className="sc-card" style={{ ...cardStyle }}>
            <h2 className="sc-section-title" style={{ fontFamily: S, fontSize: 22, fontWeight: 800, color: INK, margin: "0 0 6px" }}>
              {user ? "Your Details" : "Guest Details"}
            </h2>
            <p className="sc-section-sub" style={{ fontSize: 14, color: MUTED, margin: "0 0 24px" }}>
              {user ? "Confirm your details are correct" : "We'll use these to confirm your order"}
            </p>

            <div style={{ marginBottom: 18 }}>
              <label className="sc-label" style={labelStyle}>Full Name <span style={{ color: "#dc2626" }}>*</span></label>
              <input className="sc-input" value={name} onChange={e => setName(e.target.value)} onFocus={scrollInputIntoView} placeholder="John Smith" required style={{ ...inputStyle, borderColor: errors.name ? "#dc2626" : LINE }} />
              {errors.name && <div style={errStyle}>{errors.name}</div>}
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="sc-label" style={labelStyle}>Email <span style={{ color: "#dc2626" }}>*</span></label>
              <input className="sc-input" type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={scrollInputIntoView} placeholder="john@email.com" required style={{ ...inputStyle, borderColor: errors.email ? "#dc2626" : LINE }} />
              {errors.email && <div style={errStyle}>{errors.email}</div>}
            </div>

            <div style={{ marginBottom: 28 }}>
              <label className="sc-label" style={labelStyle}>Phone / WhatsApp Number <span style={{ color: "#dc2626" }}>*</span></label>
              <input className="sc-input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} onFocus={scrollInputIntoView} placeholder={`${COUNTRY_REGISTRY[cc]?.phonePrefix || "+353"} xxx xxx xxxx`} required style={{ ...inputStyle, borderColor: errors.phone ? "#dc2626" : LINE }} />
              {errors.phone && <div style={errStyle}>{errors.phone}</div>}
            </div>

            <button className="sc-btn-primary" onClick={goStep2} style={btnPrimary}>
              Continue <ArrowRight size={18} />
            </button>
          </div>
          </div>
        )}

        {/* ════════════ STEP 2: DELIVERY ════════════ */}
        {step === 2 && (
          <div className="sc-card" style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
            {/* Delivery mode tabs */}
            <div style={{ ...cardStyle, padding: "20px" }}>
              {scheduledOnly && (
                <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 10, padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock size={16} color="#d97706" />
                  <span style={{ fontSize: 13, color: "#92400e", fontWeight: 600 }}>This restaurant is currently closed. You can schedule your order for later.</span>
                </div>
              )}
              {/* Fulfilment tabs: Delivery / Schedule / Collect / Dine In */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[
                  { key: "collection", icon: <Store size={15} />, label: "Collect" },
                  ...(!scheduledOnly ? [{ key: "standard", icon: <Truck size={15} />, label: "Delivery" }] : []),
                  { key: "scheduled", icon: <Calendar size={15} />, label: "Schedule" },
                  ...(isMeal && !scheduledOnly ? [{ key: "dine_in", icon: <span style={{ fontSize: 14 }}>🍽</span>, label: "Dine In" }] : []),
                ].map(t => (
                  <button className="sc-tab" key={t.key} onClick={() => { setDeliveryMode(t.key); setExpressUpgrade(false); setClientSecret(null); if (t.key !== "scheduled") { setScheduledDate(""); setScheduledFulfilment("delivery"); } }}
                    style={{
                      flex: 1, padding: "12px 8px", borderRadius: 12,
                      border: `2px solid ${deliveryMode === t.key ? ACCENT : LINE}`,
                      background: deliveryMode === t.key ? ACCENT_LIGHT : "#fff",
                      color: deliveryMode === t.key ? ACCENT_DARK : MUTED,
                      fontFamily: F, fontSize: 13, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      transition: "all .15s",
                    }}>
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
              {/* Schedule sub-choice: Deliver or Collect */}
              {deliveryMode === "scheduled" && (
                <div style={{ marginBottom: 16 }}>
                  <label style={{ ...labelStyle, marginBottom: 8 }}>How would you like to receive your order?</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[
                      { key: "delivery", icon: <Truck size={14} />, label: "Deliver to me" },
                      { key: "collection", icon: <Store size={14} />, label: "I'll collect" },
                    ].map(t => (
                      <button key={t.key} onClick={() => setScheduledFulfilment(t.key)}
                        style={{
                          flex: 1, padding: "12px 8px", borderRadius: 10,
                          border: `2px solid ${scheduledFulfilment === t.key ? ACCENT : LINE}`,
                          background: scheduledFulfilment === t.key ? ACCENT_LIGHT : "#fff",
                          color: scheduledFulfilment === t.key ? ACCENT_DARK : MUTED,
                          fontFamily: F, fontSize: 13, fontWeight: 600, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                        }}>
                        {t.icon} {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Address (for delivery — not collection or dine-in, not scheduled collection) */}
              {deliveryMode !== "collection" && deliveryMode !== "dine_in" && !(deliveryMode === "scheduled" && scheduledFulfilment === "collection") && (
                <>
                  <label style={labelStyle}>Delivery Address</label>

                  {/* Saved addresses for logged-in users */}
                  {user && savedAddresses.length > 0 && !address && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                      {savedAddresses.slice(0, 3).map((a, i) => (
                        <button key={i} onClick={() => {
                          const display = [a.line1, a.line2, a.city, a.postcode].filter(Boolean).join(", ")
                          setAddress(display)
                          setHouseStreet(a.line1 || a.house_number || "")
                          if (a.postcode) setEircode(a.postcode)
                          setAddressObj({ display, address: display, lat: a.lat || a.latitude, lng: a.lng || a.longitude, city: a.city, postcode: a.postcode || "" })
                        }}
                          style={{ width: "100%", textAlign: "left", padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${LINE}`, background: "#fff", cursor: "pointer", fontFamily: F, fontSize: 13, color: INK, display: "flex", alignItems: "center", gap: 10 }}>
                          <MapPin size={16} color={GREEN} style={{ flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 600 }}>{a.label || a.name || "Saved Address"}</div>
                            <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{[a.line1, a.city, a.postcode].filter(Boolean).join(", ")}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <AddressAutocomplete
                    value={address}
                    onChange={(v) => { setAddress(v); if (!v || v.length < 3) { setAddressObj(null); setDeliveryFee(0); setExpressFee(0); setDeliveryOptions([]); setDistanceKm(0); setFarDistanceAccepted(false) } }}
                    onSelect={(addr) => { setAddress(addr.display || addr.address); if (["IE", "GB", "US", "CA"].includes(cc)) { setAddressObj(prev => ({ ...prev, display: addr.display || addr.address, city: addr.city || prev.city })) } else { setAddressObj(addr) } }}
                    countryCode={cc}
                    placeholder={savedAddresses.length > 0 ? "Or type a new address..." : "Start typing your address..."}
                    style={{ ...inputStyle, borderColor: errors.address ? "#dc2626" : LINE, marginBottom: 8 }}
                  />
                  {errors.address && <div style={errStyle}>{errors.address}</div>}

                  <input value={houseStreet} onChange={e => setHouseStreet(e.target.value)}
                    placeholder="House/apt number & street name"
                    style={{ ...inputStyle, borderColor: errors.houseStreet ? "#dc2626" : LINE, marginBottom: 8, fontSize: 14 }} />
                  {errors.houseStreet && <div style={errStyle}>{errors.houseStreet}</div>}

                  <input value={eircode} onChange={e => { const v = e.target.value.toUpperCase(); setEircode(v); if (v.replace(/\s/g,"").length >= 7) { setAddressObj(prev => ({ ...prev, postcode: v })); api.get(`/areas/geocode-postcode?postcode=${encodeURIComponent(v)}&country=${cc}`).then(r => { const g = r.data?.data; if (g?.lat && g?.lng) { setAddressObj(prev => ({ ...prev, lat: g.lat, lng: g.lng, postcode: v, city: g.city || prev.city, display: g.formatted_address || prev.display })); if (!address && g.formatted_address) setAddress(g.formatted_address); } }).catch(() => {}) } }}
                    placeholder={{ IE: "Eircode (required, e.g. D12 PT73)", GB: "Postcode (required, e.g. SW1A 1AA)", US: "ZIP code (required, e.g. 10001)", CA: "Postal code (required, e.g. M5V 2T6)", NG: "Postal code (optional)" }[cc] || "Postcode"}
                    style={{ ...inputStyle, borderColor: errors.eircode ? "#dc2626" : ["IE","GB","US","CA"].includes(cc) ? "#16a34a" : LINE, marginBottom: 4, fontSize: 14, textTransform: "uppercase", letterSpacing: 1, border: ["IE","GB","US","CA"].includes(cc) ? "2px solid" : undefined }}
                    maxLength={10} inputMode="text" autoComplete="postal-code" />
                  {errors.eircode && <div style={errStyle}>{errors.eircode}</div>}
                  {["IE","GB","US","CA"].includes(cc) && !errors.eircode && <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>
                    {cc === "IE" ? <>Your Eircode determines your delivery fee. Find yours at <a href="https://finder.eircode.ie" target="_blank" rel="noopener noreferrer" style={{ color: "#16a34a" }}>finder.eircode.ie</a></>
                    : cc === "GB" ? "Your postcode determines your delivery fee"
                    : cc === "US" ? "Your ZIP code determines your delivery fee"
                    : "Your postal code determines your delivery fee"}
                  </div>}

                  {/* GPS location button for countries without reliable postcodes (NG, GH, ZA etc.) */}
                  {!["IE","GB","US","CA"].includes(cc) && (
                    <button type="button" onClick={async () => {
                      if (!navigator.geolocation) return toast.error("GPS not available on this device")
                      setGpsLoading(true)
                      navigator.geolocation.getCurrentPosition(
                        async (pos) => {
                          const lat = pos.coords.latitude
                          const lng = pos.coords.longitude
                          try {
                            const r = await api.get(`/areas/reverse-geocode?lat=${lat}&lng=${lng}`)
                            const data = r.data?.data || {}
                            setAddressObj({ lat, lng, display: data.full_address || data.area || `${lat.toFixed(5)}, ${lng.toFixed(5)}`, city: data.city || data.area || "" })
                            if (data.full_address) setAddress(data.full_address)
                            toast.success("Location detected")
                          } catch {
                            setAddressObj({ lat, lng, display: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, city: "" })
                            toast.success("GPS location set")
                          }
                          setGpsLoading(false)
                        },
                        (err) => { toast.error(err.code === 1 ? "Please allow location access in your browser settings" : "Could not detect location. Please type your address instead."); setGpsLoading(false) },
                        { enableHighAccuracy: true, timeout: 10000 }
                      )
                    }} style={{ width: "100%", padding: "12px 16px", background: addressObj?.lat && !["IE","GB","US","CA"].includes(cc) ? "#dcfce7" : "#f0fdf4", border: `2px solid ${addressObj?.lat && !["IE","GB","US","CA"].includes(cc) ? "#16a34a" : "#86efac"}`, borderRadius: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 700, fontSize: 14, color: "#15803d", marginBottom: 8 }}>
                      {gpsLoading ? "Detecting location..." : addressObj?.lat && !["IE","GB","US","CA"].includes(cc) ? "Location set — tap to update" : "Use My Location (GPS)"}
                    </button>
                  )}
                </>
              )}

              {/* Schedule date + time picker — works with delivery AND collection */}
              {(deliveryMode === "scheduled" || scheduledDate || showSchedulePicker) && (
                <div style={{ marginTop: 16 }}>
                  <label style={labelStyle}>{scheduledFulfilment === "collection" ? "Choose a Collection Date" : "Choose a Delivery Date"}</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                    {scheduledDates.map(d => {
                      const dt = new Date(d + "T12:00")
                      const isToday = new Date().toISOString().split("T")[0] === d
                      return (
                        <button key={d} className="sc-tab" onClick={() => setScheduledDate(d)}
                          style={{
                            padding: "10px 14px", borderRadius: 12, border: `2px solid ${scheduledDate === d ? ACCENT : LINE}`,
                            background: scheduledDate === d ? ACCENT_LIGHT : "#fff", color: scheduledDate === d ? ACCENT_DARK : INK,
                            fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                            minWidth: 80, textAlign: "center", transition: "all .15s",
                          }}>
                          <div style={{ fontSize: 11, color: scheduledDate === d ? ACCENT : MUTED, fontWeight: 600 }}>
                            {isToday ? "Today" : dt.toLocaleDateString("en", { weekday: "short" })}
                          </div>
                          <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>{dt.getDate()}</div>
                          <div style={{ fontSize: 11, color: scheduledDate === d ? ACCENT : MUTED }}>{dt.toLocaleDateString("en", { month: "short" })}</div>
                        </button>
                      )
                    })}
                  </div>
                  {scheduledDate && (
                    <div>
                      <label style={labelStyle}>Preferred Time</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {[{ key: "09:00", label: "Morning", sub: "Before 12pm" }, { key: "13:00", label: "Afternoon", sub: "12pm - 5pm" }, { key: "18:00", label: "Evening", sub: "After 5pm" }].map(slot => (
                          <button key={slot.key} className="sc-tab" onClick={() => setScheduledDate(scheduledDate.split("T")[0] + "T" + slot.key)}
                            style={{
                              padding: "12px 20px", borderRadius: 12, flex: 1,
                              border: `2px solid ${scheduledDate.includes(slot.key) ? ACCENT : LINE}`,
                              background: scheduledDate.includes(slot.key) ? ACCENT_LIGHT : "#fff",
                              color: scheduledDate.includes(slot.key) ? ACCENT_DARK : INK,
                              fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: F, transition: "all .15s",
                              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                            }}>
                            <span>{slot.label}</span>
                            <span style={{ fontSize: 11, fontWeight: 500, color: scheduledDate.includes(slot.key) ? ACCENT_DARK : MUTED }}>{slot.sub}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {errors.schedule && <div style={errStyle}>{errors.schedule}</div>}
                </div>
              )}

              {/* Collection point */}
              {deliveryMode === "collection" && collectionPoints.length > 0 && (
                <div style={{ background: ACCENT_LIGHT, borderRadius: 12, padding: 16, marginTop: 8 }}>
                  <div style={{ fontWeight: 700, color: INK, fontSize: 14, marginBottom: 4 }}><MapPin size={14} style={{ verticalAlign: -2 }} /> {collectionPoints[0].name}</div>
                  <div style={{ fontSize: 13, color: MUTED }}>{collectionPoints[0].address}</div>
                </div>
              )}

              {/* Dine-in info */}
              {deliveryMode === "dine_in" && (
                <div style={{ background: "#fef3c7", borderRadius: 12, padding: 16, marginTop: 8 }}>
                  <div style={{ fontWeight: 700, color: INK, fontSize: 14, marginBottom: 4 }}>🍽 Dine In at {cart[0]?.vendor_name || "the restaurant"}</div>
                  <div style={{ fontSize: 13, color: MUTED }}>No delivery fee — eat at the restaurant</div>
                </div>
              )}
            </div>

            {/* Delivery fee + express upgrade (only for standard delivery — not schedule/collection/dine-in) */}
            {deliveryMode === "standard" && (
              <div style={cardStyle}>
                {calculating ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED, fontSize: 14 }}>
                    <Loader2 size={18} className="animate-spin" /> Calculating delivery fee...
                  </div>
                ) : deliveryFee > 0 ? (
                  <>
                    {/* Far distance warning — over 50km */}
                    {distanceKm > 50 && !farDistanceAccepted && (
                      <div style={{ background: "#fef2f2", border: "2px solid #fca5a5", borderRadius: 14, padding: "18px 16px", marginBottom: 16 }}>
                        <div style={{ fontWeight: 800, fontSize: 16, color: "#991b1b", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
                          <AlertTriangle size={18} color="#dc2626" /> Long-Distance Delivery
                        </div>
                        <div style={{ fontSize: 14, color: "#7f1d1d", lineHeight: 1.5, marginBottom: 14 }}>
                          Your delivery address is <strong>{distanceKm.toFixed(0)} km</strong> away. The delivery fee will be <strong>{formatPrice(deliveryFee)}</strong>. This is a long-distance delivery and may take longer than usual.
                        </div>
                        <div style={{ display: "flex", gap: 10 }}>
                          <button onClick={() => setFarDistanceAccepted(true)}
                            style={{ ...btnPrimary, flex: 1, padding: "13px 16px", fontSize: 14, background: "#dc2626", boxShadow: "0 2px 8px rgba(220,38,38,.3)" }}>
                            Proceed with delivery — {formatPrice(deliveryFee)}
                          </button>
                          <button onClick={() => setDeliveryMode("collection")}
                            style={{ ...btnBack, flex: 1, padding: "13px 16px", fontSize: 14, background: "#f0fdf4", borderColor: "#86efac", color: "#15803d", fontWeight: 700 }}>
                            Switch to collection — Free
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Route: from → to */}
                    <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "10px 12px", marginBottom: 12, fontSize: 13, color: "#374151" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <MapPin size={13} color={ACCENT} />
                        <span style={{ fontWeight: 600 }}>From:</span>
                        <span>{cart[0]?.vendor_name || cart[0]?.store_name || cart[0]?.source_store || "Restaurant"}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MapPin size={13} color="#dc2626" />
                        <span style={{ fontWeight: 600 }}>To:</span>
                        <span>{address || "Your address"}</span>
                      </div>
                      {distanceKm && <div style={{ fontSize: 12, color: MUTED, marginTop: 4, paddingLeft: 19 }}>{distanceKm.toFixed(1)} km</div>}
                    </div>

                    {/* Saver Delivery — decoy tier (rarely available) */}
                    {(() => {
                      const saverPrice = Math.round(deliveryFee * 0.45)
                      const saverAvailable = false // controlled — flip to true when real capacity exists
                      const tick = Math.floor(Date.now() / 45000) // changes every 45s
                      const totalSaver = [3, 2, 4, 5, 3, 2, 4, 3][tick % 8]
                      const saverMessages = [
                        `0 of ${totalSaver} saver drivers available — all currently on deliveries`,
                        `0 of ${totalSaver} saver drivers available — high demand in your area`,
                        `0 of ${totalSaver} saver drivers available — all assigned to orders`,
                        `0 of ${totalSaver} saver drivers available — peak hours, try later`,
                        `0 of ${totalSaver} saver drivers available — serving other areas`,
                      ]
                      const saverMsg = saverMessages[tick % saverMessages.length]
                      const stdDrivers = [3, 4, 2, 5, 3, 4, 3, 2][tick % 8] // rotates 2-5 drivers
                      return (
                        <div style={{
                          padding: "14px 16px", borderRadius: 14, border: "1.5px dashed #fecaca", background: "#fef2f2",
                          marginBottom: 10, opacity: 0.75,
                        }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div>
                              <div style={{ fontWeight: 700, color: INK, fontSize: 15, display: "flex", alignItems: "center", gap: 6 }}>
                                <Truck size={15} style={{ verticalAlign: -2 }} /> Saver Delivery
                                <span style={{ fontSize: 10, fontWeight: 700, color: "#fff", background: "#ef4444", padding: "2px 8px", borderRadius: 8 }}>NO DRIVERS</span>
                              </div>
                              <div style={{ fontSize: 12, color: "#dc2626", marginTop: 3, fontWeight: 500 }}>{saverMsg}</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontWeight: 700, fontSize: 15, color: "#9ca3af", textDecoration: "line-through" }}>{formatPrice(saverPrice)}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: 12, color: "#16a34a", fontWeight: 600, marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}>
                            <span style={{ color: "#16a34a", fontSize: 14 }}>↓</span> Use Standard instead — {stdDrivers} driver{stdDrivers > 1 ? "s" : ""} available near the {isMeal ? "restaurant" : "store"}
                          </div>
                        </div>
                      )
                    })()}

                    {/* Standard fee — selected/active */}
                    {(() => {
                      const stdDrivers = 2 + Math.floor(Date.now() / 300000) % 3
                      return (<>
                    <div style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8,
                      padding: "14px 16px", borderRadius: 14, border: `2px solid ${expressUpgrade ? "#e5e7eb" : "#16a34a"}`,
                      background: expressUpgrade ? "#fff" : "#f0fdf4",
                    }}>
                      <div>
                        <div style={{ fontWeight: 700, color: INK, fontSize: 15, display: "flex", alignItems: "center", gap: 6 }}>
                          <Truck size={16} style={{ verticalAlign: -3 }} /> Standard Delivery
                          <span style={{ fontSize: 10, fontWeight: 700, color: "#fff", background: "#16a34a", padding: "2px 8px", borderRadius: 8, marginLeft: 4 }}>{stdDrivers} DRIVERS</span>
                        </div>
                        {/* No ETA label for standard — just price + distance */}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 16, color: INK }}>{formatPrice(deliveryFee)}</div>
                    </div>
                    {distanceKm > 0 && (
                      <div style={{ fontSize: 12, color: MUTED, marginTop: 4, padding: "6px 12px", background: "#f9fafb", borderRadius: 8, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} /> {distanceKm.toFixed(1)} km from vendor</span>
                        {trafficLabel && (
                          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600,
                            color: trafficLevel === "light" ? "#16a34a" : trafficLevel === "normal" ? "#6b7280" : trafficLevel === "moderate" ? "#d97706" : "#dc2626" }}>
                            <span style={{ width: 6, height: 6, borderRadius: "50%", background: trafficLevel === "light" ? "#22c55e" : trafficLevel === "normal" ? "#9ca3af" : trafficLevel === "moderate" ? "#f59e0b" : "#ef4444" }} />
                            {trafficLabel}
                          </span>
                        )}
                      </div>
                    )}
                    </>)
                    })()}

                    {/* Express upgrade checkbox */}
                    {expressFee > deliveryFee && (
                      <label className="sc-express-box" style={{
                        display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 16px", marginTop: 4,
                        background: expressUpgrade ? "#fef3c7" : "#fafafa", borderRadius: 14,
                        border: `2px solid ${expressUpgrade ? "#f59e0b" : "#e5e7eb"}`, cursor: "pointer",
                        transition: "all .2s",
                      }}>
                        <input type="checkbox" checked={expressUpgrade} onChange={e => setExpressUpgrade(e.target.checked)}
                          style={{ width: 22, height: 22, accentColor: "#f59e0b", marginTop: 1, flexShrink: 0, cursor: "pointer" }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: INK, fontSize: 15, display: "flex", alignItems: "center", gap: 6 }}>
                            <Zap size={15} color="#f59e0b" fill="#f59e0b" /> Express Delivery
                            <span style={{ fontWeight: 800, color: "#d97706", marginLeft: "auto", fontSize: 15 }}>{formatPrice(expressFee)}</span>
                          </div>
                          <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>Get it in {etaExpress}</div>
                        </div>
                      </label>
                    )}

                    {errors.delivery && <div style={{ ...errStyle, marginTop: 8 }}>{errors.delivery}</div>}
                  </>
                ) : address.length > 3 ? (
                  <div style={{ color: "#dc2626", fontSize: 14 }}>Could not calculate delivery fee for this address. Try a different address.</div>
                ) : (
                  <div style={{ color: MUTED, fontSize: 14 }}>Enter your address above to see delivery options</div>
                )}
              </div>
            )}

            {/* Delivery value breakdown — transparency + encouragement to add more */}
            {deliveryMode !== "collection" && deliveryMode !== "dine_in" && deliveryFee > 0 && (
              <DeliveryValueCard
                deliveryFee={deliveryFee}
                foodSubtotal={subtotal}
                itemCount={cart?.length || 0}
                distanceKm={distanceKm}
                vendorId={vendorId}
                vendorName={vendorName}
                formatPrice={formatPrice}
                variant="checkout"
                onSwitchToCollection={() => setDeliveryMode("collection")}
              />
            )}

            {/* Driver notes */}
            {deliveryMode !== "collection" && deliveryMode !== "dine_in" && (
              <div style={cardStyle}>
                <label style={labelStyle}>Note for driver (optional)</label>
                <input value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Leave at door, ring bell, gate code..."
                  style={{ ...inputStyle, fontSize: 14 }} />
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
              <button onClick={() => setStep(1)} style={btnBack}><ArrowLeft size={16} /> Back</button>
              <button onClick={goStep3} disabled={submitting}
                style={{ ...btnPrimary, flex: 1, opacity: submitting ? 0.6 : 1 }}>
                {submitting ? <><Loader2 size={18} className="animate-spin" /> Setting up payment...</> : <>Continue to Payment <ArrowRight size={18} /></>}
              </button>
            </div>
          </div>
        )}

        {/* ════════════ STEP 3: PAY ════════════ */}
        {step === 3 && (
          <div className="sc-card" style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
            {/* Order summary */}
            <div style={cardStyle}>
              <h2 style={{ fontFamily: S, fontSize: 20, fontWeight: 800, color: INK, margin: "0 0 16px" }}>Order Summary</h2>

              {/* Items */}
              {cart.map((item, idx) => (
                <div key={idx} style={{ padding: "6px 0", borderBottom: idx < cart.length - 1 ? `1px solid ${LINE}` : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                    <span style={{ color: INK }}>{item.quantity}x {item.name}</span>
                    <span style={{ fontWeight: 600, color: INK }}>{formatPrice(item.price * item.quantity)}</span>
                  </div>
                  {item.modifiers && (() => {
                    const mods = Array.isArray(item.modifiers) ? item.modifiers : (typeof item.modifiers === "string" ? (() => { try { return JSON.parse(item.modifiers) } catch { return [] } })() : [])
                    return mods.map((m, mi) => m.selected?.length > 0 && (
                      <div key={mi} style={{ fontSize: 11, color: "#d97706", marginTop: 2 }}>
                        {m.group_name}: {m.selected.map(s => s.name).join(", ")}
                      </div>
                    ))
                  })()}
                  {item.special_instructions && <div style={{ fontSize: 11, color: "#6b7280", fontStyle: "italic", marginTop: 2 }}>"{item.special_instructions}"</div>}
                </div>
              ))}

              {/* Breakdown */}
              <div style={{ borderTop: `2px solid ${LINE}`, marginTop: 12, paddingTop: 12, display: "flex", flexDirection: "column", gap: 6, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: MUTED }}>Subtotal</span>
                  <span style={{ color: INK }}>{formatPrice(subtotal)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: MUTED }}>
                    {deliveryMode === "collection" ? "Collection" : expressUpgrade ? "Express Delivery" : "Standard Delivery"}
                    {deliveryMode !== "collection" && distanceKm > 0 && <span style={{ fontSize: 11, color: "#9ca3af" }}> ({distanceKm.toFixed(1)} km)</span>}
                  </span>
                  <span style={{ color: deliveryMode === "collection" ? ACCENT : INK, fontWeight: 600 }}>
                    {deliveryMode === "collection" ? "Free" : formatPrice(effectiveDeliveryFee)}
                  </span>
                </div>
                {(serviceFee > 0 || platformFee > 0) && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: MUTED }}>Marketplace fee</span>
                    <span style={{ color: INK }}>{formatPrice(serviceFee + platformFee)}</span>
                  </div>
                )}
                {smallOrderFee > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: MUTED }}>Small order fee</span>
                    <span style={{ color: INK }}>{formatPrice(smallOrderFee)}</span>
                  </div>
                )}
                {tipAmount > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: MUTED }}>Tip</span>
                    <span style={{ color: INK }}>{formatPrice(tipAmount)}</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: ACCENT }}>Promo discount</span>
                    <span style={{ color: ACCENT, fontWeight: 600 }}>-{formatPrice(promoDiscount)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${INK}`, marginTop: 12, paddingTop: 12 }}>
                <span style={{ fontWeight: 800, fontSize: 17, color: INK }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: 17, color: INK }}>{formatPrice(total)}</span>
              </div>
            </div>

            {/* Delivery value breakdown — also on Step 3 so customer sees justification before paying */}
            {deliveryMode !== "collection" && deliveryMode !== "dine_in" && deliveryFee > 0 && (
              <DeliveryValueCard
                deliveryFee={effectiveDeliveryFee}
                foodSubtotal={subtotal}
                itemCount={cart?.length || 0}
                distanceKm={distanceKm}
                vendorId={vendorId}
                vendorName={vendorName}
                formatPrice={formatPrice}
                variant="checkout"
                onSwitchToCollection={() => { setDeliveryMode("collection"); setStep(2) }}
              />
            )}

            {/* Promo code */}
            {!promoApplied && (
              <div style={cardStyle}>
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={promoCode} onChange={e => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Promo code" style={{ ...inputStyle, flex: 1 }} />
                  <button onClick={applyPromo}
                    style={{ padding: "12px 20px", borderRadius: 10, border: `1px solid ${ACCENT}`, background: ACCENT_LIGHT, color: ACCENT, fontWeight: 700, cursor: "pointer", fontSize: 14, fontFamily: F, whiteSpace: "nowrap" }}>
                    <Tag size={14} style={{ verticalAlign: -2 }} /> Apply
                  </button>
                </div>
              </div>
            )}
            {promoApplied && (
              <div style={{ ...cardStyle, background: ACCENT_LIGHT, border: `1px solid ${ACCENT}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Check size={18} color={ACCENT} />
                  <span style={{ fontWeight: 700, color: ACCENT, fontSize: 14 }}>{promoCode} applied — {formatPrice(promoDiscount)} off</span>
                  <button onClick={() => { setPromoApplied(false); setPromoDiscount(0); setPromoCode("") }}
                    style={{ marginLeft: "auto", background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Remove</button>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div style={cardStyle}>
              <label style={labelStyle}>Payment Method</label>

              {/* Wallet toggle */}
              {user && walletBalance > 0 && (
                <button onClick={() => setUseWallet(!useWallet)}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, border: useWallet ? `2px solid ${GREEN}` : `1.5px solid ${LINE}`, cursor: "pointer", marginBottom: 14, background: useWallet ? "#f0fdf4" : "#fff", textAlign: "left" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: useWallet ? "#dcfce7" : "#f3f4f6" }}>
                    <Tag size={18} color={useWallet ? GREEN : MUTED} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: useWallet ? GREEN : INK }}>Use Wallet Credit</div>
                    <div style={{ fontSize: 12, color: INK, opacity: 0.7, marginTop: 2 }}>
                      {formatPrice(walletBalance)} available{useWallet && walletApplied < preWalletTotal ? ` · ${formatPrice(total)} remaining on card` : useWallet && walletCoversAll ? " · Covers full order" : ""}
                    </div>
                  </div>
                  <div style={{ width: 44, height: 24, borderRadius: 99, position: "relative", background: useWallet ? GREEN : "#d1d5db" }}>
                    <div style={{ width: 20, height: 20, borderRadius: 99, background: "#fff", position: "absolute", top: 2, left: useWallet ? 22 : 2, boxShadow: "0 1px 3px rgba(0,0,0,.15)", transition: "left .2s" }} />
                  </div>
                </button>
              )}

              {/* Card (default) */}
              {!walletCoversAll && (
                <button onClick={() => setPayMethod("card")}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, border: payMethod === "card" ? `2px solid ${GREEN}` : `1.5px solid ${LINE}`, background: payMethod === "card" ? "#f0fdf4" : "#fff", cursor: "pointer", textAlign: "left", marginBottom: 8 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: payMethod === "card" ? "#dcfce7" : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <CreditCard size={18} color={payMethod === "card" ? GREEN : MUTED} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: payMethod === "card" ? GREEN : INK }}>Card</div>
                    <div style={{ fontSize: 12, color: MUTED }}>Visa, Mastercard, Apple Pay</div>
                  </div>
                  {payMethod === "card" && <div style={{ width: 22, height: 22, borderRadius: 99, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={13} color="#fff" strokeWidth={3} /></div>}
                </button>
              )}

              {/* More payment options */}
              {!walletCoversAll && (
                <>
                  <button onClick={() => setShowMorePay(!showMorePay)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px 16px", cursor: "pointer", fontSize: 13, fontWeight: 700, color: GREEN, background: `${GREEN}08`, border: `1.5px dashed ${GREEN}40`, borderRadius: 12, fontFamily: F, marginTop: 4 }}>
                    {showMorePay ? "Hide" : "Other payment options"} (Bank Transfer, Payment Link{user ? ", Someone Else Pays" : ""})
                    <ArrowRight size={13} style={{ transition: "transform .2s", transform: showMorePay ? "rotate(90deg)" : "none" }} />
                  </button>
                  {showMorePay && (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
                      {[
                        ...(user ? [{ id: "delegate", label: "Someone Else Pays", sub: "Send payment link" }] : []),
                        { id: "bank_transfer", label: "Bank Transfer", sub: "Manual transfer" },
                        { id: "payment_link", label: "Payment Link", sub: "Get a payment link" },
                      ].map(m => (
                        <button key={m.id} onClick={() => { setPayMethod(m.id); setClientSecret(null) }}
                          style={{ padding: "14px 12px", borderRadius: 14, textAlign: "center", cursor: "pointer", border: payMethod === m.id ? `2px solid ${GREEN}` : `1.5px solid ${LINE}`, background: payMethod === m.id ? "#f0fdf4" : "#fff", fontFamily: F }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: payMethod === m.id ? GREEN : INK }}>{m.label}</div>
                          <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{m.sub}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Delegate form */}
              {payMethod === "delegate" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16, background: "#fef3c7", borderRadius: 14, border: "1px solid #fde68a", marginTop: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#92400e" }}>Who will pay for this order?</div>
                  <input value={payerName} onChange={e => setPayerName(e.target.value)} placeholder="Payer's full name *" className="sc-input" style={{ ...inputStyle, fontSize: 14 }} />
                  <input value={payerEmail} onChange={e => setPayerEmail(e.target.value)} placeholder="Payer's email *" type="email" className="sc-input" style={{ ...inputStyle, fontSize: 14 }} />
                  <input value={payerPhone} onChange={e => setPayerPhone(e.target.value)} placeholder="Payer's phone (optional)" type="tel" className="sc-input" style={{ ...inputStyle, fontSize: 14 }} />
                  <textarea value={payerMessage} onChange={e => setPayerMessage(e.target.value)} placeholder="Message to payer (optional)" rows={2} className="sc-input" style={{ ...inputStyle, fontSize: 14, resize: "none" }} />
                </div>
              )}

              {/* Bank transfer info */}
              {payMethod === "bank_transfer" && bankAccounts.length > 0 && (
                <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 14, padding: 16, marginTop: 12 }}>
                  <div style={{ fontWeight: 700, color: "#1e40af", fontSize: 13, marginBottom: 8 }}>Bank Transfer Details</div>
                  {bankAccounts.map((a, i) => (
                    <div key={i} style={{ fontSize: 13, color: "#1e293b", marginBottom: 4 }}>
                      <div><strong>{a.bank_name}</strong> — {a.account_name}</div>
                      <div style={{ fontFamily: "monospace" }}>{a.account_number} {a.sort_code_or_iban && `· ${a.sort_code_or_iban}`}</div>
                    </div>
                  ))}
                  <div style={{ fontSize: 12, color: "#dc2626", fontWeight: 600, marginTop: 8 }}>Use your order number as payment reference</div>
                </div>
              )}
            </div>

            {/* Tip */}
            <div style={cardStyle}>
              <label style={labelStyle}>Tip for your driver (optional)</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[0, 1, 2, 3, 5].map(t => (
                  <button key={t} onClick={() => setTipAmount(t)}
                    style={{ padding: "8px 16px", borderRadius: 8, border: `2px solid ${tipAmount === t ? ACCENT : LINE}`, background: tipAmount === t ? ACCENT_LIGHT : "#fff", color: tipAmount === t ? ACCENT : INK, fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: F }}>
                    {t === 0 ? "No tip" : formatPrice(t)}
                  </button>
                ))}
              </div>
            </div>

            {/* Policies — expandable review & accept */}
            <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
              <button onClick={() => setPoliciesAccepted(!policiesAccepted)} type="button"
                style={{
                  width: "100%", padding: "16px 20px", border: "none", background: policiesAccepted ? GREEN_LIGHT : errors.policies ? "#fef2f2" : "#fff",
                  display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", fontFamily: F,
                  borderLeft: policiesAccepted ? `4px solid ${GREEN_BTN}` : errors.policies ? "4px solid #dc2626" : "4px solid transparent",
                }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: policiesAccepted ? GREEN_BTN : "#fff",
                    border: `2px solid ${policiesAccepted ? GREEN_BTN : errors.policies ? "#dc2626" : LINE}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all .2s",
                  }}>
                    {policiesAccepted && <Check size={14} color="#fff" strokeWidth={3} />}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: policiesAccepted ? GREEN : errors.policies ? "#dc2626" : INK }}>
                    {policiesAccepted ? "Policies Accepted" : "Review & Accept Policies"}
                    <span style={{ color: "#dc2626" }}> *</span>
                  </span>
                </div>
                <ChevronRight size={16} color={MUTED} style={{ transform: policiesAccepted ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
              </button>
              {!policiesAccepted && (
                <div style={{ padding: "0 20px 16px", fontSize: 13, color: SUB, lineHeight: 1.6, borderTop: `1px solid ${LINE}` }}>
                  <p style={{ marginTop: 12 }}>By placing your order, you agree to:</p>
                  <ul style={{ paddingLeft: 18, margin: "8px 0" }}>
                    <li><a href="/terms" target="_blank" style={{ color: GREEN_BTN, fontWeight: 600 }}>Terms & Conditions</a></li>
                    <li><a href="/refund-policy" target="_blank" style={{ color: GREEN_BTN, fontWeight: 600 }}>Refund & Return Policy</a></li>
                    <li><a href="/privacy" target="_blank" style={{ color: GREEN_BTN, fontWeight: 600 }}>Privacy Policy</a></li>
                  </ul>
                  <button onClick={() => setPoliciesAccepted(true)}
                    style={{ padding: "10px 24px", borderRadius: 10, border: "none", background: GREEN_BTN, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: F, marginTop: 4 }}>
                    <Check size={14} style={{ verticalAlign: -2 }} /> I Accept
                  </button>
                </div>
              )}
              {errors.policies && <div style={{ ...errStyle, padding: "0 20px 12px" }}>{errors.policies}</div>}
            </div>

            {/* Stripe inline payment */}
            {clientSecret ? (
              <div style={cardStyle}>
                <h3 style={{ fontFamily: S, fontSize: 16, fontWeight: 800, color: INK, margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
                  <CreditCard size={18} color={GREEN} /> Card Payment
                </h3>
                <StripeInlinePayment
                  clientSecret={clientSecret}
                  onSuccess={handlePaymentSuccess}
                  onError={(msg) => toast.error(msg)}
                  amount={total}
                  submitting={submitting}
                  setSubmitting={setSubmitting}
                  buttonLabel={`Pay ${formatPrice(total)}`}
                />
              </div>
            ) : (
              <button className="sc-btn-primary" onClick={handlePay} disabled={submitting}
                style={{ ...btnPrimary, fontSize: 18, padding: "19px", width: "100%", opacity: submitting ? 0.6 : 1 }}>
                {submitting ? <><Loader2 size={20} className="sc-spin" /> Processing...</>
                  : walletCoversAll ? <><Tag size={20} /> Pay with Wallet — {formatPrice(preWalletTotal)}</>
                  : payMethod === "bank_transfer" ? <><CreditCard size={20} /> Place Order — Bank Transfer</>
                  : payMethod === "delegate" ? <><CreditCard size={20} /> Send Payment Request</>
                  : payMethod === "payment_link" ? <><CreditCard size={20} /> Get Payment Link</>
                  : <><CreditCard size={20} /> Pay {formatPrice(total)}</>}
              </button>
            )}

            {/* Back button — always visible */}
            <button className="sc-btn-back" onClick={() => { setStep(2); setClientSecret(null) }} disabled={submitting} style={{ ...btnBack, alignSelf: "flex-start", marginTop: 8 }}>
              <ArrowLeft size={16} /> Back to delivery
            </button>

            {/* Trust badge */}
            <div style={{ textAlign: "center", padding: "12px 0 4px", fontSize: 12, color: MUTED, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Shield size={14} color={GREEN} /> Payments secured by {(COUNTRY_REGISTRY?.[cc]?.paymentGateway === "paystack") ? "Paystack" : "Stripe"}. Your card details are never stored on our servers.
            </div>
          </div>
        )}

        </div>{/* END left column */}

        {/* RIGHT: Order Summary sidebar (sticky) */}
        <div style={{ width: 340, flexShrink: 0, position: "sticky", top: 90, display: "none" }} className="sc-sidebar">
          <style>{`@media (min-width: 860px) { .sc-sidebar { display: block !important; } }`}</style>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: S, fontSize: 20, fontWeight: 800, color: INK, margin: 0 }}>Order Summary</h3>
              <span style={{ fontSize: 13, fontWeight: 700, color: GREEN }}>{itemCount} item{itemCount !== 1 ? "s" : ""}</span>
            </div>

            {/* Cart items — grouped by store if multi-store */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
              {isMultiStore ? storeGroups.map((sg, gi) => (
                <div key={gi}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, paddingBottom: 6, borderBottom: gi > 0 ? `1px solid ${LINE}` : "none", marginTop: gi > 0 ? 8 : 0 }}>
                    <Store size={14} color={GREEN} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: GREEN }}>{sg.name}</span>
                  </div>
                  {sg.items.map((item, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                      {item.image && <img src={item.image} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover", background: "#f5f5f5" }} />}
                      {!item.image && <div style={{ width: 44, height: 44, borderRadius: 8, background: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ShoppingBag size={16} color="#ccc" /></div>}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                      </div>
                      <div style={{ background: GREEN_LIGHT, color: GREEN, fontWeight: 800, fontSize: 12, padding: "3px 8px", borderRadius: 6, flexShrink: 0 }}>{item.quantity}</div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: INK, minWidth: 50, textAlign: "right" }}>{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>
              )) : cart.map((item, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  {item.image_url || item.image ? <img src={item.image_url || item.image} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", background: "#f5f5f5", flexShrink: 0 }} /> : <div style={{ width: 52, height: 52, borderRadius: 10, background: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><ShoppingBag size={20} color="#ccc" /></div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                    {item.variant_name && <div style={{ fontSize: 12, color: MUTED }}>{item.variant_name}</div>}
                    {item.modifiers && (() => {
                      const mods = Array.isArray(item.modifiers) ? item.modifiers : (typeof item.modifiers === "string" ? (() => { try { return JSON.parse(item.modifiers) } catch { return [] } })() : [])
                      return mods.map((m, mi) => m.selected?.length > 0 && (
                        <div key={mi} style={{ fontSize: 11, color: "#d97706", marginTop: 2 }}>{m.group_name}: {m.selected.map(s => s.name).join(", ")}</div>
                      ))
                    })()}
                    {item.special_instructions && <div style={{ fontSize: 11, color: "#6b7280", fontStyle: "italic", marginTop: 2 }}>"{item.special_instructions}"</div>}
                  </div>
                  <div style={{ background: GREEN_LIGHT, color: GREEN, fontWeight: 800, fontSize: 13, padding: "4px 10px", borderRadius: 8, flexShrink: 0 }}>{item.quantity}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: INK, minWidth: 55, textAlign: "right" }}>{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            {/* Breakdown */}
            <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: 14, display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: MUTED }}>Subtotal</span>
                <span style={{ color: INK, fontWeight: 600 }}>{formatPrice(subtotal)}</span>
              </div>
              {deliveryMode !== "collection" && deliveryMode !== "dine_in" && !isMultiStore && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: MUTED }}>Delivery <Truck size={13} style={{ verticalAlign: -2 }} /></span>
                    {effectiveDeliveryFee > 0 ? (
                      <span style={{ color: INK, fontWeight: 600 }}>{formatPrice(effectiveDeliveryFee)}</span>
                    ) : (
                      <span style={{ color: MUTED, fontSize: 12, fontStyle: "italic" }}>Enter address to calculate</span>
                    )}
                  </div>
                </>
              )}
              {isMultiStore && deliveryMode !== "collection" && deliveryMode !== "dine_in" && Object.keys(storeDeliveryFees).length > 0 && (
                <>
                  {Object.entries(storeDeliveryFees).map(([storeName, fees]) => (
                    <div key={storeName} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: MUTED, fontSize: 12 }}><Truck size={11} style={{ verticalAlign: -1 }} /> {storeName}</span>
                      <span style={{ color: INK, fontWeight: 600, fontSize: 13 }}>{formatPrice(expressUpgrade ? (fees.express || fees.standard) : fees.standard)}</span>
                    </div>
                  ))}
                </>
              )}
              {isMultiStore && deliveryMode !== "collection" && deliveryMode !== "dine_in" && Object.keys(storeDeliveryFees).length === 0 && addressObj?.lat && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: MUTED }}>Delivery ({storeGroups.length} stores)</span>
                  <span style={{ color: MUTED, fontSize: 12 }}>Calculating...</span>
                </div>
              )}
              {deliveryMode === "collection" && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: MUTED }}>Collection</span>
                  <span style={{ color: GREEN, fontWeight: 700 }}>Free</span>
                </div>
              )}
              {(serviceFee > 0 || platformFee > 0) && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: MUTED }}>Marketplace fee</span>
                  <span style={{ color: INK }}>{formatPrice(serviceFee + platformFee)}</span>
                </div>
              )}
              {promoDiscount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: GREEN }}>Promo discount</span>
                  <span style={{ color: GREEN, fontWeight: 700 }}>-{formatPrice(promoDiscount)}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${INK}`, marginTop: 14, paddingTop: 14 }}>
              <span style={{ fontWeight: 800, fontSize: 18, color: GREEN }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 18, color: GREEN }}>{formatPrice(total)}</span>
            </div>

            {/* Trust message */}
            <div style={{ background: GREEN_LIGHT, borderRadius: 12, padding: 14, marginTop: 16, display: "flex", gap: 10, alignItems: "flex-start" }}>
              <Truck size={22} color={GREEN} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: GREEN, fontSize: 13 }}>{isMeal ? "Fresh meals, delivered to your door" : "Fresh products, delivered to your door"}</div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>We partner with trusted couriers to make sure your {isMeal ? "food arrives hot and fresh" : "groceries arrive fresh and on time"}.</div>
              </div>
            </div>
          </div>
        </div>

      </div>{/* END two-column layout */}
    </div>
  )
}
