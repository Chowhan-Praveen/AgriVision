import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import { Button, Card, Badge, statusTone } from './ui'
import type { Field } from '../types'
import { Link } from 'react-router-dom'

interface FarmMapProps {
  fields: Field[]
  totalFields: number
  totalArea: number
  activeSensors: number
}

const statusColor: Record<string, string> = {
  HEALTHY: '#16a34a',
  MODERATE: '#d97706',
  ATTENTION: '#dc2626',
}

export default function FarmOverviewMap({ fields, totalFields, totalArea, activeSensors }: FarmMapProps) {
  const center: [number, number] = [11.0168, 76.9558]
  const mapped = fields.filter((f) => f.latitude && f.longitude)

  return (
    <Card title="Farm Overview" className="h-full">
      <div className="overflow-hidden rounded-xl border border-gray-100">
        <MapContainer center={center} zoom={11} scrollWheelZoom={false} className="h-64 w-full z-0 lg:h-72">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mapped.map((field) => (
            <CircleMarker
              key={field.id}
              center={[field.latitude!, field.longitude!]}
              radius={12}
              pathOptions={{
                color: statusColor[field.status] || '#16a34a',
                fillColor: statusColor[field.status] || '#16a34a',
                fillOpacity: 0.7,
              }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold">{field.name}</p>
                  <p>{field.cropType}</p>
                  <Badge tone={statusTone(field.status)}>{field.status}</Badge>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total Fields" value={String(totalFields)} />
        <Stat label="Total Area" value={`${totalArea} acres`} />
        <Stat label="Active Sensors" value={String(activeSensors)} />
        <div className="flex items-end">
          <Link to="/fields" className="w-full">
            <Button variant="outline" className="w-full">
              View All Fields
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {fields.slice(0, 4).map((f) => (
          <div key={f.id} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2.5 py-1.5 text-xs">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: statusColor[f.status] || '#16a34a' }}
            />
            <span className="font-medium text-gray-800">
              {f.name} – {f.cropType}
            </span>
            <Badge tone={statusTone(f.status)}>{f.status}</Badge>
          </div>
        ))}
      </div>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-50/60 px-3 py-2.5">
      <p className="text-[11px] font-medium uppercase tracking-wide text-brand-700/70">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  )
}
