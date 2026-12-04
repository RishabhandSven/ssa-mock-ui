import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export const roleIds = ['PROGRAM_MANAGER', 'TRAINER_COORDINATOR', 'TRAINER', 'LEAD_TRAINER', 'STUDENT'] as const
export type RoleId = typeof roleIds[number]
export type Row = Record<string, any>
export const tableNames = [
  'clients', 'academic_grades', 'categories', 'programs', 'batches', 'users', 'courses',
  'modules', 'chapters', 'sections', 'student_enrollments', 'student_batches',
  'batch_course_enrollments', 'mcq_questions', 'bulk_import_batches', 'audit_logs',
  'assignments', 'assignment_assets', 'assignment_submissions',
] as const
export type TableName = typeof tableNames[number]
export type Store = Record<TableName, Row[]>
export const tableLabels: Record<TableName, string> = {
  clients: 'Clients', academic_grades: 'Academic grades', categories: 'Categories',
  programs: 'Programs', batches: 'Batches', users: 'Users', courses: 'Courses',
  modules: 'Modules', chapters: 'Chapters', sections: 'Sections',
  student_enrollments: 'Student enrollments', student_batches: 'Student batches',
  batch_course_enrollments: 'Batch course enrollments', mcq_questions: 'MCQ questions',
  bulk_import_batches: 'Bulk import batches', audit_logs: 'Audit logs',
  assignments: 'Assignments', assignment_assets: 'Assignment assets',
  assignment_submissions: 'Assignment submissions',
}
const timestamp = '2026-12-03T08:00:00.000Z'
const people = [
  { id: 'u-pm', first_name: 'Anika', last_name: 'Shah', email: 'anika.shah@ssa.edu', role_id: 'PROGRAM_MANAGER', status: 'active', avatar: 'AS' },
  { id: 'u-tc', first_name: 'Rohan', last_name: 'Mehta', email: 'rohan.mehta@ssa.edu', role_id: 'TRAINER_COORDINATOR', status: 'active', avatar: 'RM' },
  { id: 'u-tr', first_name: 'Priya', last_name: 'Nair', email: 'priya.nair@ssa.edu', role_id: 'TRAINER', status: 'active', avatar: 'PN' },
  { id: 'u-lt', first_name: 'Kabir', last_name: 'Rao', email: 'kabir.rao@ssa.edu', role_id: 'LEAD_TRAINER', status: 'active', avatar: 'KR' },
  { id: 'u-st1', first_name: 'Maya', last_name: 'Iyer', email: 'maya.iyer@student.ssa.edu', role_id: 'STUDENT', status: 'active', avatar: 'MI' },
  { id: 'u-st2', first_name: 'Arjun', last_name: 'Das', email: 'arjun.das@student.ssa.edu', role_id: 'STUDENT', status: 'active', avatar: 'AD' },
  { id: 'u-st3', first_name: 'Diya', last_name: 'Kapoor', email: 'diya.kapoor@student.ssa.edu', role_id: 'STUDENT', status: 'active', avatar: 'DK' },
]
const seed: Store = {
  clients: [
    { id: 'cl-ssa', name: 'Subhanu Skill Academy', slug: 'subhanu-skill-academy', contact_email: 'training@ssa.edu', status: 'active', created_at: timestamp },
    { id: 'cl-community', name: 'SSA Community Network', slug: 'ssa-community', contact_email: 'community@ssa.edu', status: 'active', created_at: timestamp },
  ],
  academic_grades: [
    { id: 'g-1', name: 'Grade 9', level: 9 }, { id: 'g-2', name: 'Grade 10', level: 10 },
    { id: 'g-3', name: 'Grade 11', level: 11 }, { id: 'g-4', name: 'Grade 12', level: 12 },
  ],
  categories: [
    { id: 'cat-python', name: 'Python Programming', color: 'cyan', icon: 'code' },
    { id: 'cat-ai', name: 'Artificial Intelligence', color: 'purple', icon: 'sparkles' },
    { id: 'cat-cloud', name: 'Cloud & Security', color: 'blue', icon: 'shield' },
    { id: 'cat-data', name: 'Data Analytics', color: 'green', icon: 'chart' },
    { id: 'cat-web', name: 'Web Development', color: 'orange', icon: 'globe' },
    { id: 'cat-internship', name: 'Internship', color: 'pink', icon: 'briefcase' },
  ],
  programs: [
    { id: 'pr-python', name: 'Python Programming', academic_grade_id: 'g-3', client_id: 'cl-ssa', status: 'active' },
    { id: 'pr-agentic', name: 'Agentic AI & Swarms', academic_grade_id: 'g-4', client_id: 'cl-ssa', status: 'active' },
    { id: 'pr-devsecops', name: 'DevSecOps & Cloud', academic_grade_id: 'g-4', client_id: 'cl-ssa', status: 'active' },
    { id: 'pr-analytics', name: 'Data Analytics', academic_grade_id: 'g-3', client_id: 'cl-ssa', status: 'active' },
    { id: 'pr-web', name: 'Full-Stack Web Dev', academic_grade_id: 'g-4', client_id: 'cl-ssa', status: 'active' },
    { id: 'pr-intern', name: 'AI-Native Internship', academic_grade_id: 'g-4', client_id: 'cl-community', status: 'active' },
  ],
  batches: [
    { id: 'b-2026a', name: 'Tech cohort · 2026 A', program_id: 'pr-python', start_date: '2026-09-01', end_date: '2027-03-30', status: 'active' },
    { id: 'b-2026b', name: 'Tech cohort · 2026 B', program_id: 'pr-agentic', start_date: '2026-10-01', end_date: '2027-04-30', status: 'active' },
  ],
  users: people,
  courses: [
    { id: 'c-python', title: 'Python Programming', slug: 'python-programming', description: 'Build a strong foundation in Python, problem-solving, and practical software development.', category_id: 'cat-python', program_id: 'pr-python', client_id: 'cl-ssa', trainer_id: 'u-tr', status: 'published', cover: 'cyan', level: 'Beginner friendly', duration: '12 weeks', learner_count: 124, featured: true, published_at: timestamp, format: 'Hybrid' },
    { id: 'c-agentic', title: 'Agentic AI & Swarms', slug: 'agentic-ai-and-swarms', description: 'Design collaborative AI agents and multi-agent systems for meaningful real-world workflows.', category_id: 'cat-ai', program_id: 'pr-agentic', client_id: 'cl-ssa', trainer_id: 'u-lt', status: 'published', cover: 'purple', level: 'Advanced', duration: '10 weeks', learner_count: 86, featured: true, published_at: timestamp, format: 'Online' },
    { id: 'c-devsecops', title: 'DevSecOps & Cloud', slug: 'devsecops-and-cloud', description: 'Ship secure, reliable applications with cloud infrastructure and modern DevSecOps practice.', category_id: 'cat-cloud', program_id: 'pr-devsecops', client_id: 'cl-ssa', trainer_id: 'u-tr', status: 'published', cover: 'blue', level: 'Intermediate', duration: '14 weeks', learner_count: 97, featured: true, published_at: timestamp, format: 'Hybrid' },
    { id: 'c-analytics', title: 'Data Analytics', slug: 'data-analytics', description: 'Turn raw data into clear insights using analysis, visualization, and evidence-led storytelling.', category_id: 'cat-data', program_id: 'pr-analytics', client_id: 'cl-ssa', trainer_id: 'u-lt', status: 'published', cover: 'green', level: 'Beginner friendly', duration: '8 weeks', learner_count: 143, featured: true, published_at: timestamp, format: 'Online' },
    { id: 'c-fullstack', title: 'Full-Stack Web Dev', slug: 'full-stack-web-dev', description: 'Create responsive, accessible web applications from interface to backend fundamentals.', category_id: 'cat-web', program_id: 'pr-web', client_id: 'cl-ssa', trainer_id: 'u-tr', status: 'published', cover: 'orange', level: 'Intermediate', duration: '16 weeks', learner_count: 118, featured: true, published_at: timestamp, format: 'Hybrid' },
    { id: 'c-internship', title: 'AI-Native Internship', slug: 'ai-native-internship', description: 'Apply AI-native tools and technical skills on a mentored, portfolio-building internship.', category_id: 'cat-internship', program_id: 'pr-intern', client_id: 'cl-community', trainer_id: 'u-lt', status: 'published', cover: 'pink', level: 'Career pathway', duration: '12 weeks', learner_count: 52, featured: false, published_at: timestamp, format: 'Mentored' },
  ],
  modules: [
    { id: 'm1', course_id: 'c-python', title: 'Python foundations', position: 1 },
    { id: 'm2', course_id: 'c-python', title: 'Build with Python', position: 2 },
    { id: 'm3', course_id: 'c-agentic', title: 'Agentic systems', position: 1 },
    { id: 'm4', course_id: 'c-devsecops', title: 'Cloud foundations', position: 1 },
    { id: 'm5', course_id: 'c-analytics', title: 'Ask better data questions', position: 1 },
    { id: 'm6', course_id: 'c-fullstack', title: 'The full-stack web', position: 1 },
    { id: 'm7', course_id: 'c-internship', title: 'AI-native practice', position: 1 },
  ],
  chapters: [
    { id: 'ch1', module_id: 'm1', title: 'Syntax and first programs', position: 1 },
    { id: 'ch2', module_id: 'm1', title: 'Data, decisions, and functions', position: 2 },
    { id: 'ch3', module_id: 'm2', title: 'Python in a real project', position: 1 },
    { id: 'ch4', module_id: 'm3', title: 'Tools, agents, and collaboration', position: 1 },
    { id: 'ch5', module_id: 'm4', title: 'Cloud infrastructure and security', position: 1 },
    { id: 'ch6', module_id: 'm5', title: 'Explore a dataset', position: 1 },
    { id: 'ch7', module_id: 'm6', title: 'Build a responsive interface', position: 1 },
    { id: 'ch8', module_id: 'm7', title: 'Your mentored sprint', position: 1 },
  ],
  sections: [
    { id: 's1', chapter_id: 'ch1', title: 'Welcome to Python', content_type: 'youtube', content: 'Start coding with variables, expressions, and your first Python program.', asset_url: 'ssa-python-introduction', duration: '8 min', position: 1 },
    { id: 's2', chapter_id: 'ch1', title: 'Variables and types', content_type: 'text', content: 'Learn how Python names, stores, and transforms information. Try examples with strings, numbers, and booleans.', asset_url: '', duration: '12 min', position: 2 },
    { id: 's3', chapter_id: 'ch1', title: 'Python readiness check', content_type: 'quiz', content: 'Answer the knowledge-check questions to reinforce the foundations.', asset_url: '', duration: '5 min', position: 1 },
    { id: 's4', chapter_id: 'ch2', title: 'Functions that solve problems', content_type: 'url', content: 'Review the SSA lesson resource on reusable functions and problem decomposition.', asset_url: 'ssa-resource-python-functions', duration: '10 min', position: 1 },
    { id: 's5', chapter_id: 'ch3', title: 'Build a command-line tool', content_type: 'text', content: 'Use input, decisions, and functions to build a small Python application.', asset_url: '', duration: '25 min', position: 1 },
    { id: 's6', chapter_id: 'ch4', title: 'Anatomy of an AI agent', content_type: 'youtube', content: 'Explore how an agent plans, uses tools, and reflects on its work.', asset_url: 'ssa-agentic-ai-overview', duration: '11 min', position: 1 },
    { id: 's7', chapter_id: 'ch5', title: 'Secure cloud deployment', content_type: 'url', content: 'Follow the SSA DevSecOps deployment checklist from source to cloud.', asset_url: 'ssa-secure-cloud-checklist', duration: '14 min', position: 1 },
    { id: 's8', chapter_id: 'ch6', title: 'Read the data story', content_type: 'text', content: 'Start with a question, inspect your data, and choose a clear way to communicate what you find.', asset_url: '', duration: '9 min', position: 1 },
    { id: 's9', chapter_id: 'ch7', title: 'Semantic HTML in practice', content_type: 'youtube', content: 'Create a structured, accessible page before adding visual polish.', asset_url: 'ssa-fullstack-html', duration: '13 min', position: 1 },
    { id: 's10', chapter_id: 'ch8', title: 'Sprint brief and reflection', content_type: 'text', content: 'Choose a real project goal, define your next milestone, and share your reflection with your mentor.', asset_url: '', duration: '15 min', position: 1 },
    { id: 's-empty-quiz', chapter_id: 'ch3', title: 'Optional project quiz', content_type: 'quiz', content: 'This section is ready for questions to be added by a trainer.', asset_url: '', duration: '3 min', position: 2 },
  ],
  student_enrollments: [
    { id: 'en1', student_id: 'u-st1', course_id: 'c-python', enrollment_status: 'active', progress: 42, grade: null, enrolled_at: '2026-10-04', completed_sections: ['s1', 's2'] },
    { id: 'en2', student_id: 'u-st2', course_id: 'c-python', enrollment_status: 'active', progress: 18, grade: null, enrolled_at: '2026-10-06', completed_sections: ['s1'] },
    { id: 'en3', student_id: 'u-st1', course_id: 'c-agentic', enrollment_status: 'active', progress: 26, grade: null, enrolled_at: '2026-10-11', completed_sections: [] },
    { id: 'en4', student_id: 'u-st3', course_id: 'c-analytics', enrollment_status: 'inactive', progress: 35, grade: null, enrolled_at: '2026-09-18', completed_sections: ['s8'] },
  ],
  student_batches: [
    { id: 'sb1', student_id: 'u-st1', batch_id: 'b-2026a', status: 'active' },
    { id: 'sb2', student_id: 'u-st2', batch_id: 'b-2026a', status: 'active' },
    { id: 'sb3', student_id: 'u-st3', batch_id: 'b-2026b', status: 'active' },
  ],
  batch_course_enrollments: [
    { id: 'bce1', batch_id: 'b-2026a', course_id: 'c-python', status: 'active' },
    { id: 'bce2', batch_id: 'b-2026b', course_id: 'c-agentic', status: 'active' },
  ],
  mcq_questions: [
    { id: 'mcq1', section_id: 's3', question: 'Which value stores a whole number in Python?', options: ['An integer', 'A boolean', 'A comment'], correct_option: 0 },
    { id: 'mcq2', section_id: 's3', question: 'What does a named function help you do?', options: ['Repeat a useful block of logic', 'Delete every variable', 'Change the Python language'], correct_option: 0 },
  ],
  bulk_import_batches: [{ id: 'ib1', file_name: 'cohort-2026-a.csv', records_seen: 24, records_added: 22, duplicates_skipped: 2, status: 'complete', imported_at: '2026-10-01' }],
  audit_logs: [{ id: 'al1', actor_id: 'u-pm', actor_role: 'PROGRAM_MANAGER', action: 'demo_seeded', entity: 'workspace', entity_id: 'ssa', details: 'SSA demo workspace initialized', created_at: timestamp }],
  assignments: [
    { id: 'as1', course_id: 'c-python', title: 'Python mini-project', instructions: 'Build a small Python program and explain the problem it solves.', due_date: '2026-12-15', points: 20, status: 'open', created_by: 'u-tr' },
    { id: 'as2', course_id: 'c-agentic', title: 'Agent workflow design', instructions: 'Describe a useful multi-agent workflow and how you would evaluate it.', due_date: '2026-12-18', points: 30, status: 'open', created_by: 'u-lt' },
  ],
  assignment_assets: [
    { id: 'aa1', assignment_id: 'as1', name: 'python-project-brief.pdf', asset_url: 'python-project-brief.pdf', asset_type: 'application/pdf' },
    { id: 'aa2', assignment_id: 'as2', name: 'agent-workflow-template.pdf', asset_url: 'agent-workflow-template.pdf', asset_type: 'application/pdf' },
  ],
  assignment_submissions: [
    { id: 'sub1', assignment_id: 'as1', student_id: 'u-st1', submission_text: 'I built a small Python app that organizes my study tasks.', file_name: '', submitted_at: '2026-12-01', status: 'submitted', grade: null, feedback: '' },
    { id: 'sub2', assignment_id: 'as1', student_id: 'u-st2', submission_text: 'My program converts a temperature and explains the result.', file_name: 'temperature-tool.py', submitted_at: '2026-11-29', status: 'graded', grade: 18, feedback: 'Thoughtful program structure. Add one more test case to make it even stronger.' },
  ],
}

interface ContextValue {
  data: Store
  role: RoleId
  setRole: (role: RoleId) => void
  mutate: (table: TableName, rows: Row[], action: string, target: string, details?: string, confirmed?: boolean) => boolean
  log: (action: string, entity: string, entityId: string, details?: string) => void
  reset: () => void
}
const Ctx = createContext<ContextValue | null>(null)
const STORAGE_KEY = 'ssa-stellarx-v33-tech-programs-v2'
const isPublished = (course?: Row) => String(course?.status ?? '').toLowerCase() === 'published'
const isActive = (value: unknown) => String(value ?? '').toLowerCase() === 'active'
function validStore(value: unknown): value is Store {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return tableNames.every(table => Array.isArray(record[table]))
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Store>(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) { const parsed: unknown = JSON.parse(saved); if (validStore(parsed)) return parsed } } catch { /* use fresh local demo seed */ }
    return seed
  })
  const dataRef = useRef(data)
  const [role, setRoleState] = useState<RoleId>('PROGRAM_MANAGER')
  const persist = (next: Store) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (error) {
      throw new Error(`Unable to save SSA demo data to localStorage: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const commit = (next: Store) => {
    persist(next)
    dataRef.current = next
    setData(next)
  }
  useEffect(() => { persist(dataRef.current) }, [])
  const makeAudit = (prev: Store, actorRole: RoleId, action: string, entity: string, entityId: string, details: string): Row => {
    const actor = prev.users.find(user => user.role_id === actorRole)
    return Object.freeze({ id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, actor_id: actor?.id ?? actorRole, actor_role: actorRole, action, entity, entity_id: entityId, details, created_at: new Date().toISOString() })
  }
  const log = (action: string, entity: string, entityId: string, details = '') => {
    const prev = dataRef.current
    commit({ ...prev, audit_logs: [makeAudit(prev, role, action, entity, entityId, details), ...prev.audit_logs] })
  }
  const setRole = (nextRole: RoleId) => {
    if (nextRole === role) return
    const prev = dataRef.current
    commit({ ...prev, audit_logs: [makeAudit(prev, role, 'role_preview_changed', 'users', prev.users.find(user => user.role_id === role)?.id ?? role, `Switched from ${role} to ${nextRole}`), ...prev.audit_logs] })
    setRoleState(nextRole)
  }
  const mutate = (table: TableName, rows: Row[], action: string, target: string, details = '', confirmed = false) => {
    const prev = dataRef.current
    const before = prev[table]
    if (table === 'audit_logs') return false
    if (table === 'clients' && (role !== 'PROGRAM_MANAGER' || !confirmed)) return false
    if (table === 'sections' && rows.some(section => !['url', 'youtube', 'quiz', 'text'].includes(section.content_type))) return false
    if (table === 'courses') {
      if (rows.some(row => !['draft', 'published'].includes(String(row.status ?? '').toLowerCase()))) return false
      if (rows.some(row => !before.some(old => old.id === row.id) && String(row.status).toLowerCase() !== 'draft')) return false
      const lifecycleChanges = rows.flatMap(row => {
        const old = before.find(item => item.id === row.id)
        const oldStatus = String(old?.status ?? '').toLowerCase()
        const nextStatus = String(row.status ?? '').toLowerCase()
        return old && oldStatus !== nextStatus ? [{ oldStatus, nextStatus }] : []
      })
      const removesPublished = before.some(old => isPublished(old) && !rows.some(row => row.id === old.id))
      const invalidTransition = lifecycleChanges.some(({ oldStatus, nextStatus }) =>
        !((oldStatus === 'draft' && nextStatus === 'published') || (oldStatus === 'published' && nextStatus === 'draft')),
      )
      if (invalidTransition || (lifecycleChanges.length > 0 && (role !== 'PROGRAM_MANAGER' || !confirmed)) ||
        (removesPublished && (role !== 'PROGRAM_MANAGER' || !confirmed))) return false
    }
    if (table === 'student_enrollments') {
      const activationRows = rows.filter(row => {
        const old = before.find(item => item.id === row.id)
        if (!isActive(row.enrollment_status)) return false
        if (old && (old.student_id !== row.student_id || old.course_id !== row.course_id)) return true
        return !old || !isActive(old.enrollment_status)
      })
      if (activationRows.some(row => {
        const old = before.find(item => item.id === row.id)
        return Boolean(old && (old.student_id !== row.student_id || old.course_id !== row.course_id)) ||
          !isPublished(prev.courses.find(course => course.id === row.course_id))
      })) return false
    }
    if (table === 'batch_course_enrollments' && rows.some(row => {
      const old = before.find(item => item.id === row.id)
      const activating = isActive(row.status) && (!old || !isActive(old.status) || old.course_id !== row.course_id)
      return activating && (!isPublished(prev.courses.find(course => course.id === row.course_id)) ||
        (old && old.course_id !== row.course_id))
    })) {
      return false
    }
    const nextRows = table === 'student_enrollments'
      ? rows.map(row => {
        const old = before.find(item => item.id === row.id)
        if (!old || !isActive(row.enrollment_status) || isActive(old.enrollment_status)) return row
        return {
          ...row,
          student_id: old.student_id,
          course_id: old.course_id,
          enrolled_at: old.enrolled_at,
          progress: old.progress,
          progress_percentage: old.progress_percentage,
          completed_sections: old.completed_sections,
          grade: old.grade,
          last_active_slide_id: old.last_active_slide_id,
          last_active_section_title: old.last_active_section_title,
        }
      })
      : rows
    const audit = makeAudit(prev, role, action, table, target, details)
    commit({ ...prev, [table]: nextRows, audit_logs: [audit, ...prev.audit_logs] })
    return true
  }
  const reset = () => {
    const prev = dataRef.current
    const resetEvent = makeAudit(prev, role, 'demo_data_reset', 'workspace', 'ssa-demo', 'Demo seed restored; previous local demo state cleared.')
    commit({ ...seed, audit_logs: [resetEvent, ...prev.audit_logs] })
    setRoleState('PROGRAM_MANAGER')
  }
  const value = useMemo(() => ({ data, role, setRole, mutate, log, reset }), [data, role])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useStore() {
  const value = useContext(Ctx)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
