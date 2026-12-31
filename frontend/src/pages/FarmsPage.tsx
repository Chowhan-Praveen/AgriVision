import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { MapPinned, Plus, Pencil, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Skeleton,
} from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import { farmService } from '../services'
import { getApiErrorMessage } from '../services/api'
import type { Farm } from '../types'

const emptyForm = {
  name: '',
  location: '',
  areaAcres: '',
  description: '',
}

export default function FarmsPage() {
  const { toast } = useToast()
  const { t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [farms, setFarms] = useState<Farm[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editing, setEditing] = useState<Farm | null>(null)
  const [deleting, setDeleting] = useState<Farm | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setFarms(await farmService.getAll())
    } catch (error) {
      toast(getApiErrorMessage(error, 'Could not load farms'), 'error')
      setFarms([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    const state = location.state as { openCreate?: boolean } | null
    if (state?.openCreate) {
      openCreate()
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.state])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (farm: Farm) => {
    setEditing(farm)
    setForm({
      name: farm.name,
      location: farm.location,
      areaAcres: String(farm.areaAcres ?? ''),
      description: farm.description || '',
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.location.trim() || !form.areaAcres) {
      toast('Please fill in all required fields', 'warning')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      location: form.location.trim(),
      areaAcres: Number(form.areaAcres),
      description: form.description.trim() || undefined,
    }
    try {
      if (editing) {
        const updated = await farmService.update(editing.id, payload)
        setFarms((prev) => prev.map((f) => (f.id === editing.id ? { ...f, ...updated } : f)))
        toast('Farm updated successfully', 'success')
      } else {
        const created = await farmService.create(payload)
        setFarms((prev) => [...prev, { ...created, fieldCount: 0, cropCount: 0 }])
        toast('Farm created successfully', 'success')
      }
      setModalOpen(false)
    } catch (error) {
      toast(getApiErrorMessage(error, 'Failed to save farm'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setSaving(true)
    try {
      await farmService.remove(deleting.id)
      setFarms((prev) => prev.filter((f) => f.id !== deleting.id))
      toast('Farm deleted', 'success')
    } catch (error) {
      toast(getApiErrorMessage(error, 'Failed to delete farm'), 'error')
    } finally {
      setSaving(false)
      setDeleteOpen(false)
      setDeleting(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('My Farms', 'నా పొలాలు')}
        subtitle={t('Manage your farm properties and land holdings', 'మీ పొలాలు మరియు భూమి వివరాలను నిర్వహించండి')}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Farm
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : !farms.length ? (
        <Card>
          <EmptyState
            title="No farms yet"
            description="Add your first farm to start tracking fields and crops."
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add Farm
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {farms.map((farm) => (
            <Card key={farm.id} className="flex flex-col">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <MapPinned className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{farm.name}</h3>
                    <p className="text-sm text-gray-500">{farm.location}</p>
                  </div>
                </div>
                <Badge tone="success">{farm.areaAcres} ac</Badge>
              </div>
              {farm.description && (
                <p className="mb-4 text-sm text-gray-600 line-clamp-2">{farm.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
                <div className="flex gap-4 text-xs text-gray-500">
                  <span>
                    <strong className="text-gray-800">{farm.fieldCount ?? 0}</strong> fields
                  </span>
                  <span>
                    <strong className="text-gray-800">{farm.cropCount ?? 0}</strong> crops
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(farm)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setDeleting(farm)
                      setDeleteOpen(true)
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Farm' : 'Add Farm'}
      >
        <div className="space-y-4">
          <Input
            label="Farm Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Northern Green Farm"
          />
          <Input
            label="Location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            placeholder="e.g. Coimbatore, Tamil Nadu, India"
          />
          <Input
            label="Area (acres)"
            type="number"
            min={0}
            step={0.1}
            value={form.areaAcres}
            onChange={(e) => setForm((f) => ({ ...f, areaAcres: e.target.value }))}
            placeholder="120"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Optional notes"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleSave}>
              {editing ? 'Save Changes' : 'Create Farm'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Farm">
        <p className="text-sm text-gray-600">
          Are you sure you want to delete <strong>{deleting?.name}</strong>? This action cannot be
          undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={saving} onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  )
}
