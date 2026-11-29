import { useState, type FormEvent } from 'react'
import { Award, Briefcase, Layers, Plus, Save, Trash2 } from 'lucide-react'
import {
  type CertificationItem,
  type EditablePortfolioCMS,
  type EditableService,
  type PortfolioSample,
} from '../lib/useSiteContent'

type CmsSubTab = 'services' | 'samples' | 'certifications'

export function PortfolioCmsPanel({
  initial,
  onSave,
}: {
  initial: EditablePortfolioCMS
  onSave: (next: EditablePortfolioCMS) => Promise<void>
}) {
  const [subTab, setSubTab] = useState<CmsSubTab>('services')
  const [cms, setCms] = useState<EditablePortfolioCMS>(initial)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    await onSave(cms)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15'

  const addService = () => {
    const next: EditableService = {
      id: `svc-${Date.now()}`,
      icon: 'Briefcase',
      title: 'New VA Service',
      category: 'Operations & Admin',
      description: 'Describe how you help clients with this service.',
      deliverables: ['Deliverable 1', 'Deliverable 2'],
      tools: ['Google Workspace'],
      enabled: true,
    }
    setCms((prev) => ({ ...prev, services: [...prev.services, next] }))
  }

  const addSample = () => {
    const next: PortfolioSample = {
      id: `sample-${Date.now()}`,
      title: 'New Portfolio Case Study',
      category: 'Operations',
      client: 'Client Name',
      outcome: 'Measurable result achieved',
      summary: 'Brief summary of what you built or managed.',
      tools: ['HubSpot', 'Slack'],
    }
    setCms((prev) => ({ ...prev, samples: [next, ...prev.samples] }))
  }

  const addCert = () => {
    const next: CertificationItem = {
      id: `cert-${Date.now()}`,
      title: 'New Certification',
      issuer: 'Issuing Organization',
      year: String(new Date().getFullYear()),
    }
    setCms((prev) => ({ ...prev, certifications: [next, ...prev.certifications] }))
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      {/* Sub-navigation + Save */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'services' as const, label: `Services (${cms.services.length})`, icon: Layers },
            { id: 'samples' as const, label: `Case Studies (${cms.samples.length})`, icon: Briefcase },
            {
              id: 'certifications' as const,
              label: `Certifications (${cms.certifications.length})`,
              icon: Award,
            },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                subTab === id
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-bg text-ink-dim hover:border-brand hover:text-ink'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {saved && <span className="text-xs font-semibold text-emerald-500">Saved to live site!</span>}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
          >
            <Save size={14} />
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Services Editor */}
      {subTab === 'services' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addService}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
            >
              <Plus size={14} /> Add Service
            </button>
          </div>

          {cms.services.map((svc, idx) => (
            <div key={svc.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={svc.enabled !== false}
                    onChange={(e) => {
                      const next = [...cms.services]
                      next[idx] = { ...svc, enabled: e.target.checked }
                      setCms({ ...cms, services: next })
                    }}
                    className="h-4 w-4 accent-brand"
                  />
                  <span className="text-xs font-semibold text-ink-dim">
                    {svc.enabled !== false ? 'Visible on site' : 'Hidden'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCms({ ...cms, services: cms.services.filter((s) => s.id !== svc.id) })
                  }
                  className="text-ink-dim hover:text-red-500"
                  aria-label="Delete service"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Service Title</label>
                  <input
                    type="text"
                    value={svc.title}
                    onChange={(e) => {
                      const next = [...cms.services]
                      next[idx] = { ...svc, title: e.target.value }
                      setCms({ ...cms, services: next })
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Category</label>
                  <select
                    value={svc.category}
                    onChange={(e) => {
                      const next = [...cms.services]
                      next[idx] = {
                        ...svc,
                        category: e.target.value as EditableService['category'],
                      }
                      setCms({ ...cms, services: next })
                    }}
                    className={field}
                  >
                    <option value="Operations & Admin">Operations &amp; Admin</option>
                    <option value="Client & Sales">Client &amp; Sales</option>
                    <option value="Marketing & CRM">Marketing &amp; CRM</option>
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-xs text-ink-dim">Description</label>
                <textarea
                  rows={2}
                  value={svc.description}
                  onChange={(e) => {
                    const next = [...cms.services]
                    next[idx] = { ...svc, description: e.target.value }
                    setCms({ ...cms, services: next })
                  }}
                  className={field}
                />
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">
                    Deliverables (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={svc.deliverables.join(', ')}
                    onChange={(e) => {
                      const next = [...cms.services]
                      next[idx] = {
                        ...svc,
                        deliverables: e.target.value
                          .split(',')
                          .map((v) => v.trim())
                          .filter(Boolean),
                      }
                      setCms({ ...cms, services: next })
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Tools (comma-separated)</label>
                  <input
                    type="text"
                    value={svc.tools.join(', ')}
                    onChange={(e) => {
                      const next = [...cms.services]
                      next[idx] = {
                        ...svc,
                        tools: e.target.value
                          .split(',')
                          .map((v) => v.trim())
                          .filter(Boolean),
                      }
                      setCms({ ...cms, services: next })
                    }}
                    className={field}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Portfolio Samples Editor */}
      {subTab === 'samples' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addSample}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
            >
              <Plus size={14} /> Add Case Study
            </button>
          </div>

          {cms.samples.map((item, idx) => (
            <div key={item.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-brand">Sample #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setCms({ ...cms, samples: cms.samples.filter((s) => s.id !== item.id) })
                  }
                  className="text-ink-dim hover:text-red-500"
                  aria-label="Delete sample"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Project Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...cms.samples]
                      next[idx] = { ...item, title: e.target.value }
                      setCms({ ...cms, samples: next })
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Category</label>
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => {
                      const next = [...cms.samples]
                      next[idx] = { ...item, category: e.target.value }
                      setCms({ ...cms, samples: next })
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Client / Context</label>
                  <input
                    type="text"
                    value={item.client}
                    onChange={(e) => {
                      const next = [...cms.samples]
                      next[idx] = { ...item, client: e.target.value }
                      setCms({ ...cms, samples: next })
                    }}
                    className={field}
                  />
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Key Outcome / Result</label>
                  <input
                    type="text"
                    value={item.outcome}
                    onChange={(e) => {
                      const next = [...cms.samples]
                      next[idx] = { ...item, outcome: e.target.value }
                      setCms({ ...cms, samples: next })
                    }}
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-ink-dim">Tools (comma-separated)</label>
                  <input
                    type="text"
                    value={item.tools.join(', ')}
                    onChange={(e) => {
                      const next = [...cms.samples]
                      next[idx] = {
                        ...item,
                        tools: e.target.value
                          .split(',')
                          .map((v) => v.trim())
                          .filter(Boolean),
                      }
                      setCms({ ...cms, samples: next })
                    }}
                    className={field}
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="mb-1 block text-xs text-ink-dim">Summary</label>
                <textarea
                  rows={2}
                  value={item.summary}
                  onChange={(e) => {
                    const next = [...cms.samples]
                    next[idx] = { ...item, summary: e.target.value }
                    setCms({ ...cms, samples: next })
                  }}
                  className={field}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certifications Editor */}
      {subTab === 'certifications' && (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={addCert}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
            >
              <Plus size={14} /> Add Certification
            </button>
          </div>
          {cms.certifications.map((cert, idx) => (
            <div
              key={cert.id}
              className="grid items-end gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-4"
            >
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-ink-dim">Certification Title</label>
                <input
                  type="text"
                  value={cert.title}
                  onChange={(e) => {
                    const next = [...cms.certifications]
                    next[idx] = { ...cert, title: e.target.value }
                    setCms({ ...cms, certifications: next })
                  }}
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-dim">Issuer</label>
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) => {
                    const next = [...cms.certifications]
                    next[idx] = { ...cert, issuer: e.target.value }
                    setCms({ ...cms, certifications: next })
                  }}
                  className={field}
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-ink-dim">Year</label>
                  <input
                    type="text"
                    value={cert.year}
                    onChange={(e) => {
                      const next = [...cms.certifications]
                      next[idx] = { ...cert, year: e.target.value }
                      setCms({ ...cms, certifications: next })
                    }}
                    className={field}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCms({
                      ...cms,
                      certifications: cms.certifications.filter((c) => c.id !== cert.id),
                    })
                  }
                  className="mb-2 text-ink-dim hover:text-red-500"
                  aria-label="Delete certification"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </form>
  )
}
