import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Pencil, Plus, Sprout, Trash2 } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
  Skeleton,
  statusTone,
} from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import { cropService, fieldService } from '../services'
import { getApiErrorMessage } from '../services/api'
import type { Crop, Field, FieldStatus } from '../types'

const stages = ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturity', 'Harvest']
const healthOptions = ['HEALTHY', 'MODERATE', 'ATTENTION'] as const

const emptyForm: {
  name: string
  variety: string
  plantingDate: string
  expectedHarvestDate: string
  growthStage: string
  healthStatus: FieldStatus
  areaAcres: string
  fieldId: string
} = {
  name: '',
  variety: '',
  plantingDate: '',
  expectedHarvestDate: '',
  growthStage: 'Vegetative',
  healthStatus: 'HEALTHY',
  areaAcres: '',
  fieldId: '',
}

export default function CropManagementPage() {
  const { toast } = useToast()
  const { t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [crops, setCrops] = useState<Crop[]>([])
  const [fields, setFields] = useState<Field[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editing, setEditing] = useState<Crop | null>(null)
  const [deleting, setDeleting] = useState<Crop | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [c, f] = await Promise.all([cropService.getAll(), fieldService.getAll()])
      setCrops(c)
      setFields(f)
    } catch (error) {
      toast(getApiErrorMessage(error, 'Could not load crops'), 'error')
      setCrops([])
      setFields([])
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
    if (!fields.length) {
      toast('Create a field first before adding crops', 'warning')
      return
    }
    setEditing(null)
    setForm({
      ...emptyForm,
      fieldId: fields[0] ? String(fields[0].id) : '',
    })
    setModalOpen(true)
  }

  const openEdit = (crop: Crop) => {
    setEditing(crop)
    setForm({
      name: crop.name,
      variety: crop.variety || '',
      plantingDate: crop.plantingDate?.slice(0, 10) || '',
      expectedHarvestDate: crop.expectedHarvestDate?.slice(0, 10) || '',
      growthStage: crop.growthStage,
      healthStatus: crop.healthStatus,
      areaAcres: String(crop.areaAcres),
      fieldId: String(crop.fieldId),
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.plantingDate || !form.areaAcres || !form.fieldId) {
      toast('Please fill in required fields', 'warning')
      return
    }
    setSaving(true)
    const field = fields.find((f) => f.id === Number(form.fieldId))
    const payload = {
      name: form.name.trim(),
      variety: form.variety.trim() || undefined,
      plantingDate: form.plantingDate,
      expectedHarvestDate: form.expectedHarvestDate || undefined,
      growthStage: form.growthStage,
      healthStatus: form.healthStatus,
      areaAcres: Number(form.areaAcres),
      fieldId: Number(form.fieldId),
      fieldName: field?.name,
    }
    try {
      if (editing) {
        const updated = await cropService.update(editing.id, payload)
        setCrops((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...updated, fieldName: field?.name || c.fieldName } : c)))
        toast('Crop updated', 'success')
      } else {
        const created = await cropService.create(payload)
        setCrops((prev) => [...prev, { ...created, fieldName: field?.name }])
        toast('Crop added', 'success')
      }
      setModalOpen(false)
    } catch (error) {
      toast(getApiErrorMessage(error, 'Failed to save crop'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setSaving(true)
    try {
      await cropService.remove(deleting.id)
      setCrops((prev) => prev.filter((c) => c.id !== deleting.id))
      toast('Crop deleted', 'success')
    } catch (error) {
      toast(getApiErrorMessage(error, 'Failed to delete crop'), 'error')
    } finally {
      setSaving(false)
      setDeleteOpen(false)
      setDeleting(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('Crop Management', 'పంట నిర్వహణ')}
        subtitle={t('Track planting, growth stages, and crop health', 'విత్తన తేదీ, పెరుగుదల దశలు & పంట ఆరోగ్యాన్ని ట్రాక్ చేయండి')}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Crop
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : !crops.length ? (
        <Card>
          <EmptyState
            title="No crops registered"
            description="Add crops to track growth and harvest schedules."
            action={
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add Crop
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Crop</th>
                  <th className="px-4 py-3 font-medium">Field</th>
                  <th className="px-4 py-3 font-medium">Area</th>
                  <th className="px-4 py-3 font-medium">Growth Stage</th>
                  <th className="px-4 py-3 font-medium">Planting</th>
                  <th className="px-4 py-3 font-medium">Harvest</th>
                  <th className="px-4 py-3 font-medium">Health</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {crops.map((crop) => (
                  <tr key={crop.id} className="hover:bg-brand-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Sprout className="h-4 w-4 text-brand-600" />
                        <div>
                          <p className="font-medium text-gray-900">{crop.name}</p>
                          {crop.variety && <p className="text-xs text-gray-500">{crop.variety}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{crop.fieldName || `Field #${crop.fieldId}`}</td>
                    <td className="px-4 py-3 text-gray-700">{crop.areaAcres} ac</td>
                    <td className="px-4 py-3 text-gray-700">{crop.growthStage}</td>
                    <td className="px-4 py-3 text-gray-700">{crop.plantingDate?.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {crop.expectedHarvestDate?.slice(0, 10) || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone(crop.healthStatus)}>{crop.healthStatus}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(crop)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600"
                          onClick={() => {
                            setDeleting(crop)
                            setDeleteOpen(true)
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 md:hidden">
            {crops.map((crop) => (
              <Card key={crop.id}>
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{crop.name}</p>
                    <p className="text-sm text-gray-500">{crop.fieldName}</p>
                  </div>
                  <Badge tone={statusTone(crop.healthStatus)}>{crop.healthStatus}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <span>{crop.areaAcres} acres</span>
                  <span>{crop.growthStage}</span>
                  <span>Planted {crop.plantingDate?.slice(0, 10)}</span>
                  <span>Harvest {crop.expectedHarvestDate?.slice(0, 10) || '—'}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(crop)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600"
                    onClick={() => {
                      setDeleting(crop)
                      setDeleteOpen(true)
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Crop' : 'Add Crop'}
      >
        <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          <Input
            label="Crop Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Variety"
            value={form.variety}
            onChange={(e) => setForm((f) => ({ ...f, variety: e.target.value }))}
          />
          <Select
            label="Field"
            value={form.fieldId}
            onChange={(e) => setForm((f) => ({ ...f, fieldId: e.target.value }))}
          >
            <option value="">Select field</option>
            {fields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
          <Input
            label="Area (acres)"
            type="number"
            value={form.areaAcres}
            onChange={(e) => setForm((f) => ({ ...f, areaAcres: e.target.value }))}
          />
          <Select
            label="Growth Stage"
            value={form.growthStage}
            onChange={(e) => setForm((f) => ({ ...f, growthStage: e.target.value }))}
          >
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Select
            label="Health Status"
            value={form.healthStatus}
            onChange={(e) =>
              setForm((f) => ({ ...f, healthStatus: e.target.value as FieldStatus }))
            }
          >
            {healthOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
          <Input
            label="Planting Date"
            type="date"
            value={form.plantingDate}
            onChange={(e) => setForm((f) => ({ ...f, plantingDate: e.target.value }))}
          />
          <Input
            label="Expected Harvest"
            type="date"
            value={form.expectedHarvestDate}
            onChange={(e) => setForm((f) => ({ ...f, expectedHarvestDate: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleSave}>
              {editing ? 'Save' : 'Add Crop'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Crop">
        <p className="text-sm text-gray-600">
          Delete <strong>{deleting?.name}</strong> from crop records?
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
