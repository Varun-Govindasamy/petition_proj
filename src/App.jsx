import {
  Bell,
  CheckCircle2,
  Clock3,
  FileText,
  Gauge,
  LoaderCircle,
  Menu,
  Search,
  Settings2,
  ShieldAlert,
  Sparkles,
  Tags,
  X,
} from 'lucide-react'
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import {
  createElement,
  createContext,
  useContext,
  useMemo,
  useReducer,
  useState,
} from 'react'

const PetitionContext = createContext(null)
const UiContext = createContext(null)
const AuthContext = createContext(null)

const DEPARTMENTS = ['Unassigned', 'Police', 'Municipal', 'Water', 'Power', 'Roads']
const STATUSES = ['Pending', 'In Progress', 'Resolved']
const PRIORITIES = ['Low', 'Medium', 'High']
const CATEGORIES = [
  'Public Safety',
  'Sanitation',
  'Water Supply',
  'Road Damage',
  'Electricity',
  'Other',
]

const seedPetitions = [
  {
    id: 'PET-1001',
    name: 'Aarav Sharma',
    category: 'Public Safety',
    description:
      'Street lights near sector 11 are off for 3 nights. It feels unsafe and urgent to fix.',
    location: 'Sector 11, East District',
    status: 'Pending',
    sentiment: 'Negative',
    priority: 'High',
    tags: ['safety', 'streetlight', 'urgent'],
    summary:
      'Citizen reports repeated streetlight failure causing a perceived safety risk in Sector 11.',
    department: 'Municipal',
    createdAt: '2026-04-07T08:30:00.000Z',
  },
  {
    id: 'PET-1002',
    name: 'Riya Verma',
    category: 'Water Supply',
    description: 'Water leakage near main market road causing waste and low pressure nearby.',
    location: 'Main Market Road',
    status: 'In Progress',
    sentiment: 'Neutral',
    priority: 'Medium',
    tags: ['leakage', 'water', 'infrastructure'],
    summary: 'Petition indicates ongoing water leakage affecting supply pressure in nearby lanes.',
    department: 'Water',
    createdAt: '2026-04-06T10:15:00.000Z',
  },
  {
    id: 'PET-1003',
    name: 'Kabir Nanda',
    category: 'Sanitation',
    description: 'Garbage collection has improved this week. Appreciate the faster response.',
    location: 'Ward 8',
    status: 'Resolved',
    sentiment: 'Positive',
    priority: 'Low',
    tags: ['garbage', 'cleanliness', 'feedback'],
    summary: 'Positive feedback noting improved garbage collection and quicker response times.',
    department: 'Municipal',
    createdAt: '2026-04-05T13:20:00.000Z',
  },
]

function petitionReducer(state, action) {
  switch (action.type) {
    case 'SUBMIT_PETITION':
      return {
        ...state,
        petitions: [action.payload, ...state.petitions],
      }
    case 'UPDATE_STATUS':
      return {
        ...state,
        petitions: state.petitions.map((petition) =>
          petition.id === action.payload.id
            ? { ...petition, status: action.payload.status }
            : petition,
        ),
      }
    case 'MARK_RESOLVED':
      return {
        ...state,
        petitions: state.petitions.map((petition) =>
          petition.id === action.payload
            ? { ...petition, status: 'Resolved' }
            : petition,
        ),
      }
    case 'ASSIGN_DEPARTMENT':
      return {
        ...state,
        petitions: state.petitions.map((petition) =>
          petition.id === action.payload.id
            ? { ...petition, department: action.payload.department }
            : petition,
        ),
      }
    default:
      return state
  }
}

function PetitionProvider({ children }) {
  const [state, dispatch] = useReducer(petitionReducer, { petitions: seedPetitions })

  return (
    <PetitionContext.Provider value={{ state, dispatch }}>
      {children}
    </PetitionContext.Provider>
  )
}

function UiProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const pushToast = (message, type = 'info') => {
    const id = `T-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setToasts((prev) => [...prev, { id, message, type }])

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 2600)
  }

  return (
    <UiContext.Provider value={{ pushToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </UiContext.Provider>
  )
}

function AuthProvider({ children }) {
  const [role, setRole] = useState(null)

  const loginAs = (nextRole) => setRole(nextRole)
  const logout = () => setRole(null)

  return (
    <AuthContext.Provider value={{ role, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

function usePetitions() {
  const context = useContext(PetitionContext)
  if (!context) {
    throw new Error('usePetitions must be used inside PetitionProvider')
  }
  return context
}

function useUi() {
  const context = useContext(UiContext)
  if (!context) {
    throw new Error('useUi must be used inside UiProvider')
  }
  return context
}

function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}

function analyzeDescription(description, category, location) {
  const text = description.toLowerCase()

  const highPriorityWords = ['urgent', 'danger', 'emergency', 'unsafe', 'violence', 'fire']
  const mediumPriorityWords = ['issue', 'problem', 'delay', 'leak', 'broken', 'damage']
  const negativeWords = ['angry', 'bad', 'worst', 'corrupt', 'unsafe', 'danger', 'urgent']
  const positiveWords = ['thanks', 'thank you', 'good', 'appreciate', 'resolved', 'improved']

  const hasHigh = highPriorityWords.some((word) => text.includes(word))
  const hasMedium = mediumPriorityWords.some((word) => text.includes(word))
  const hasNegative = negativeWords.some((word) => text.includes(word))
  const hasPositive = positiveWords.some((word) => text.includes(word))

  const priority = hasHigh ? 'High' : hasMedium ? 'Medium' : 'Low'
  const sentiment = hasNegative ? 'Negative' : hasPositive ? 'Positive' : 'Neutral'

  const tagMap = {
    leak: 'leakage',
    water: 'water',
    garbage: 'garbage',
    road: 'roads',
    pothole: 'roads',
    light: 'streetlight',
    electricity: 'power',
    danger: 'safety',
    urgent: 'urgent',
    corruption: 'governance',
    noise: 'noise',
  }

  const extractedTags = Object.entries(tagMap)
    .filter(([keyword]) => text.includes(keyword))
    .map(([, value]) => value)

  const tags = [...new Set([category.toLowerCase(), ...extractedTags])].slice(0, 5)

  const summary = `${priority} priority ${category.toLowerCase()} concern from ${location}. Sentiment appears ${sentiment.toLowerCase()} based on language cues and urgency markers.`

  return { priority, sentiment, tags, summary }
}

function Badge({ value, type }) {
  const styles = {
    status: {
      Pending: 'bg-amber-100 text-amber-800',
      'In Progress': 'bg-sky-100 text-sky-800',
      Resolved: 'bg-emerald-100 text-emerald-800',
    },
    priority: {
      Low: 'bg-zinc-200 text-zinc-700',
      Medium: 'bg-orange-100 text-orange-700',
      High: 'bg-rose-100 text-rose-700',
    },
    sentiment: {
      Positive: 'bg-emerald-100 text-emerald-700',
      Neutral: 'bg-slate-200 text-slate-700',
      Negative: 'bg-rose-100 text-rose-700',
    },
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[type][value]}`}>
      {value}
    </span>
  )
}

function OverviewCard({ icon, label, value, accent }) {
  return (
    <article className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">{label}</span>
        <span className={`rounded-xl p-2 ${accent}`}>
          {createElement(icon, { size: 18 })}
        </span>
      </div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
    </article>
  )
}

function DashboardPage() {
  const {
    state: { petitions },
  } = usePetitions()

  const metrics = useMemo(() => {
    const pending = petitions.filter((p) => p.status === 'Pending').length
    const resolved = petitions.filter((p) => p.status === 'Resolved').length
    const highPriority = petitions.filter((p) => p.priority === 'High').length
    return {
      total: petitions.length,
      pending,
      resolved,
      highPriority,
    }
  }, [petitions])

  const recent = [...petitions]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const statusChart = [
    {
      label: 'Pending',
      value: petitions.filter((p) => p.status === 'Pending').length,
      color: 'bg-amber-400',
    },
    {
      label: 'In Progress',
      value: petitions.filter((p) => p.status === 'In Progress').length,
      color: 'bg-sky-400',
    },
    {
      label: 'Resolved',
      value: petitions.filter((p) => p.status === 'Resolved').length,
      color: 'bg-emerald-400',
    },
  ]

  const categoryChart = CATEGORIES.map((category) => ({
    label: category,
    value: petitions.filter((p) => p.category === category).length,
  })).filter((row) => row.value > 0)

  const maxCategory = Math.max(...categoryChart.map((c) => c.value), 1)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">AI-Powered Grievance Dashboard</h1>
        <p className="mt-1 text-slate-600">Live operational overview of petitions and AI triage.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewCard icon={FileText} label="Total Petitions" value={metrics.total} accent="bg-indigo-100 text-indigo-700" />
        <OverviewCard icon={Clock3} label="Pending" value={metrics.pending} accent="bg-amber-100 text-amber-700" />
        <OverviewCard icon={CheckCircle2} label="Resolved" value={metrics.resolved} accent="bg-emerald-100 text-emerald-700" />
        <OverviewCard icon={ShieldAlert} label="High Priority" value={metrics.highPriority} accent="bg-rose-100 text-rose-700" />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <article className="card p-5">
          <h2 className="text-lg font-semibold text-slate-900">Status Distribution</h2>
          <div className="mt-5 space-y-4">
            {statusChart.map((item) => {
              const width = petitions.length === 0 ? 0 : Math.round((item.value / petitions.length) * 100)
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                    <span>{item.label}</span>
                    <span>{item.value}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${width}%` }}></div>
                  </div>
                </div>
              )
            })}
          </div>
        </article>

        <article className="card p-5">
          <h2 className="text-lg font-semibold text-slate-900">Category Load</h2>
          <div className="mt-5 space-y-4">
            {categoryChart.map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-400"
                    style={{ width: `${Math.round((item.value / maxCategory) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="card p-5">
        <h2 className="text-lg font-semibold text-slate-900">Recent Petitions</h2>
        <div className="mt-4 space-y-3">
          {recent.map((petition) => (
            <div key={petition.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">{petition.id} • {petition.category}</p>
                <p className="text-sm text-slate-600">{petition.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={petition.priority} type="priority" />
                <Badge value={petition.status} type="status" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function SubmitGrievancePage() {
  const { dispatch } = usePetitions()
  const { pushToast } = useUi()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    category: CATEGORIES[0],
    description: '',
    location: '',
  })
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setIsAnalyzing(true)
    await new Promise((resolve) => {
      window.setTimeout(resolve, 1200)
    })

    const analysis = analyzeDescription(form.description, form.category, form.location)
    const petition = {
      id: `PET-${Math.floor(1000 + Math.random() * 9000)}`,
      ...form,
      ...analysis,
      status: 'Pending',
      department: 'Unassigned',
      createdAt: new Date().toISOString(),
    }

    dispatch({ type: 'SUBMIT_PETITION', payload: petition })
    pushToast('Grievance submitted and analyzed by AI.', 'success')
    navigate('/submit')
  }

  return (
    <div className="card mx-auto max-w-3xl p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Submit Grievance</h1>
      <p className="mt-1 text-sm text-slate-600">AI will classify urgency, sentiment, and tags instantly.</p>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        <InputField label="Name" value={form.name} onChange={(value) => update('name', value)} placeholder="Enter your full name" required />

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Category</label>
          <select
            className="input"
            value={form.category}
            onChange={(event) => update('category', event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        <InputField label="Location" value={form.location} onChange={(value) => update('location', value)} placeholder="Area / Ward / Locality" required />

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
          <textarea
            className="input min-h-36"
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="Describe your grievance. Include urgency if needed."
            required
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <LoaderCircle className="animate-spin" size={18} />
              AI is analyzing...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze and Submit
            </>
          )}
        </button>
      </form>
    </div>
  )
}

function PetitionListPage() {
  const {
    state: { petitions },
  } = usePetitions()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [category, setCategory] = useState('All')

  const filtered = petitions.filter((petition) => {
    const matchesSearch =
      petition.name.toLowerCase().includes(search.toLowerCase()) ||
      petition.description.toLowerCase().includes(search.toLowerCase()) ||
      petition.id.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = status === 'All' || petition.status === status
    const matchesPriority = priority === 'All' || petition.priority === priority
    const matchesCategory = category === 'All' || petition.category === category

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Petition Explorer</h1>
        <p className="mt-1 text-slate-600">Search and filter petitions with live triage metadata.</p>
      </div>

      <section className="card p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label className="relative xl:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="input pl-10"
              placeholder="Search by id, name, or text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="All">All Statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select className="input" value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="All">All Priorities</option>
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select className="input" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {filtered.map((petition) => (
          <button
            key={petition.id}
            className="card w-full p-5 text-left transition hover:-translate-y-0.5"
            onClick={() => navigate(`/petitions/${petition.id}`)}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{petition.id} • {petition.category}</p>
                <p className="mt-1 text-sm text-slate-600">{petition.description.slice(0, 120)}...</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={petition.priority} type="priority" />
                <Badge value={petition.status} type="status" />
              </div>
            </div>
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="card p-8 text-center text-slate-600">No petitions match current filters.</div>
        )}
      </section>
    </div>
  )
}

function PetitionDetailPage() {
  const { id } = useParams()
  const { state, dispatch } = usePetitions()
  const { pushToast } = useUi()

  const petition = state.petitions.find((item) => item.id === id)
  const [nextStatus, setNextStatus] = useState(petition?.status ?? 'Pending')

  if (!petition) {
    return (
      <div className="card p-8 text-center">
        <p className="text-lg font-semibold text-slate-900">Petition not found</p>
      </div>
    )
  }

  const updateStatus = () => {
    dispatch({ type: 'UPDATE_STATUS', payload: { id: petition.id, status: nextStatus } })
    pushToast(`Status updated to ${nextStatus}.`, 'success')
  }

  const markResolved = () => {
    dispatch({ type: 'MARK_RESOLVED', payload: petition.id })
    setNextStatus('Resolved')
    pushToast('Petition marked as resolved.', 'success')
  }

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{petition.id}</h1>
            <p className="mt-1 text-slate-600">{petition.category} • {petition.location}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge value={petition.priority} type="priority" />
            <Badge value={petition.status} type="status" />
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <InfoPair label="Citizen" value={petition.name} />
          <InfoPair label="Assigned Department" value={petition.department} />
          <InfoPair label="Created" value={new Date(petition.createdAt).toLocaleString()} />
          <InfoPair label="Current Status" value={petition.status} />
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Description</p>
          <p className="mt-1 text-slate-700">{petition.description}</p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Sparkles size={18} />
          AI Analysis
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge value={petition.sentiment} type="sentiment" />
          <Badge value={petition.priority} type="priority" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {petition.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Tags size={12} />
              {tag}
            </span>
          ))}
        </div>

        <p className="mt-4 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-900">{petition.summary}</p>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-slate-900">Actions</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-500"
            onClick={markResolved}
          >
            Mark as Resolved
          </button>

          <div className="flex flex-1 gap-2">
            <select className="input" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <button
              className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white transition hover:bg-slate-700"
              onClick={updateStatus}
            >
              Change Status
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminPage() {
  const { state, dispatch } = usePetitions()
  const { pushToast } = useUi()

  const assignDepartment = (id, department) => {
    dispatch({ type: 'ASSIGN_DEPARTMENT', payload: { id, department } })
    pushToast(`Assigned ${department} department.`, 'info')
  }

  const changeStatus = (id, status) => {
    dispatch({ type: 'UPDATE_STATUS', payload: { id, status } })
    pushToast(`Status changed to ${status}.`, 'success')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Panel</h1>
        <p className="mt-1 text-slate-600">Mock operations panel for department assignment and status control.</p>
      </div>

      <section className="card overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Petition</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.petitions.map((petition) => (
              <tr key={petition.id} className="border-t border-slate-100 text-sm">
                <td className="px-4 py-3 font-semibold text-slate-800">{petition.id}</td>
                <td className="px-4 py-3 text-slate-700">{petition.category}</td>
                <td className="px-4 py-3"><Badge value={petition.priority} type="priority" /></td>
                <td className="px-4 py-3"><Badge value={petition.status} type="status" /></td>
                <td className="px-4 py-3">
                  <select
                    className="input min-w-32"
                    value={petition.department}
                    onChange={(event) => assignDepartment(petition.id, event.target.value)}
                  >
                    {DEPARTMENTS.map((dep) => (
                      <option key={dep} value={dep}>{dep}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input min-w-32"
                    value={petition.status}
                    onChange={(event) => changeStatus(petition.id, event.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function InputField({ label, value, onChange, placeholder, required = false }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <input
        className="input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </div>
  )
}

function InfoPair({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-medium text-slate-900">{value}</p>
    </div>
  )
}

function ToastContainer({ toasts }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-toast-in rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-lg"
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}

function DummyLoginPage() {
  const { role, loginAs } = useAuth()
  const navigate = useNavigate()

  if (role) {
    return <Navigate to="/" replace />
  }

  const handleRoleSelection = (selectedRole) => {
    loginAs(selectedRole)
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_#c7d2fe,_#f8fafc_45%,_#dbeafe_100%)] p-4">
      <div className="card w-full max-w-xl p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Demo Access</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Choose Portal</h1>
        <p className="mt-2 text-slate-600">No authentication required. Pick a role to enter the prototype.</p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button
            className="rounded-xl border border-slate-300 bg-white px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-slate-500"
            onClick={() => handleRoleSelection('user')}
          >
            <p className="text-sm font-semibold text-slate-900">Citizen / User Portal</p>
            <p className="mt-1 text-xs text-slate-600">Submit grievances and track petition updates.</p>
          </button>

          <button
            className="rounded-xl bg-slate-900 px-4 py-4 text-left text-white transition hover:-translate-y-0.5 hover:bg-slate-700"
            onClick={() => handleRoleSelection('admin')}
          >
            <p className="text-sm font-semibold">Admin Portal</p>
            <p className="mt-1 text-xs text-slate-300">Manage statuses, assign departments, and monitor queue.</p>
          </button>
        </div>
      </div>
    </div>
  )
}

function RequireLogin() {
  const { role } = useAuth()
  const location = useLocation()

  if (!role) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <Outlet />
}

function RequireAdmin({ children }) {
  const { role } = useAuth()

  if (role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

function RequireUser({ children }) {
  const { role } = useAuth()

  if (role !== 'user') {
    return <Navigate to="/" replace />
  }

  return children
}

function AppLayout() {
  const { role, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const allNavItems = [
    { to: '/', label: 'Dashboard', icon: Gauge },
    { to: '/submit', label: 'Submit Grievance', icon: Bell },
    { to: '/petitions', label: 'Petitions', icon: FileText },
    { to: '/admin', label: 'Admin', icon: Settings2 },
  ]

  const navItems = role === 'admin'
    ? allNavItems.filter((item) => item.to !== '/submit')
    : allNavItems.filter((item) => item.to === '/submit')

  const exitPortal = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#dbeafe,_#f8fafc_40%,_#e2e8f0_100%)]">
      <div className="mx-auto flex min-h-screen max-w-[1500px]">
        <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-white/90 p-5 backdrop-blur md:static md:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform`}>
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Civic AI</p>
              <h2 className="text-lg font-bold text-slate-900">Petition Command Center</h2>
            </div>
            <button className="md:hidden" onClick={() => setMenuOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-slate-900 text-white shadow'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon size={17} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 border-t border-slate-200 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Signed in as {role}</p>
            <button
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              onClick={exitPortal}
            >
              Switch Role
            </button>
          </div>
        </aside>

        <main className="relative flex-1 p-4 sm:p-6 md:p-8">
          <button
            className="mb-4 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow md:hidden"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={16} />
            Menu
          </button>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function AppRoutes() {
  const RoleHome = () => {
    const { role } = useAuth()

    if (role === 'user') {
      return <Navigate to="/submit" replace />
    }

    return <DashboardPage />
  }

  return (
    <Routes>
      <Route path="/login" element={<DummyLoginPage />} />

      <Route element={<RequireLogin />}>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<RoleHome />} />
          <Route
            path="submit"
            element={(
              <RequireUser>
                <SubmitGrievancePage />
              </RequireUser>
            )}
          />
          <Route
            path="petitions"
            element={(
              <RequireAdmin>
                <PetitionListPage />
              </RequireAdmin>
            )}
          />
          <Route
            path="petitions/:id"
            element={(
              <RequireAdmin>
                <PetitionDetailPage />
              </RequireAdmin>
            )}
          />
          <Route
            path="admin"
            element={(
              <RequireAdmin>
                <AdminPage />
              </RequireAdmin>
            )}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PetitionProvider>
          <UiProvider>
            <AppRoutes />
          </UiProvider>
        </PetitionProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
