import { useState, useEffect } from "react"
import { Truck, Users, ShoppingBag, ChevronDown, ChevronUp, MapPin, Clock, Plus, Info } from "lucide-react"
import { api } from "./bfm-shims"

/**
 * DeliveryValueCard — Shows delivery fee transparency + encourages higher order value.
 *
 * 4 parts:
 *   Part 1: Fee breakdown (where your money goes)
 *   Part 2: Pick up vs delivery comparison
 *   Part 3: Group order — split the cost
 *   Part 4: Add more items — same delivery fee
 *
 * Props:
 *   deliveryFee     — actual delivery fee (number, > 0)
 *   foodSubtotal    — food items total before fees
 *   itemCount       — number of items in cart
 *   distanceKm      — delivery distance in km
 *   vendorId        — vendor ID for suggested items
 *   vendorName      — vendor business name
 *   vendorAddress   — vendor pickup address
 *   formatPrice     — currency formatter function
 *   onAddItem       — callback when user clicks "+ Add" on a suggestion
 *   cartItemIds     — array of menu_item_ids already in cart (to exclude from suggestions)
 *   variant         — "checkout" | "cart" | "floating" (controls which parts show)
 *   onSwitchToCollection — callback to switch fulfilment to collection
 */
export default function DeliveryValueCard({
  deliveryFee, foodSubtotal, itemCount, distanceKm, vendorId, vendorName, vendorAddress,
  formatPrice, onAddItem, cartItemIds = [], variant = "checkout", onSwitchToCollection,
}) {
  const [suggestions, setSuggestions] = useState([])
  const [expanded, setExpanded] = useState(false)
  const [addingId, setAddingId] = useState(null)

  const fp = formatPrice || ((v) => `€${Number(v).toFixed(2)}`)
  const ratio = foodSubtotal > 0 ? deliveryFee / foodSubtotal : 999
  const perItem = itemCount > 0 ? deliveryFee / itemCount : deliveryFee

  // Load suggested items from the vendor
  useEffect(() => {
    if (!vendorId || !deliveryFee) return
    const exclude = (cartItemIds || []).join(",")
    api.get(`/vendors/${vendorId}/suggested-items${exclude ? `?exclude=${exclude}` : ""}`)
      .then(r => setSuggestions((r.data?.data || []).slice(0, 4)))
      .catch(() => {})
  }, [vendorId, cartItemIds?.length])

  if (!deliveryFee || deliveryFee <= 0) return null

  // Fee breakdown percentages (industry standard split)
  const driverPay = Math.round(deliveryFee * 0.65 * 100) / 100
  const fuelCost = Math.round(deliveryFee * 0.20 * 100) / 100
  const insuranceCost = Math.round(deliveryFee * 0.10 * 100) / 100
  const platformCost = Math.round((deliveryFee - driverPay - fuelCost - insuranceCost) * 100) / 100

  // Pick-up cost estimate (fuel + time)
  const roundTripKm = (distanceKm || 10) * 2
  const fuelEstimate = Math.round(roundTripKm * 0.15 * 100) / 100 // ~€0.15/km
  const driveMinutes = Math.round(roundTripKm * 2) // ~2 min/km urban
  const timeCostEstimate = Math.round(driveMinutes / 60 * 15 * 100) / 100 // €15/hr value

  // ── Part 1: Fee Breakdown ──
  const FeeBreakdown = () => (
    <div style={{ background: "#f8fafc", borderRadius: 12, padding: "14px 16px", marginTop: 8 }}>
      <button onClick={() => setExpanded(!expanded)} style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", border: "none", background: "none", cursor: "pointer", padding: 0 }}>
        <Info size={14} style={{ color: "#6b7280" }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Why {fp(deliveryFee)}?</span>
        {expanded ? <ChevronUp size={14} style={{ color: "#9ca3af", marginLeft: "auto" }} /> : <ChevronDown size={14} style={{ color: "#9ca3af", marginLeft: "auto" }} />}
      </button>
      {expanded && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { label: "Driver compensation", amount: driverPay, pct: 65, color: "#16a34a" },
              { label: "Fuel & vehicle", amount: fuelCost, pct: 20, color: "#2563eb" },
              { label: "Insurance", amount: insuranceCost, pct: 10, color: "#7c3aed" },
              { label: "Service", amount: platformCost, pct: 5, color: "#f59e0b" },
            ].map(r => (
              <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: `${r.pct}%`, minWidth: 20, maxWidth: "60%", height: 6, borderRadius: 3, background: r.color }} />
                <span style={{ fontSize: 11, color: "#6b7280", flex: 1 }}>{r.label}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#374151" }}>{fp(r.amount)}</span>
              </div>
            ))}
          </div>
          {distanceKm > 0 && (
            <div style={{ display: "flex", gap: 12, marginTop: 10, padding: "8px 0 0", borderTop: "1px solid #e5e7eb" }}>
              <span style={{ fontSize: 11, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}><MapPin size={12} /> {distanceKm.toFixed(1)} km</span>
              <span style={{ fontSize: 11, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}><Clock size={12} /> 45-60 min</span>
              <span style={{ fontSize: 11, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}><Truck size={12} /> Door to door</span>
            </div>
          )}
        </div>
      )}
    </div>
  )

  // ── Part 2: Pick Up vs Delivery Comparison ──
  const PickupComparison = () => {
    if (!distanceKm || distanceKm < 5) return null
    return (
      <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12, padding: "14px 16px", marginTop: 10 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: "#92400e", margin: 0 }}>Is delivery worth it?</p>
        <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
          <div style={{ flex: 1, background: "#fff", borderRadius: 8, padding: "10px 12px", border: "1px solid #e5e7eb" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", margin: "0 0 6px" }}>Pick up yourself</p>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "2px 0" }}>{roundTripKm} km round trip</p>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "2px 0" }}>~{fp(fuelEstimate)} fuel</p>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "2px 0" }}>{driveMinutes} min drive</p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", margin: "6px 0 0" }}>~{fp(fuelEstimate + timeCostEstimate)} total*</p>
            <p style={{ fontSize: 9, color: "#9ca3af", margin: "2px 0 0" }}>*Including your time at €15/hr</p>
          </div>
          <div style={{ flex: 1, background: "#f0fdf4", borderRadius: 8, padding: "10px 12px", border: "2px solid #22c55e" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#166534", margin: "0 0 6px" }}>We deliver</p>
            <p style={{ fontSize: 11, color: "#6b7280", margin: "2px 0" }}>Stay home</p>
            <p style={{ fontSize: 11, color: "#6b7280", margin: "2px 0" }}>Door to door</p>
            <p style={{ fontSize: 11, color: "#6b7280", margin: "2px 0" }}>Hot & fresh</p>
            <p style={{ fontSize: 12, fontWeight: 700, color: "#166534", margin: "6px 0 0" }}>{fp(deliveryFee)}</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Part 3: Group Order Split ──
  const GroupOrderSplit = () => {
    if (ratio < 0.5) return null // Only show when delivery > 50% of food
    return (
      <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 12, padding: "14px 16px", marginTop: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Users size={14} style={{ color: "#2563eb" }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#1e40af" }}>Split delivery with friends</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[2, 3, 4].map(n => (
            <div key={n} style={{ flex: 1, textAlign: "center", background: "#fff", borderRadius: 8, padding: "8px 4px", border: n === 2 ? "2px solid #2563eb" : "1px solid #e5e7eb" }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: "#1e40af", margin: 0 }}>{fp(deliveryFee / n)}</p>
              <p style={{ fontSize: 10, color: "#6b7280", margin: "2px 0 0" }}>{n} people</p>
              {n === 2 && <p style={{ fontSize: 9, color: "#2563eb", fontWeight: 600, margin: "2px 0 0" }}>Popular</p>}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Part 4: Add More Items ──
  const AddMoreItems = () => {
    if (ratio < 0.4) return null // Only show when delivery > 40% of food
    const perItemAfter2 = itemCount > 0 ? deliveryFee / (itemCount + 1) : deliveryFee
    const perItemAfter3 = itemCount > 0 ? deliveryFee / (itemCount + 2) : deliveryFee
    return (
      <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 12, padding: "14px 16px", marginTop: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <ShoppingBag size={14} style={{ color: "#92400e" }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#92400e" }}>Delivery is fixed at {fp(deliveryFee)} — add more, same fee!</span>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: suggestions.length > 0 ? 10 : 0 }}>
          <div style={{ flex: 1, textAlign: "center", background: ratio > 0.6 ? "#fef2f2" : "#fff", borderRadius: 8, padding: "6px 4px", border: "1px solid #e5e7eb" }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: ratio > 0.6 ? "#dc2626" : "#374151", margin: 0 }}>{fp(perItem)}</p>
            <p style={{ fontSize: 10, color: "#6b7280", margin: "2px 0 0" }}>per item now</p>
          </div>
          <div style={{ flex: 1, textAlign: "center", background: "#fff", borderRadius: 8, padding: "6px 4px", border: "1px solid #e5e7eb" }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#374151", margin: 0 }}>{fp(perItemAfter2)}</p>
            <p style={{ fontSize: 10, color: "#6b7280", margin: "2px 0 0" }}>+1 item</p>
          </div>
          <div style={{ flex: 1, textAlign: "center", background: "#f0fdf4", borderRadius: 8, padding: "6px 4px", border: "2px solid #22c55e" }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: "#166534", margin: 0 }}>{fp(perItemAfter3)}</p>
            <p style={{ fontSize: 10, color: "#6b7280", margin: "2px 0 0" }}>+2 items ✓</p>
          </div>
        </div>
        {suggestions.length > 0 && (
          <div>
            <p style={{ fontSize: 11, color: "#92400e", fontWeight: 600, margin: "0 0 6px" }}>Popular from {vendorName}:</p>
            <div style={{ display: "flex", gap: 6, overflowX: "auto" }}>
              {suggestions.map(s => (
                <button key={s.id} disabled={addingId === s.id} onClick={async () => {
                  setAddingId(s.id)
                  try { await onAddItem?.(s) } finally { setTimeout(() => setAddingId(null), 500) }
                }} style={{
                  display: "flex", alignItems: "center", gap: 6, background: "#fff", border: "1px solid #d1d5db",
                  borderRadius: 8, padding: "6px 10px", cursor: "pointer", whiteSpace: "nowrap", fontSize: 12,
                  opacity: addingId === s.id ? 0.5 : 1, transition: "opacity 0.2s",
                }}>
                  {s.image_url && <img src={s.image_url} alt="" style={{ width: 24, height: 24, borderRadius: 4, objectFit: "cover" }} />}
                  <span style={{ fontWeight: 600, color: "#374151" }}>{s.name}</span>
                  <span style={{ color: "#6b7280" }}>{fp(s.price)}</span>
                  <Plus size={12} style={{ color: "#22c55e" }} />
                </button>
              ))}
            </div>
          </div>
        )}
        {onSwitchToCollection && (
          <button onClick={onSwitchToCollection} style={{ marginTop: 8, width: "100%", padding: "8px 12px", background: "none", border: "1px dashed #d1d5db", borderRadius: 8, cursor: "pointer", fontSize: 11, color: "#6b7280" }}>
            Or collect for FREE from {vendorName || "the restaurant"}
          </button>
        )}
      </div>
    )
  }

  // ── Floating Bar (menu page) ──
  if (variant === "floating") {
    if (ratio < 0.4) return null
    return (
      <div style={{
        position: "fixed", bottom: 70, left: "50%", transform: "translateX(-50%)",
        background: "#1e293b", color: "#fff", borderRadius: 16, padding: "10px 20px",
        display: "flex", alignItems: "center", gap: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        zIndex: 999, maxWidth: "95vw", fontSize: 13,
      }}>
        <ShoppingBag size={16} />
        <span><strong>{itemCount} item{itemCount !== 1 ? "s" : ""}</strong> {fp(foodSubtotal)}</span>
        <span style={{ color: "#94a3b8" }}>·</span>
        <span>Delivery <strong>{fp(deliveryFee)}</strong> fixed</span>
        <span style={{ color: "#94a3b8" }}>·</span>
        <span style={{ color: "#fbbf24" }}>Add more — same fee!</span>
      </div>
    )
  }

  // ── Cart variant (Parts 3 + 4) ──
  if (variant === "cart") {
    return (
      <div>
        <GroupOrderSplit />
        <AddMoreItems />
      </div>
    )
  }

  // ── Checkout variant (Parts 1 + 2) ──
  return (
    <div>
      <FeeBreakdown />
      <PickupComparison />
    </div>
  )
}
