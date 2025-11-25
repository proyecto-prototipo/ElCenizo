import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { readStorage } from '../../../lib/storage'
import { Lote, STORAGE_KEYS, Animal } from '../../../types/entities'

// Ensure marker icons load when bundled by using CDN paths
const MARKER_ICON = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png'
const MARKER_ICON_RETINA = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png'
const MARKER_SHADOW = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({
  iconUrl: MARKER_ICON,
  iconRetinaUrl: MARKER_ICON_RETINA,
  shadowUrl: MARKER_SHADOW,
})

export default function LotesMap({ height = 320 }: { height?: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<any | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Create map
    mapRef.current = L.map(containerRef.current, { zoomControl: true })

    // Add OpenStreetMap tiles (public)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current)

    // Read lotes and animals from storage
    const lotes = readStorage<Lote[]>(STORAGE_KEYS.lotes, [])
    const animals = readStorage<Animal[]>(STORAGE_KEYS.animals, [])

    if (!lotes || lotes.length === 0) {
      // set a default view if no lotes
      mapRef.current.setView([0, 0], 2)
      return
    }

  const markers: any[] = []

    lotes.forEach((lote) => {
      if (typeof lote.lat !== 'number' || typeof lote.lng !== 'number') return

      const count = animals.filter((a) => a.loteId === lote.id).length
      const alertCount = 0 // placeholder; replace with alerts integration

      const popupHtml = `
        <div style="min-width:160px">
          <strong>${lote.nombre}</strong><br/>
          <small>${lote.id}</small>
          <hr/>
          <div>N° animales: <strong>${count}</strong></div>
          <div>Alertas: <strong>${alertCount}</strong></div>
        </div>
      `

      const marker = L.marker([lote.lat, lote.lng]).bindPopup(popupHtml)
      marker.addTo(mapRef.current!)
      markers.push(marker)
    })

    // Fit bounds to markers
    try {
      const group = L.featureGroup(markers)
      if (markers.length) {
        mapRef.current.fitBounds(group.getBounds().pad(0.2))
      }
    } catch (err) {
      console.warn('[LotesMap] fitBounds failed', err)
    }

    const handleResize = () => {
      setTimeout(() => {
        mapRef.current?.invalidateSize()
      }, 200)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  return <div ref={containerRef} style={{ height, width: '100%' }} className="rounded-xl" />
}
