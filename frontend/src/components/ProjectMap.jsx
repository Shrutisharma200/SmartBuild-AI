import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet'
import L from 'leaflet'

const markerIcon = L.divIcon({
  className: '',
  html: `<div style="
    width: 18px;
    height: 18px;
    background: #ff813d;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 1px 5px #555;
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9]
})

function MapBounds({ locations }) {
  const map = useMap()

  useEffect(() => {
    if (locations.length === 1) {
      map.setView(
        [locations[0].lat, locations[0].lng],
        13
      )
    } else if (locations.length > 1) {
      const bounds = L.latLngBounds(
        locations.map(location => [
          location.lat,
          location.lng
        ])
      )

      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [locations, map])

  return null
}

export default function ProjectMap({ projects = [] }) {
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    const getLocations = async () => {
      setLoading(true)

      try {
        const locationGroups = new Map()

        // Projects ko location ke according group karna
        projects.forEach(project => {
          const location = project.location?.trim()

          if (!location) return

          const key = location.toLowerCase()

          if (!locationGroups.has(key)) {
            locationGroups.set(key, {
              location,
              projects: []
            })
          }

          locationGroups.get(key).projects.push({
            name: project.name || 'Unnamed Project',
            status: project.status || 'Not specified'
          })
        })

        const results = []

        for (const group of locationGroups.values()) {
          if (cancelled) return

          const cacheKey =
            `project-map-${group.location.toLowerCase()}`

          let coordinates = null
          const cached = localStorage.getItem(cacheKey)

          if (cached) {
            try {
              coordinates = JSON.parse(cached)
            } catch {
              localStorage.removeItem(cacheKey)
            }
          }

          if (!coordinates) {
            try {
              const url =
                `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(group.location)}`

              const response = await fetch(url)

              if (response.ok) {
                const data = await response.json()

                if (data.length > 0) {
                  coordinates = {
                    lat: Number(data[0].lat),
                    lng: Number(data[0].lon)
                  }

                  localStorage.setItem(
                    cacheKey,
                    JSON.stringify(coordinates)
                  )
                }
              }
            } catch (error) {
              console.error(
                'Location lookup failed:',
                group.location,
                error
              )
            }

            await new Promise(resolve =>
              setTimeout(resolve, 1100)
            )
          }

          if (coordinates) {
            results.push({
              ...group,
              ...coordinates
            })
          }
        }

        if (!cancelled) {
          setLocations(results)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    getLocations()

    return () => {
      cancelled = true
    }
  }, [projects])

  return (
    <div
      className="card p-3 p-lg-4 mb-4"
      style={{
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        boxShadow: '0 2px 8px rgba(15,23,42,0.04)'
      }}
    >
      <h5 className="fw-bold mb-1">Project Locations</h5>

      <small className="text-secondary d-block mb-3">
        Map view of your construction project sites
      </small>

      {loading && (
        <p className="text-secondary">
          Loading project locations...
        </p>
      )}

      {!loading && locations.length === 0 && (
        <p className="text-secondary mb-3">
          No project locations found on the map.
          Check that your project location contains a valid city or address.
        </p>
      )}

      <MapContainer
        center={[22.8046, 86.2029]}
        zoom={5}
        scrollWheelZoom={true}
        style={{
          height: '260px',
          width: '100%',
          borderRadius: '10px',
          zIndex: 1
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBounds locations={locations} />

        {locations.map((location, index) => (
          <Marker
            key={`${location.location}-${index}`}
            position={[location.lat, location.lng]}
            icon={markerIcon}
          >
            <Popup>
              <div>
                <strong>Projects at {location.location}</strong>

                {location.projects.map((project, projectIndex) => (
                  <div
                    key={projectIndex}
                    style={{
                      borderTop: '1px solid #ddd',
                      marginTop: '6px',
                      paddingTop: '6px'
                    }}
                  >
                    <strong>{project.name}</strong>
                    <br />
                    <span>Status: {project.status}</span>
                  </div>
                ))}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
