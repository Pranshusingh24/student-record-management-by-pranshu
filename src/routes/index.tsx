import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Users,
  UserCheck,
  GraduationCap,
  UserX,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronUp,
  ChevronDown,
  BookOpen,
} from 'lucide-react'
import {
  getStudents,
  getStudentStats,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../server/students.functions'
import type { Student } from '../../db/schema'

export const Route = createFileRoute('/')({
  loader: async () => {
    const [students, stats] = await Promise.all([
      getStudents({ data: {} }),
      getStudentStats(),
    ])
    return { students, stats }
  },
  component: Home,
})

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800',
  inactive: 'bg-gray-100 text-gray-600',
  graduated: 'bg-blue-100 text-blue-800',
  suspended: 'bg-red-100 text-red-700',
}

const STATUSES = ['active', 'inactive', 'graduated', 'suspended']
const GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6',
  'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12',
  'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Postgraduate']

type SortKey = 'studentId' | 'firstName' | 'lastName' | 'grade' | 'status' | 'enrollmentDate'

const emptyForm = {
  studentId: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  grade: '',
  address: '',
  enrollmentDate: '',
  status: 'active' as const,
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: number; color: string
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`${color} p-3 rounded-xl`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

type FormData = typeof emptyForm

function StudentModal({
  student,
  onClose,
  onSave,
  saving,
}: {
  student: Student | null
  onClose: () => void
  onSave: (data: FormData) => Promise<void>
  saving: boolean
}) {
  const [form, setForm] = useState<FormData>(
    student
      ? {
          studentId: student.studentId,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone ?? '',
          dateOfBirth: student.dateOfBirth ?? '',
          grade: student.grade ?? '',
          address: student.address ?? '',
          enrollmentDate: student.enrollmentDate ?? '',
          status: (student.status as FormData['status']) ?? 'active',
        }
      : { ...emptyForm }
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!form.studentId.trim()) e.studentId = 'Required'
    if (!form.firstName.trim()) e.firstName = 'Required'
    if (!form.lastName.trim()) e.lastName = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    await onSave(form)
  }

  function field(
    label: string,
    key: keyof FormData,
    opts?: { type?: string; required?: boolean; as?: 'select' | 'textarea' }
  ) {
    const err = errors[key]
    const base =
      'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ' +
      (err ? 'border-red-400' : 'border-gray-200')
    if (opts?.as === 'select') {
      const options = key === 'status' ? STATUSES : GRADES
      return (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">{label}{opts?.required && <span className="text-red-500 ml-0.5">*</span>}</label>
          <select className={base} value={form[key] as string} onChange={ev => setForm(f => ({ ...f, [key]: ev.target.value }))}>
            <option value="">Select…</option>
            {options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
          </select>
          {err && <p className="text-xs text-red-500 mt-0.5">{err}</p>}
        </div>
      )
    }
    if (opts?.as === 'textarea') {
      return (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
          <textarea className={base + ' resize-none'} rows={2} value={form[key] as string}
            onChange={ev => setForm(f => ({ ...f, [key]: ev.target.value }))} />
        </div>
      )
    }
    return (
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">{label}{opts?.required && <span className="text-red-500 ml-0.5">*</span>}</label>
        <input
          type={opts?.type ?? 'text'}
          className={base}
          value={form[key] as string}
          onChange={ev => setForm(f => ({ ...f, [key]: ev.target.value }))}
        />
        {err && <p className="text-xs text-red-500 mt-0.5">{err}</p>}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {student ? 'Edit Student' : 'Add New Student'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {field('Student ID', 'studentId', { required: true })}
            {field('Grade / Class', 'grade', { as: 'select' })}
            {field('First Name', 'firstName', { required: true })}
            {field('Last Name', 'lastName', { required: true })}
            {field('Email', 'email', { type: 'email', required: true })}
            {field('Phone', 'phone', { type: 'tel' })}
            {field('Date of Birth', 'dateOfBirth', { type: 'date' })}
            {field('Enrollment Date', 'enrollmentDate', { type: 'date' })}
          </div>
          {field('Status', 'status', { as: 'select', required: true })}
          {field('Address', 'address', { as: 'textarea' })}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 rounded-lg py-2 text-sm font-medium hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60">
              {saving ? 'Saving…' : student ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DeleteConfirm({ student, onClose, onConfirm, deleting }: {
  student: Student; onClose: () => void; onConfirm: () => void; deleting: boolean
}) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-red-100 p-2 rounded-full">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Delete Student</h2>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          Are you sure you want to delete <strong>{student.firstName} {student.lastName}</strong> ({student.studentId})?
          This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-600 rounded-lg py-2 text-sm font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={deleting}
            className="flex-1 bg-red-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-60">
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Home() {
  const { students: initialStudents, stats } = Route.useLoaderData()
  const router = useRouter()

  const [students, setStudents] = useState(initialStudents)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('studentId')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [showModal, setShowModal] = useState(false)
  const [editStudent, setEditStudent] = useState<Student | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  function showToast(msg: string, type: 'success' | 'error' = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  async function handleSave(data: FormData) {
    setSaving(true)
    try {
      if (editStudent) {
        const updated = await updateStudent({ data: { id: editStudent.id, ...data } })
        setStudents(prev => prev.map(s => s.id === updated.id ? updated : s))
        showToast('Student updated successfully')
      } else {
        const created = await createStudent({ data })
        setStudents(prev => [created, ...prev])
        showToast('Student added successfully')
      }
      setShowModal(false)
      setEditStudent(null)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      showToast(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteStudent({ data: { id: deleteTarget.id } })
      setStudents(prev => prev.filter(s => s.id !== deleteTarget.id))
      showToast('Student deleted')
    } catch {
      showToast('Failed to delete student', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const filtered = students
    .filter(s => {
      const q = search.toLowerCase()
      const matchSearch = !q || [s.firstName, s.lastName, s.email, s.studentId, s.grade ?? '']
        .some(v => v.toLowerCase().includes(q))
      const matchStatus = !filterStatus || s.status === filterStatus
      return matchSearch && matchStatus
    })
    .sort((a, b) => {
      const av = (a[sortKey] ?? '') as string
      const bv = (b[sortKey] ?? '') as string
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronUp className="w-3 h-3 opacity-30" />
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Student Record Management</h1>
            <p className="text-xs text-gray-500">Manage student data, enrollment, and status</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Students" value={stats.total} color="bg-indigo-500" />
          <StatCard icon={UserCheck} label="Active" value={stats.active} color="bg-emerald-500" />
          <StatCard icon={GraduationCap} label="Graduated" value={stats.graduated} color="bg-blue-500" />
          <StatCard icon={UserX} label="Inactive / Suspended" value={stats.inactive + stats.suspended} color="bg-rose-500" />
        </div>

        {/* Table card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-gray-100">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Search by name, email, ID, or grade…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUSES.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <button
              onClick={() => { setEditStudent(null); setShowModal(true) }}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add Student
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  {([
                    ['studentId', 'Student ID'],
                    ['firstName', 'First Name'],
                    ['lastName', 'Last Name'],
                    ['grade', 'Grade'],
                    ['status', 'Status'],
                    ['enrollmentDate', 'Enrolled'],
                  ] as [SortKey, string][]).map(([key, label]) => (
                    <th key={key}
                      className="text-left px-4 py-3 font-medium cursor-pointer select-none hover:text-gray-800 transition-colors"
                      onClick={() => toggleSort(key)}>
                      <span className="flex items-center gap-1">{label}<SortIcon col={key} /></span>
                    </th>
                  ))}
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-16 text-gray-400">
                      <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No students found</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-indigo-700 font-semibold">{s.studentId}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{s.firstName}</td>
                      <td className="px-4 py-3 text-gray-700">{s.lastName}</td>
                      <td className="px-4 py-3 text-gray-600">{s.grade ?? '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[s.status] ?? 'bg-gray-100 text-gray-600'}`}>
                          {s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{s.enrollmentDate ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">{s.email}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => { setEditStudent(s); setShowModal(true) }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(s)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer count */}
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {students.length} students
          </div>
        </div>
      </main>

      {/* Modals */}
      {showModal && (
        <StudentModal
          student={editStudent}
          onClose={() => { setShowModal(false); setEditStudent(null) }}
          onSave={handleSave}
          saving={saving}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          student={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white transition-all
          ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
