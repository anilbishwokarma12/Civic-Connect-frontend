import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Circle } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
})

const createCustomIcon = (color = '#2563eb') => L.divIcon({
  html: `<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;background:${color};
    border:2px solid white;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  className: '', iconSize: [24, 24], iconAnchor: [12, 24], popupAnchor: [0, -24]
})

const statusColors = {
  pending: '#f59e0b', approved: '#3b82f6', assigned: '#8b5cf6',
  in_progress: '#f97316', completed: '#10b981', rejected: '#ef4444'
}

const LocationPicker = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      if (onLocationSelect) onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng })
    }
  })
  return null
}

const ComplaintMap = ({
  complaints = [], center = [20.5937, 78.9629], zoom = 5,
  selectedLocation, onLocationSelect, showHeatmap = false, height = '400px'
}) => {
  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {onLocationSelect && <LocationPicker onLocationSelect={onLocationSelect} />}

        {complaints.map((complaint, i) => {
          if (!complaint.location?.lat || !complaint.location?.lng) return null
          const color = statusColors[complaint.status] || '#3b82f6'
          return (
            <Marker
              key={complaint._id || i}
              position={[complaint.location.lat, complaint.location.lng]}
              icon={createCustomIcon(color)}
            >
              <Popup>
                <div className="p-1">
                  <p className="font-semibold text-sm">{complaint.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{complaint.category}</p>
                  <span className="inline-block text-xs px-2 py-0.5 rounded-full mt-1"
                    style={{ background: `${color}20`, color }}>
                    {complaint.status}
                  </span>
                </div>
              </Popup>
            </Marker>
          )
        })}

        {selectedLocation && (
          <>
            <Marker position={[selectedLocation.lat, selectedLocation.lng]}
              icon={createCustomIcon('#10b981')} />
            <Circle
              center={[selectedLocation.lat, selectedLocation.lng]}
              radius={500} color="#10b981" fillColor="#10b981" fillOpacity={0.1} />
          </>
        )}
      </MapContainer>
    </div>
  )
}

export default ComplaintMap