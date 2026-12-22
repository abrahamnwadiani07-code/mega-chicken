import { useState, useEffect, useRef } from "react"
import { MapPin, Loader2 } from "lucide-react"
import { api } from "./bfm-shims"

/**
 * AddressAutocomplete — universal address suggestion input.
 * Dual provider: tries backend Mapbox first (better house-number + Eircode support),
 * uses Google Maps Geocoding API via backend proxy.
 * Country-aware: restricts results to the active country.
 *
 * Props:
 *   value        — current input value
 *   onChange      — (fullAddress: string) => void
 *   onSelect      — (address: { display, street, city, state, postcode, country, lat, lng }) => void
 *   countryCode   — ISO 2-letter (IE, GB, NG, CA, US) — restricts results
 *   placeholder   — input placeholder
 *   label         — optional label above input
 *   style/className — passed to wrapper
 */
export default function AddressAutocomplete({
  value = "", onChange, onSelect, countryCode = "IE",
  placeholder = "Start typing your address...", label, style, className,
  inputStyle, disabled,
}) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState([])
  const [provider, setProvider] = useState("") // "google", "mapbox", "osm"
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(-1)
  const [eircodeArea, setEircodeArea] = useState(null) // { eircode, area } — shows house number field after Eircode selection
  const [houseNum, setHouseNum] = useState("")
  const debounceRef = useRef(null)
  const wrapperRef = useRef(null)

  // Sync external value
  useEffect(() => { setQuery(value) }, [value])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const search = async (q) => {
    if (q.length < 3) { setResults([]); setOpen(false); return }
    setLoading(true)
    try {
      const cc = (countryCode || "IE").toLowerCase()
      let mapped = []

      // Check if query looks like an Eircode/postcode (e.g. D22 H1W3, A65 F4E2, K32 T861)
      const cleanQ = q.trim().toUpperCase()
      const isEircode = /^[A-Z]\d{2}\s?[A-Z0-9]{4}$/i.test(cleanQ)
      // Also match partial routing keys like D22, D24, K32
      const isRoutingKey = /^[A-Z]\d{2}$/i.test(cleanQ)
      // Also match UK postcodes like BT1 1AA, SW1A 1AA
      const isUKPostcode = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(cleanQ)
      const isPostcode = isEircode || isRoutingKey || isUKPostcode

      // For Eircodes/postcodes: use Mapbox directly (best Eircode support)
      const MAPBOX_PK = import.meta.env.VITE_MAPBOX_PK || ""
      if (isPostcode) {
        try {
          const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(cleanQ)}.json?access_token=${MAPBOX_PK}&country=${cc}&types=address,place,locality,postcode,neighborhood,poi&limit=6&language=en`
          const mbRes = await fetch(mbUrl)
          const mbJson = await mbRes.json()
          mapped = (mbJson.features || []).map(f => ({
            display: f.place_name,
            street: f.text || "",
            city: (f.context || []).find(c => c.id?.startsWith("place"))?.text || "",
            state: (f.context || []).find(c => c.id?.startsWith("region"))?.text || "",
            postcode: (f.context || []).find(c => c.id?.startsWith("postcode"))?.text || cleanQ,
            country: (f.context || []).find(c => c.id?.startsWith("country"))?.text || "",
            lat: f.center?.[1],
            lng: f.center?.[0],
            _fromPostcode: true,
            _originalQuery: cleanQ,
          }))
          if (mapped.length) setProvider("mapbox")
        } catch {}
      }

      // For regular addresses: try backend Google/Mapbox autocomplete
      if (!mapped.length && !isEircode && !isRoutingKey) {
        try {
          const r = await api.get(`/areas/autocomplete?q=${encodeURIComponent(q)}&country=${cc}`)
          if (r.data?.data?.length) {
            mapped = r.data.data.map(r => ({
              display: r.display || r.label || r.address,
              street: r.street || r.address?.split(",")[0] || "",
              city: r.city || "",
              state: r.state || "",
              postcode: r.postcode || "",
              country: r.country || cc.toUpperCase(),
              lat: r.lat,
              lng: r.lng,
            }))
            if (mapped.length) setProvider("google")
          }
        } catch {}
      }

      // Google Maps only (via backend proxy)

      setResults(mapped)
      setOpen(mapped.length > 0)
      setHighlighted(-1)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const v = e.target.value
    setQuery(v)
    onChange?.(v)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(v), 350)
  }

  const houseRef = useRef(null)

  const handleSelect = (addr) => {
    // If result came from a postcode/Eircode search, show house number input
    if (addr._fromPostcode) {
      const eircode = addr._originalQuery || (query || "").trim().toUpperCase()
      const area = addr.display.replace(/,?\s*Ireland$/i, "").replace(/,?\s*United Kingdom$/i, "").trim()
      setEircodeArea({ eircode, area, addr })
      setHouseNum("")
      setOpen(false)
      setTimeout(() => { houseRef.current?.focus() }, 100)
      return
    }
    setEircodeArea(null)
    setQuery(addr.display)
    onChange?.(addr.display)
    onSelect?.(addr)
    setOpen(false)
  }

  const confirmEircodeAddress = () => {
    if (!eircodeArea) return
    const parts = [houseNum.trim(), eircodeArea.area, eircodeArea.eircode].filter(Boolean)
    const full = parts.join(", ")
    setQuery(full)
    onChange?.(full)
    onSelect?.({ ...eircodeArea.addr, display: full, street: houseNum.trim() })
    setEircodeArea(null)
    setHouseNum("")
  }

  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlighted(h => Math.min(h + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlighted(h => Math.max(h - 1, 0))
    } else if (e.key === "Enter" && highlighted >= 0) {
      e.preventDefault()
      handleSelect(results[highlighted])
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <div ref={wrapperRef} style={{ position: "relative", ...style }} className={className}>
      {label && (
        <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "var(--text-caption, #6b7280)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <MapPin size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-caption, #9ca3af)", pointerEvents: "none" }} />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => { if (results.length > 0) setOpen(true) }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          style={{
            width: "100%", padding: "10px 14px 10px 36px", border: "1.5px solid #e5e7eb",
            borderRadius: 12, fontSize: 14, outline: "none", boxSizing: "border-box",
            background: disabled ? "#f3f4f6" : "#fff", color: "var(--text-heading, #111)",
            ...(inputStyle || {}),
          }}
        />
        {loading && (
          <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)" }}>
            <Loader2 size={15} color="#9ca3af" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div style={{
          position: "absolute", left: 0, right: 0, top: "100%", marginTop: 4,
          background: "#fff", border: "1px solid var(--card-border, #e5e7eb)", borderRadius: 14,
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 9999,
          maxHeight: 260, overflowY: "auto",
        }}>
          {results.map((addr, i) => (
            <button
              key={i}
              onClick={() => handleSelect(addr)}
              onMouseEnter={() => setHighlighted(i)}
              style={{
                display: "flex", alignItems: "flex-start", gap: 10, width: "100%",
                padding: "10px 14px", border: "none", cursor: "pointer", textAlign: "left",
                background: highlighted === i ? "#f3f4f6" : "#fff",
                borderBottom: i < results.length - 1 ? "1px solid #f3f4f6" : "none",
                borderRadius: i === 0 ? "14px 14px 0 0" : i === results.length - 1 ? "0 0 14px 14px" : 0,
              }}
            >
              <MapPin size={14} color="#0B8F52" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "var(--text-heading, #111)", lineHeight: 1.3 }}>
                  {addr.street || addr.city || addr.display.split(",")[0]}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--text-caption, #9ca3af)", lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {addr.postcode
                    ? [addr.city, addr.state, addr.postcode].filter(Boolean).join(", ")
                    : [addr.city, addr.state].filter(Boolean).join(", ") || addr.display.split(",").slice(1, 3).join(",").trim()
                  }
                </p>
              </div>
            </button>
          ))}
          {results.some(r => r._fromPostcode) && (
            <div style={{ padding: "6px 14px", fontSize: 11, color: "#0B8F52", fontWeight: 600, background: "#E8F6EE", borderTop: "1px solid #E7EAE7" }}>
              Select an area, then enter your house number / street
            </div>
          )}
          <div style={{ padding: "4px 14px 6px", fontSize: 9, color: "#d1d5db", textAlign: "right" }}>
            {provider === "google" ? "Powered by Google" : provider === "mapbox" ? "Powered by Mapbox" : "Powered by OpenStreetMap"}
          </div>
        </div>
      )}

      {/* Eircode: house number prompt after area selection */}
      {eircodeArea && (
        <div style={{ marginTop: 8, padding: 14, background: "#E8F6EE", borderRadius: 14, border: "1px solid #BBF7D0" }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#076B3E", margin: "0 0 4px" }}>
            Area: {eircodeArea.area}
          </p>
          <p style={{ fontSize: 12, color: "#6E7A70", margin: "0 0 10px" }}>
            Add your house number or street name to complete the address
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={houseRef}
              type="text"
              value={houseNum}
              onChange={e => setHouseNum(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); confirmEircodeAddress() } }}
              placeholder="e.g. 89 Adamstown Blvd"
              style={{ flex: 1, border: "1.5px solid #BBF7D0", borderRadius: 10, padding: "10px 12px", fontSize: 14, outline: "none", background: "#fff" }}
            />
            <button type="button" onClick={confirmEircodeAddress}
              style={{ padding: "10px 16px", borderRadius: 10, background: "#0B8F52", color: "#fff", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
              Confirm
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
