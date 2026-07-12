import { useEffect, useRef } from 'react'
import L from 'leaflet'

// Fix Leaflet default marker icon broken by bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

/**
 * Interactive Leaflet map showing:
 *  - Pickup pin (blue)
 *  - Airport pin (red)
 *  - Driving route line (if routeGeometry provided)
 *
 * Props:
 *  pickupLat, pickupLng   — pickup coordinates
 *  airportLat, airportLng — airport coordinates
 *  pickupLabel            — popup text for pickup
 *  airportLabel           — popup text for airport
 *  routeGeometry          — GeoJSON geometry string from OSRM
 */
export default function RouteMap({
  pickupLat, pickupLng,
  airportLat, airportLng,
  pickupLabel = 'Pickup',
  airportLabel = 'Airport',
  routeGeometry,
}) {
  const mapRef    = useRef(null)
  const mapObj    = useRef(null)

  useEffect(() => {
    if (!pickupLat || !pickupLng || !airportLat || !airportLng) return

    // Initialise map only once
    if (!mapObj.current) {
      mapObj.current = L.map(mapRef.current, { zoomControl: true })

      // OpenStreetMap tiles — free, no key
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(mapObj.current)
    }

    const map = mapObj.current

    // Clear previous layers except tile layer
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.GeoJSON || layer instanceof L.Polyline) {
        map.removeLayer(layer)
      }
    })

    // Custom icons
    const blueIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
    })
    const redIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
    })

    // Markers
    const pickupMarker  = L.marker([pickupLat, pickupLng], { icon: blueIcon })
      .addTo(map).bindPopup(`<b>🚗 Pickup</b><br/>${pickupLabel}`)

    const airportMarker = L.marker([airportLat, airportLng], { icon: redIcon })
      .addTo(map).bindPopup(`<b>✈️ Airport</b><br/>${airportLabel}`)

    // Route line
    if (routeGeometry) {
      try {
        const geojson = typeof routeGeometry === 'string'
          ? JSON.parse(routeGeometry) : routeGeometry

        L.geoJSON(geojson, {
          style: { color: '#2563eb', weight: 4, opacity: 0.75 },
        }).addTo(map)
      } catch (e) {
        // If geometry fails, draw a straight dashed line as fallback
        L.polyline(
          [[pickupLat, pickupLng], [airportLat, airportLng]],
          { color: '#2563eb', weight: 3, dashArray: '8, 8', opacity: 0.6 }
        ).addTo(map)
      }
    } else {
      // No geometry — draw straight dashed line
      L.polyline(
        [[pickupLat, pickupLng], [airportLat, airportLng]],
        { color: '#2563eb', weight: 3, dashArray: '8, 8', opacity: 0.6 }
      ).addTo(map)
    }

    // Fit map to show both markers
    const bounds = L.latLngBounds(
      [pickupLat, pickupLng],
      [airportLat, airportLng]
    )
    map.fitBounds(bounds, { padding: [40, 40] })

    // Open popups on click
    pickupMarker.openPopup()

  }, [pickupLat, pickupLng, airportLat, airportLng, routeGeometry, pickupLabel, airportLabel])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mapObj.current) {
        mapObj.current.remove()
        mapObj.current = null
      }
    }
  }, [])

  return (
    <div
      ref={mapRef}
      className="w-full rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
      style={{ height: '320px' }}
      aria-label="Route map"
    />
  )
}
