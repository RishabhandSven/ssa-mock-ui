import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, Check, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, Clock3, FileText, GraduationCap, LayoutDashboard,
  ListChecks, LockKeyhole, Menu, Plus, Search, ShieldCheck, Sparkles, Users, X, Upload,
  Video, Headphones, Image, MessageSquareText, ClipboardList, Layers3, RotateCcw, Send,
  EyeOff, Pencil, Trash2, ExternalLink, Play, FileImage, type LucideIcon,
} from 'lucide-react'
import { roleIds, tableLabels, tableNames, useStore, type RoleId, type Row, type TableName } from './store'

type StudioTab = 'Overview' | 'Programs' | 'Courses' | 'Curriculum' | 'Students' | 'Trainers' | 'Enrollments' | 'Imports' | 'Assignments' | 'Grades' | 'Batches' | 'Clients' | 'Audit log' | 'Settings'

const studioTabSlugs: Record<StudioTab, string> = {
  Overview: 'overview',
  Programs: 'programs',
  Courses: 'courses',
  Curriculum: 'curriculum',
  Students: 'students',
  Trainers: 'trainers',
  Enrollments: 'enrollments',
  Imports: 'imports',
  Assignments: 'assignments',
  Grades: 'grades',
  Batches: 'batches',
  Clients: 'clients',
  'Audit log': 'audit-logs',
  Settings: 'settings',
}
type Dialog = { kind: 'client'|'user'|'course'|'enroll'|'import'|'assignment'|'publish'|'unpublish'; id?: string; userRole?:RoleId } | null
type PendingClientChange = { action: 'client_created'|'client_updated'|'client_deactivated'|'client_reactivated'|'client_deleted'; row: Row }
const roleLabels: Record<RoleId,string> = {
  PROGRAM_MANAGER: 'Program Manager', TRAINER_COORDINATOR: 'Trainer Coordinator',
  TRAINER: 'Trainer', STUDENT: 'Student',
}
const roleAbilities: Record<RoleId,string[]> = {
  PROGRAM_MANAGER: ['clients.write','users.write','courses.write','courses.publish','enrollments.write','imports.write','assignments.write','grading.write','curriculum.write'],
  TRAINER_COORDINATOR: ['users.write','courses.write','enrollments.write','imports.write','assignments.write','curriculum.write'],
  TRAINER: ['curriculum.write','assignments.write','grading.write'],
  STUDENT: [],
}
const roleCan = (role: RoleId, permission: string) => roleAbilities[role].includes(permission)
const personName = (person?: Row) => person ? `${person.first_name} ${person.last_name}` : 'SSA learner'
const initials = (name: string) => name.split(/\s+/).filter(Boolean).map(part=>part[0]).slice(0,2).join('').toUpperCase()
const localDate = () => new Date().toISOString().slice(0,10)
const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`

const MA_EASE = [0.22, 1, 0.36, 1] as const
const MA_VIEWPORT = { once: true, amount: 'some' as const }

const SPARK_OFFSETS = [
  { x: -13, y: -11, color: '#EE5B00' },
  { x: 14, y: -10, color: '#38BDF8' },
  { x: 15, y: 6, color: '#34D399' },
  { x: -14, y: 8, color: '#A78BFA' },
  { x: 0, y: -16, color: '#EE5B00' },
  { x: 3, y: 15, color: '#38BDF8' },
]

function CompletionCheckBadge({ completed, size = 22 }: { completed: boolean; size?: number }) {
  const prevCompleted = useRef(completed)
  const [burstKey, setBurstKey] = useState(0)

  useEffect(() => {
    if (completed && !prevCompleted.current) {
      setBurstKey(k => k + 1)
    }
    prevCompleted.current = completed
  }, [completed])

  return (
    <span className="ssa-check-badge-wrap" style={{ width: size, height: size }} aria-hidden="true">
      <motion.span
        className={`ssa-check-badge ${completed ? 'is-complete' : ''}`}
        animate={completed ? { scale: [0.78, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.24, ease: MA_EASE }}
      >
        <svg width={Math.round(size * 0.58)} height={Math.round(size * 0.58)} viewBox="0 0 16 16" fill="none">
          <motion.path
            d="M3.2 8.4L6.4 11.4L12.8 4.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: completed ? 1 : 0.85, opacity: completed ? 1 : 0.55 }}
            transition={{ duration: 0.22, ease: MA_EASE }}
          />
        </svg>
      </motion.span>
      {burstKey > 0 && completed && (
        <span className="ssa-check-sparks" key={burstKey}>
          {SPARK_OFFSETS.map((spark, idx) => (
            <motion.span
              key={idx}
              className="ssa-check-spark"
              style={{ backgroundColor: spark.color }}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95 }}
              animate={{ x: spark.x, y: spark.y, scale: 1, opacity: 0 }}
              transition={{ duration: 0.42, ease: MA_EASE }}
            />
          ))}
        </span>
      )}
    </span>
  )
}

function ScallopedSealBadge({ label = 'Milestone complete' }: { label?: string }) {
  return (
    <motion.span
      className="ssa-scalloped-seal"
      title={label}
      aria-label={label}
      initial={{ rotateY: -70, scale: 0.85, opacity: 0 }}
      whileInView={{ rotateY: 0, scale: 1, opacity: 1 }}
      viewport={MA_VIEWPORT}
      transition={{ duration: 0.36, ease: MA_EASE }}
    >
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ssaSealGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EE5B00" />
            <stop offset="100%" stopColor="#183564" />
          </linearGradient>
        </defs>
        <path
          d="M14 1.5L16.7 3.6L20.1 3.1L21.3 6.3L24.5 7.5L24 10.9L26.1 13.6L24 16.3L24.5 19.7L21.3 20.9L20.1 24.1L16.7 23.6L14 25.7L11.3 23.6L7.9 24.1L6.7 20.9L3.5 19.7L4 16.3L1.9 13.6L4 10.9L3.5 7.5L6.7 6.3L7.9 3.1L11.3 3.6L14 1.5Z"
          fill="url(#ssaSealGrad)"
          stroke="rgba(238, 242, 248, 0.35)"
          strokeWidth="1"
        />
        <path d="M9.6 14.1L12.5 16.9L18.4 10.8" stroke="#EEF2F8" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.span>
  )
}

function AnimatedCounter({ value, suffix = '%' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const start = prevRef.current
    const end = value
    if (start === end) return
    const duration = 380
    const startTime = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(start + (end - start) * eased))
      if (t < 1) raf = requestAnimationFrame(step)
      else prevRef.current = end
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])

  return <>{display}{suffix}</>
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: '0% 50%',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: 'linear-gradient(90deg, rgba(238, 91, 0, 0.72), #EE5B00)',
        zIndex: 60,
        pointerEvents: 'none',
      }}
    />
  )
}

function MaskedTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div style={{ overflow: 'hidden' }}>
      <motion.h1
        className={className}
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.36, ease: MA_EASE }}
      >
        {children}
      </motion.h1>
    </div>
  )
}

function WordStagger({ text, className = '' }: { text: string; className?: string }) {
  const words = text.split(' ')
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={MA_VIEWPORT}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.035 } },
      }}
      style={{ display: 'inline-block' }}
    >
      {words.map((word, idx) => (
        <motion.span
          key={idx}
          style={{ display: 'inline-block', marginRight: '0.28em' }}
          variants={{
            hidden: { y: 12, opacity: 0 },
            visible: { y: 0, opacity: 1, transition: { duration: 0.3, ease: MA_EASE } },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  )
}

function LockoutOverlay({
  user,
  roleLabel,
  storedPassword,
  onUnlock,
  onLogout,
}: {
  user?: Row
  roleLabel: string
  storedPassword: string
  onUnlock: () => void
  onLogout: () => void
}) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (pw === storedPassword || pw === 'demo1234') {
      setError('')
      setPw('')
      onUnlock()
    } else {
      setError('Incorrect password. Try your current password or demo1234.')
      setShakeKey(k => k + 1)
    }
  }

  return (
    <motion.div
      className="ssa-lockout-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: MA_EASE }}
      role="dialog"
      aria-modal="true"
      aria-label="Session locked"
    >
      <motion.form
        key={shakeKey}
        className="ssa-lockout-card"
        onSubmit={handleSubmit}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={shakeKey > 0 ? { x: [-6, 6, -4, 4, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: MA_EASE }}
      >
        <div className="ssa-lockout-icon"><LockKeyhole size={24} /></div>
        <span className="ssa-kicker">SESSION LOCKED</span>
        <h2>{personName(user)}</h2>
        <p>{roleLabel} · Enter password to resume</p>
        <input
          type="password"
          autoFocus
          placeholder="Enter password (demo1234)"
          value={pw}
          onChange={e => setPw(e.target.value)}
        />
        {error && <small className="ssa-lockout-error">{error}</small>}
        <div className="ssa-lockout-actions">
          <button type="button" className="ssa-button ssa-button-quiet" onClick={onLogout}>Logout</button>
          <button type="submit" className="ssa-button ssa-button-orange">Unlock <ArrowRight size={15} /></button>
        </div>
      </motion.form>
    </motion.div>
  )
}

export default function App() {
  const {data,role,setRole,mutate,log,reset}=useStore()
  const [area,setArea]=useState<'Catalog'|'My learning'|'Studio'>('Catalog')
  const [tab,setTab]=useState<StudioTab>('Overview')
  const [courseId,setCourseId]=useState('c-python')
  const [showCourseDetail,setShowCourseDetail]=useState(false)
  const [search,setSearch]=useState('')
  const [category,setCategory]=useState('All pathways')
  const [selectedSection,setSelectedSection]=useState('s1')
  const [fullscreenSection,setFullscreenSection]=useState<string|null>(null)
  const [locked,setLocked]=useState(false)
  const [lockTimeout,setLockTimeout]=useState<string>(()=>localStorage.getItem('ssa_lock_timeout')||'Off')
  const [userPasswords,setUserPasswords]=useState<Record<string,string>>(()=>{
    try{return JSON.parse(localStorage.getItem('ssa_user_passwords')||'{}')}catch{return {}}
  })
  const updateLockTimeout=(val:string)=>{setLockTimeout(val);localStorage.setItem('ssa_lock_timeout',val)}
  const updatePassword=(userId:string,newPw:string)=>{
    const next={...userPasswords,[userId]:newPw}
    setUserPasswords(next)
    localStorage.setItem('ssa_user_passwords',JSON.stringify(next))
  }
  useEffect(()=>{
    window.scrollTo({top:0,left:0,behavior:'instant' as ScrollBehavior})
    const activeCourse = data.courses.find(c => c.id === courseId)
    const nextPath =
      area === 'My learning' ? '/learning'
      : area === 'Studio' ? `/studio/${studioTabSlugs[tab]}`
      : showCourseDetail && activeCourse ? `/catalog/${activeCourse.slug || activeCourse.id}`
      : '/catalog'
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.replaceState(null, '', nextPath)
    }
  },[area,tab,showCourseDetail,courseId,fullscreenSection,data.courses])
  const [drawer,setDrawer]=useState(false)
  const [roleMenu,setRoleMenu]=useState(false)
  const roleHolderRef=useRef<HTMLDivElement>(null)
  const [dialog,setDialog]=useState<Dialog>(null)
  const [toast,setToast]=useState('')
  const [confirmReset,setConfirmReset]=useState(false)
  const [pendingClientChange,setPendingClientChange]=useState<PendingClientChange|null>(null)
  useEffect(()=>{
    if(!roleMenu&&!drawer)return
    const closeMenus=()=>{setRoleMenu(false);setDrawer(false)}
    const handlePointerDown=(event:PointerEvent)=>{
      if(roleHolderRef.current?.contains(event.target as Node))return
      setRoleMenu(false)
    }
    const handleKeyDown=(event:KeyboardEvent)=>{
      if(event.key==='Escape')closeMenus()
    }
    document.addEventListener('pointerdown',handlePointerDown)
    window.addEventListener('keydown',handleKeyDown)
    window.addEventListener('scroll',closeMenus,true)
    return ()=>{
      document.removeEventListener('pointerdown',handlePointerDown)
      window.removeEventListener('keydown',handleKeyDown)
      window.removeEventListener('scroll',closeMenus,true)
    }
  },[roleMenu,drawer])
  useEffect(()=>{
    if(role==='STUDENT'&&area==='Studio'&&!['Overview','Courses','Grades'].includes(tab)){
      setTab('Overview')
      setSearch('')
    }
  },[role,area,tab])
  const notify=(message:string)=>{setToast(message);window.setTimeout(()=>setToast(''),3000)}
  const course=data.courses.find(course=>course.id===courseId)??data.courses[0]
  const student=data.users.find(user=>user.role_id==='STUDENT'&&user.status==='active')
  const currentUser=data.users.find(user=>user.role_id===role)
  const courseCategories=[...new Set(data.categories.map(item=>item.name))]
  const goToCourse=(id:string)=>{setCourseId(id);setArea('Catalog');setShowCourseDetail(true);setSelectedSection(data.sections.find(section=>data.chapters.some(chapter=>chapter.id===section.chapter_id&&data.modules.some(module=>module.id===chapter.module_id&&module.course_id===id)))?.id??'')}
  const changeArea=(next:'Catalog'|'My learning'|'Studio')=>{setArea(next);if(next==='Catalog')setShowCourseDetail(false);setSearch('');setDrawer(false);if(next==='Studio')setTab('Overview')}
  const beginAction=(kind:NonNullable<Dialog>['kind'],id?:string,userRole?:RoleId)=>{
    const needed:Record<string,string>={client:'clients.write',user:'users.write',course:'courses.write',enroll:'enrollments.write',import:'imports.write',assignment:'assignments.write'}
    if(needed[kind]&&!roleCan(role,needed[kind]))return notify(`Your ${roleLabels[role]} role cannot perform this action`)
    setDialog({kind,id,userRole})
  }
  const enroll=(selectedCourse:Row)=>{
    if(role!=='STUDENT')return notify('Switch to the Student role to enroll in this learning pathway')
    if(String(selectedCourse.status).toLowerCase()!=='published')return notify('DIRECT enrollment is only available for PUBLISHED courses')
    const learner=data.users.find(user=>user.role_id==='STUDENT'&&user.status==='active')
    if(!learner)return notify('An active student profile is required')
    const existing=data.student_enrollments.find(entry=>entry.student_id===learner.id&&entry.course_id===selectedCourse.id)
    if(existing?.enrollment_status==='active')return notify('You are already enrolled in this pathway')
    if(existing){
      if(!mutate('student_enrollments',data.student_enrollments.map(entry=>entry.id===existing.id?{...entry,enrollment_status:'active',reactivated_at:localDate()}:entry),'enrollment_reactivated',existing.id,`Progress retained at ${existing.progress}%`))return notify('Re-enrollment requires a PUBLISHED course. Your saved progress remains unchanged.')
      return notify(`Welcome back — ${existing.progress}% progress and previous work are restored`)
    }
    const batch=data.batches.find(item=>item.status==='active'&&item.program_id===selectedCourse.program_id)
    const enrollment={id:uid('enr'),student_id:learner.id,course_id:selectedCourse.id,enrollment_status:'active',progress:0,grade:null,enrolled_at:localDate(),completed_sections:[]}
    if(!mutate('student_enrollments',[...data.student_enrollments,enrollment],'student_enrolled',enrollment.id,`${personName(learner)} · ${selectedCourse.title}`))return notify('DIRECT enrollment is only available for PUBLISHED courses.')
    if(batch&&!data.student_batches.some(item=>item.student_id===learner.id&&item.batch_id===batch.id&&item.status==='active')){
      if(!mutate('student_batches',[...data.student_batches,{id:uid('sb'),student_id:learner.id,batch_id:batch.id,status:'active'}],'student_added_to_batch',learner.id,batch.name))return notify('Unable to add this learner to the selected batch.')
    }
    if(batch&&!data.batch_course_enrollments.some(item=>item.batch_id===batch.id&&item.course_id===selectedCourse.id&&item.status==='active')){
      if(!mutate('batch_course_enrollments',[...data.batch_course_enrollments,{id:uid('bce'),batch_id:batch.id,course_id:selectedCourse.id,status:'active'}],'batch_course_linked_to_course',batch.id,selectedCourse.title))return notify('BATCH enrollment is only available for PUBLISHED courses.')
    }
    notify(`Enrolled in ${selectedCourse.title}`)
  }
  const saveDialog=(event:FormEvent<HTMLFormElement>,csvText:string,fileName:string)=>{
    event.preventDefault()
    const values=Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string,string>
    if(!dialog)return
    if(dialog.kind==='publish'||dialog.kind==='unpublish'){
      const selected=data.courses.find(item=>item.id===dialog.id)
      if(!selected)return
      if(dialog.kind==='publish'&&!roleCan(role,'courses.publish'))return notify('Only a Program Manager can publish a course')
      if(dialog.kind==='publish'){
        const modules=data.modules.filter(item=>item.course_id===selected.id)
        const ready=modules.length>0&&modules.some(module=>data.chapters.some(chapter=>chapter.module_id===module.id&&data.sections.some(section=>section.chapter_id===chapter.id)))
        if(!ready)return notify('Add at least one module, chapter, and section before publishing')
      }
      const nextStatus=dialog.kind==='publish'?'published':'draft'
      if(!mutate('courses',data.courses.map(item=>item.id===selected.id?{...item,status:nextStatus,published_at:nextStatus==='published'?new Date().toISOString():item.published_at}:item),dialog.kind==='publish'?'course_published':'course_unpublished',selected.id,selected.title,true))return notify('Course lifecycle changes require Program Manager confirmation')
      notify(`${selected.title} ${dialog.kind==='publish'?'published':'unpublished'}`);setDialog(null);return
    }
    if(dialog.kind==='client'){
      if(!roleCan(role,'clients.write'))return notify('Only a Program Manager can manage client records')
      const name=values.name.trim()
      const existing=data.clients.find(item=>item.id===dialog.id)
      const row={...existing,id:existing?.id??uid('client'),name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),contact_email:values.contact_email.trim(),status:existing?.status??'active',created_at:existing?.created_at??new Date().toISOString()}
      if(!row.name)return notify('Enter a client name')
      setPendingClientChange({action:existing?'client_updated':'client_created',row})
      setDialog(null)
      return
    }else if(dialog.kind==='user'){
      if(!roleCan(role,'users.write'))return notify('Your role cannot create user records')
      const names=(values.full_name??'').trim().split(/\s+/).filter(Boolean)
      if(names.length<2)return notify('Enter the learner’s full name')
      const email=values.email.trim().toLowerCase()
      if(data.users.some(user=>user.email.toLowerCase()===email))return notify('That email is already in the SSA directory')
      const newUser={id:uid('user'),first_name:names[0],last_name:names.slice(1).join(' '),email,role_id:(values.role_id||'STUDENT') as RoleId,status:'active',avatar:initials(values.full_name),created_at:new Date().toISOString()}
      mutate('users',[...data.users,newUser],'user_created',newUser.id,`${personName(newUser)} · ${newUser.role_id}`);notify(`${personName(newUser)} added`)
    }else if(dialog.kind==='course'){
      if(!roleCan(role,'courses.write'))return notify('Your role cannot create courses')
      const title=values.title.trim()
      if(!title)return notify('Enter a course title')
      const existing=data.courses.find(item=>item.id===dialog.id)
      if(existing){
        const row={...existing,id:existing.id,title,slug:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),description:values.description.trim(),category_id:values.category_id,program_id:values.program_id,client_id:values.client_id,trainer_id:values.trainer_id}
        mutate('courses',data.courses.map(item=>item.id===existing.id?row:item),'course_updated',row.id,row.title);notify('Course details updated')
      }else{
        const row={id:uid('course'),title,slug:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),description:values.description.trim(),category_id:values.category_id,program_id:values.program_id,client_id:values.client_id,trainer_id:values.trainer_id,status:'draft',cover:'cyan',level:values.level||'All levels',duration:values.duration||'4 weeks',learner_count:0,featured:false,published_at:null}
        mutate('courses',[...data.courses,row],'course_created',row.id,row.title);notify('Course draft created')
      }
    }else if(dialog.kind==='enroll'){
      const chosenCourse=data.courses.find(item=>item.id===values.course_id)
      const chosenStudent=data.users.find(item=>item.id===values.student_id&&item.role_id==='STUDENT'&&item.status==='active')
      if(!chosenCourse||String(chosenCourse.status).toLowerCase()!=='published')return notify('DIRECT and BATCH enrollments are only available for PUBLISHED courses')
      if(!chosenStudent)return notify('Choose an active student account')
      const existing=data.student_enrollments.find(item=>item.student_id===chosenStudent.id&&item.course_id===chosenCourse.id)
      if(existing?.enrollment_status==='active')return notify('This student is already enrolled')
      if(existing&&!mutate('student_enrollments',data.student_enrollments.map(item=>item.id===existing.id?{...item,enrollment_status:'active',reactivated_at:localDate()}:item),'enrollment_reactivated',existing.id,`Progress preserved at ${existing.progress}%`))return notify('Re-enrollment requires a PUBLISHED course. The learner’s saved progress remains unchanged.')
      else {
        if(!existing&&!mutate('student_enrollments',[...data.student_enrollments,{id:uid('enr'),student_id:chosenStudent.id,course_id:chosenCourse.id,enrollment_status:'active',progress:0,grade:null,enrolled_at:localDate(),completed_sections:[]}],'student_enrolled',chosenStudent.id,chosenCourse.title))return notify('DIRECT and BATCH enrollments are only available for PUBLISHED courses.')
        const batch=data.batches.find(item=>item.status==='active'&&item.program_id===chosenCourse.program_id)
        if(!existing&&batch&&!data.student_batches.some(item=>item.student_id===chosenStudent.id&&item.batch_id===batch.id&&item.status==='active')&&!mutate('student_batches',[...data.student_batches,{id:uid('sb'),student_id:chosenStudent.id,batch_id:batch.id,status:'active'}],'student_added_to_batch',chosenStudent.id,batch.name))return notify('Unable to add this learner to the selected batch.')
        if(!existing&&batch&&!data.batch_course_enrollments.some(item=>item.batch_id===batch.id&&item.course_id===chosenCourse.id&&item.status==='active')&&!mutate('batch_course_enrollments',[...data.batch_course_enrollments,{id:uid('bce'),batch_id:batch.id,course_id:chosenCourse.id,status:'active'}],'batch_course_linked_to_course',batch.id,chosenCourse.title))return notify('BATCH enrollment is only available for PUBLISHED courses.')
      }
      notify(existing?'Enrollment restored; learner progress retained':'Student enrolled')
    }else if(dialog.kind==='import'){
      if(!roleCan(role,'imports.write'))return notify('Your role cannot import learners')
      const entries=parseCsv(csvText)
      if(!entries.length)return notify('No valid name and email rows were found')
      const existingEmails=new Set(data.users.map(user=>user.email.toLowerCase()))
      let skippedStudents=0
      const imported:Row[]=[]
      entries.forEach(entry=>{
        const email=entry.email.toLowerCase()
        if(existingEmails.has(email)){skippedStudents++;return}
        existingEmails.add(email)
        const names=entry.name.trim().split(/\s+/)
        imported.push({id:uid('user'),first_name:names[0],last_name:names.slice(1).join(' ')||'Learner',email,role_id:'STUDENT',status:'active',avatar:initials(entry.name),created_at:new Date().toISOString()})
      })
      const batch={id:uid('import'),file_name:fileName||'ssa-learner-import.csv',records_seen:entries.length,records_added:imported.length,duplicates_skipped:skippedStudents,status:'complete',imported_at:new Date().toISOString()}
      mutate('users',[...data.users,...imported],'bulk_import_users',batch.id,`${batch.file_name}: ${batch.records_added} added, ${skippedStudents} duplicates skipped`)
      mutate('bulk_import_batches',[...data.bulk_import_batches,batch],'bulk_import_batch_completed',batch.id,batch.file_name)
      notify(`Import complete: ${imported.length} added · ${skippedStudents} duplicate(s) skipped`)
    }else if(dialog.kind==='assignment'){
      if(!roleCan(role,'assignments.write'))return notify('Your role cannot create assignments')
      const row={id:uid('assignment'),course_id:values.course_id,title:values.title.trim(),instructions:values.instructions.trim(),due_date:values.due_date,points:Number(values.points)||20,status:'open',created_by:currentUser?.id??role}
      if(!row.title)return notify('Enter an assignment title')
      mutate('assignments',[...data.assignments,row],'assignment_created',row.id,row.title);notify('Assignment added to the course')
    }
    setDialog(null)
  }
  const openLifecycle=(kind:'publish'|'unpublish',id:string)=>{
    const course=data.courses.find(item=>item.id===id)
    if(kind==='publish'&&!roleCan(role,'courses.publish'))return notify('Only a Program Manager can publish courses')
    if(kind==='unpublish'&&role!=='PROGRAM_MANAGER')return notify('Only a Program Manager can unpublish courses')
    setDialog({kind,id})
  }
  const confirmClientChange=()=>{
    if(!pendingClientChange)return
    const {action,row}=pendingClientChange
    const rows=action==='client_created'
      ?[...data.clients,row]
      :action==='client_deleted'
        ?data.clients.filter(item=>item.id!==row.id)
        :data.clients.map(item=>item.id===row.id?row:item)
    if(!mutate('clients',rows,action,row.id,row.name,true))notify('Only a Program Manager can confirm client changes')
    else notify(action==='client_created'?'SSA client created':action==='client_updated'?'SSA client updated':action==='client_deleted'?'SSA client deleted':`Client ${row.status==='inactive'?'deactivated':'reactivated'}; relationships retained`)
    setPendingClientChange(null)
  }
  const doReset=()=>{reset();setArea('Catalog');setShowCourseDetail(false);setTab('Overview');setDialog(null);setConfirmReset(false);notify('SSA demo data restored')}
  const createQuestionResponse=(section:Row,answers:Record<string,number>)=>{
    if(role!=='STUDENT')return notify('Switch to the Student role to submit a quiz response')
    if(course.status!=='published')return notify('This course is unpublished. Lesson access is paused.')
    if(section.content_type!=='quiz')return notify('Only quiz sections can submit quiz responses.')
    const questions=data.mcq_questions.filter(item=>item.section_id===section.id)
    if(!questions.length)return notify('This quiz has no questions yet')
    const activeEnrollment=data.student_enrollments.find(item=>item.student_id===student?.id&&item.course_id===course.id&&item.enrollment_status==='active')
    if(!activeEnrollment)return notify('An active enrollment is required to submit this quiz')
    const correct=questions.filter(question=>question.correct_option===answers[question.id]).length
    const pct=Math.round(correct/questions.length*100)
    const latest=data.student_enrollments.find(item=>item.student_id===student?.id&&item.course_id===course.id)
    const done=[...new Set([...(latest?.completed_sections??[]),section.id])]
    if(latest)mutate('student_enrollments',data.student_enrollments.map(item=>item.id===latest.id?{...item,completed_sections:done,progress:Math.min(100,Math.round(done.length/Math.max(1,data.sections.filter(s=>data.chapters.some(c=>c.id===s.chapter_id&&data.modules.some(m=>m.id===c.module_id&&m.course_id===course.id))).length)*100))}:item),'section_quiz_completed',section.id,`Score ${pct}%`)
    else log('section_quiz_completed','sections',section.id,`Score ${pct}%`)
    notify(`Knowledge check complete · ${pct}%`)
  }
  const navTo=(next:StudioTab)=>{setTab(next);setSearch('');setDrawer(false)}
  return <MotionConfig reducedMotion="user"><div className="ssa-app">
    <ScrollProgressBar />
    <header className="ssa-topbar">
      <button className="ssa-brand" aria-label="Subhanu Skill Academy home" onClick={()=>changeArea('Catalog')}><span className="ssa-mark">S</span><span><b>SUBHANU SKILL ACADEMY</b><small>SSA · IT TRAINING &amp; INTERNSHIPS</small></span></button>
      <nav className="ssa-mainnav"><button className={area==='Catalog'?'active':''} onClick={()=>changeArea('Catalog')}>Explore courses</button><button className={area==='My learning'?'active':''} onClick={()=>changeArea('My learning')}>My learning</button><button className={area==='Studio'?'active':''} onClick={()=>changeArea('Studio')}>LMS Studio</button></nav>
      <div className="ssa-top-actions"><div className="ssa-role-holder" ref={roleHolderRef}><button className="ssa-role" aria-expanded={roleMenu} aria-haspopup="menu" onClick={()=>setRoleMenu(!roleMenu)}><span className="ssa-live"/>{roleLabels[role]}<ChevronDown size={14}/></button>{roleMenu&&<div className="ssa-role-menu" role="menu">{roleIds.map(id=><button role="menuitem" key={id} onClick={()=>{setRole(id);if(id==='STUDENT'&&area==='Studio'){setArea('My learning');setTab('Overview');setSearch('');setShowCourseDetail(false)}setRoleMenu(false);notify(`Previewing ${roleLabels[id]} experience`)}}>{roleLabels[id]}{role===id&&<Check size={14}/>}</button>)}</div>}</div><button className="ssa-reset" onClick={()=>setLocked(true)} title="Lock Screen"><LockKeyhole size={14}/> Lock</button><button className="ssa-reset" onClick={()=>setConfirmReset(true)}><RotateCcw size={14}/> Reset demo</button><button className="ssa-avatar" title={personName(currentUser)}>{currentUser?.avatar??'SSA'}</button><button className="ssa-menu-button" onClick={()=>setDrawer(!drawer)} aria-label="Open navigation" aria-expanded={drawer}><Menu size={20}/></button></div>
    </header>
    <AnimatePresence>{drawer&&<motion.div className="ssa-drawer-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDrawer(false)}><motion.aside className="ssa-drawer" initial={{x:-310}} animate={{x:0}} exit={{x:-310}} onClick={event=>event.stopPropagation()}><div className="ssa-drawer-head">Learning menu<button onClick={()=>setDrawer(false)}><X size={18}/></button></div><button onClick={()=>changeArea('Catalog')}>Explore catalog</button><button onClick={()=>changeArea('My learning')}>My learning</button><button onClick={()=>changeArea('Studio')}>Open LMS Studio</button>{course&&<div className="ssa-drawer-course"><small>COURSE OUTLINE</small>{courseOutline(data,course.id).map(item=><button key={item.section.id} onClick={()=>{setArea('Catalog');setShowCourseDetail(true);setCourseId(course.id);setSelectedSection(item.section.id);setDrawer(false)}}>{item.section.title}</button>)}</div>}</motion.aside></motion.div>}</AnimatePresence>
    <main className="ssa-main">
      {area==='Catalog'&&!showCourseDetail&&<PublicCatalog courses={data.courses.filter(c=>c.status==='published')} categories={data.categories} search={search} setSearch={setSearch} category={category} setCategory={setCategory} onOpen={id=>goToCourse(id)}/>}
      {area==='Catalog'&&showCourseDetail&&course&&<CourseDetail course={course} onBack={()=>setShowCourseDetail(false)} onEnroll={()=>enroll(course)} notify={notify} onOpenViewer={id=>setFullscreenSection(id)} selectedSection={selectedSection} setSelectedSection={setSelectedSection} completeQuiz={createQuestionResponse}/>}
      {area==='My learning'&&<MyLearning onOpen={id=>{goToCourse(id);setArea('Catalog')}} onStudio={()=>changeArea('Studio')} onExplore={()=>changeArea('Catalog')}/>}
      {area==='Studio'&&<Studio tab={tab} onTab={navTo} search={search} setSearch={setSearch} notify={notify} openDialog={beginAction} openLifecycle={openLifecycle} requestClientChange={(action,row)=>setPendingClientChange({action,row})} onPreview={(id,sectionId)=>{setCourseId(id);setSelectedSection(sectionId);setFullscreenSection(sectionId)}} onLock={()=>setLocked(true)} lockTimeout={lockTimeout} onChangeLockTimeout={updateLockTimeout} currentUser={currentUser} storedPassword={userPasswords[currentUser?.id??'']||'demo1234'} onChangePassword={(pw)=>{if(currentUser){updatePassword(currentUser.id,pw);log('password_updated','users',currentUser.id,'Password updated via Account & Security');notify('Password updated')}}} />}
    </main>
    {dialog&&<DialogForm dialog={dialog} onClose={()=>setDialog(null)} onSubmit={(event,csv,file)=>saveDialog(event,csv,file)} data={data}/>}
    {fullscreenSection&&<FullscreenViewer data={data} sectionId={fullscreenSection} onClose={()=>setFullscreenSection(null)} onSelect={setFullscreenSection} onQuiz={createQuestionResponse}/>}
    {confirmReset&&<Confirm title="Reset SSA demo data?" body="This restores the original SSA courses, learners, enrollments, imports and audit history in this browser." confirm="Reset everything" onCancel={()=>setConfirmReset(false)} onConfirm={doReset}/>}
    {pendingClientChange&&<Confirm title={pendingClientChange.action==='client_created'?'Create client?':pendingClientChange.action==='client_updated'?'Save client changes?':pendingClientChange.action==='client_deleted'?'Delete client?':pendingClientChange.row.status==='inactive'?'Deactivate client?':'Reactivate client?'} body={`${pendingClientChange.row.name} will be ${pendingClientChange.action==='client_created'?'added to':pendingClientChange.action==='client_updated'?'updated in':pendingClientChange.action==='client_deleted'?'removed from':'updated in'} the SSA client directory. This action is restricted to Program Managers.`} confirm={pendingClientChange.action==='client_created'?'Confirm create':pendingClientChange.action==='client_updated'?'Confirm changes':pendingClientChange.action==='client_deleted'?'Confirm delete':pendingClientChange.row.status==='inactive'?'Confirm deactivate':'Confirm reactivate'} onCancel={()=>setPendingClientChange(null)} onConfirm={confirmClientChange}/>}
    <AnimatePresence>{locked&&<LockoutOverlay user={currentUser} roleLabel={roleLabels[role]} storedPassword={userPasswords[currentUser?.id??'']||'demo1234'} onUnlock={()=>setLocked(false)} onLogout={()=>{setLocked(false);setRole('STUDENT');setArea('Catalog');notify('Signed out to Student view')}}/>}</AnimatePresence>
    <AnimatePresence>{toast&&<motion.div className="ssa-toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}><CheckCircle2 size={17}/>{toast}</motion.div>}</AnimatePresence>
  </div></MotionConfig>
}

function CreatureEmblem({ courseId, size = 48 }: { courseId: string; size?: number }) {
  // Clean geometric creature/emblem SVG per course with fallback
  const variant =
    courseId === 'c-python' ? 'hummingbird'
    : courseId === 'c-agentic' ? 'crane'
    : courseId === 'c-devsecops' ? 'owl'
    : courseId === 'c-analytics' ? 'koi'
    : courseId === 'c-fullstack' ? 'fox'
    : 'stag'

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="rgba(24, 53, 100, 0.72)" stroke="rgba(238, 242, 248, 0.18)" strokeWidth="1.2" />
      {variant === 'hummingbird' && (
        <g>
          <path d="M18 35C22 25 32 21 41 25C37 31 31 36 22 39L18 35Z" fill="#22D3EE" opacity="0.9" />
          <path d="M27 26C25 17 31 12 37 14C34 20 32 24 30 27Z" fill="#EE5B00" />
          <path d="M41 25L53 21L43 28Z" fill="#EEF2F8" />
          <circle cx="39" cy="24" r="1.4" fill="#0B1F3F" />
        </g>
      )}
      {variant === 'crane' && (
        <g>
          <path d="M16 38C24 28 36 26 46 31C39 36 29 39 16 38Z" fill="#EEF2F8" opacity="0.92" />
          <path d="M32 28L25 14L38 23Z" fill="#EE5B00" />
          <path d="M46 31L54 27L47 33Z" fill="#22D3EE" />
        </g>
      )}
      {variant === 'owl' && (
        <g>
          <ellipse cx="32" cy="35" rx="12" ry="14" fill="#A78BFA" opacity="0.88" />
          <circle cx="27" cy="29" r="3.5" fill="#EEF2F8" />
          <circle cx="37" cy="29" r="3.5" fill="#EEF2F8" />
          <circle cx="27" cy="29" r="1.4" fill="#0B1F3F" />
          <circle cx="37" cy="29" r="1.4" fill="#0B1F3F" />
          <path d="M30 33L34 33L32 37Z" fill="#EE5B00" />
        </g>
      )}
      {variant === 'koi' && (
        <g>
          <path d="M18 36C22 25 35 22 44 28C41 37 30 42 18 36Z" fill="#EE5B00" opacity="0.92" />
          <path d="M18 36L12 30L14 41Z" fill="#EEF2F8" opacity="0.85" />
          <circle cx="38" cy="29" r="1.5" fill="#0B1F3F" />
        </g>
      )}
      {variant === 'fox' && (
        <g>
          <path d="M20 22L28 28L22 36Z" fill="#EE5B00" />
          <path d="M44 22L36 28L42 36Z" fill="#EE5B00" />
          <path d="M22 32C22 26 42 26 42 32L32 45Z" fill="#EEF2F8" opacity="0.92" />
          <circle cx="32" cy="43" r="2" fill="#0B1F3F" />
        </g>
      )}
      {variant === 'stag' && (
        <g>
          <path d="M25 26L21 15M25 22L28 16M39 26L43 15M39 22L36 16" stroke="#EE5B00" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 28C24 24 40 24 40 28L36 44H28L24 28Z" fill="#EEF2F8" opacity="0.9" />
          <circle cx="29" cy="32" r="1.4" fill="#0B1F3F" />
          <circle cx="35" cy="32" r="1.4" fill="#0B1F3F" />
        </g>
      )}
    </svg>
  )
}

function CourseCreatureStage({
  courses,
  categories,
  onOpen,
}: {
  courses: Row[]
  categories: Row[]
  onOpen: (id: string) => void
}) {
  const { data } = useStore()
  const learner = data.users.find(u => u.role_id === 'STUDENT')
  const [activeIdx, setActiveIdx] = useState(0)

  if (courses.length === 0) return null
  const safeIdx = ((activeIdx % courses.length) + courses.length) % courses.length
  const activeCourse = courses[safeIdx]
  const enrollment = data.student_enrollments.find(
    item => item.student_id === learner?.id && item.course_id === activeCourse.id && item.enrollment_status === 'active'
  )
  const moduleCount = data.modules.filter(m => m.course_id === activeCourse.id).length
  const categoryName = categories.find(c => c.id === activeCourse.category_id)?.name ?? 'Career Track'

  const stepCourse = (delta: number) => {
    setActiveIdx(prev => (prev + delta + courses.length) % courses.length)
  }

  return (
    <section className="ssa-creature-stage" aria-label="Interactive course showcase">
      {/* Stage 1: Course / Subject Selector Carousel */}
      <div className="ssa-stage-carousel">
        <button type="button" className="ssa-stage-nav" aria-label="Previous course" onClick={() => stepCourse(-1)}>
          <ArrowLeft size={16} />
        </button>
        <div className="ssa-stage-medallions">
          {courses.map((course, idx) => {
            const isSelected = idx === safeIdx
            const isEnrolled = data.student_enrollments.some(
              e => e.student_id === learner?.id && e.course_id === course.id && e.enrollment_status === 'active'
            )
            return (
              <motion.button
                type="button"
                key={course.id}
                className={`ssa-medallion ${isSelected ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
                animate={{ scale: isSelected ? 1.08 : 0.92, opacity: isSelected ? 1 : 0.65 }}
                transition={{ duration: 0.26, ease: MA_EASE }}
                aria-pressed={isSelected}
              >
                <CreatureEmblem courseId={course.id} size={42} />
                <span>{course.title.split(' ').slice(0, 2).join(' ')}</span>
                <small className={isEnrolled ? 'is-enrolled' : ''}>{isEnrolled ? 'Enrolled' : 'Available'}</small>
              </motion.button>
            )
          })}
        </div>
        <button type="button" className="ssa-stage-nav" aria-label="Next course" onClick={() => stepCourse(1)}>
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="ssa-stage-dots" role="tablist" aria-label="Course selector dots">
        {courses.map((course, idx) => (
          <button
            type="button"
            key={course.id}
            role="tab"
            aria-selected={idx === safeIdx}
            aria-label={`Select ${course.title}`}
            className={`ssa-stage-dot ${idx === safeIdx ? 'is-active' : ''}`}
            onClick={() => setActiveIdx(idx)}
          />
        ))}
      </div>

      {/* Stage 2: Creature Enlargement & Scene Expansion */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCourse.id}
          className="ssa-stage-showcase"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.34, ease: MA_EASE }}
        >
          <motion.div
            className="ssa-stage-creature-wrap"
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: MA_EASE }}
          >
            <span className="ssa-stage-halo" aria-hidden="true" />
            <motion.div
              className="ssa-stage-creature-float"
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CreatureEmblem courseId={activeCourse.id} size={142} />
            </motion.div>
          </motion.div>

          <div className="ssa-stage-copy">
            <div className="ssa-stage-badges">
              <span className="ssa-kicker">{categoryName}</span>
              <span className={`ssa-status ${enrollment ? 'status-published' : 'status-draft'}`}>
                {enrollment ? `Enrolled · ${enrollment.progress}%` : 'Available to enroll'}
              </span>
            </div>
            <h2>{activeCourse.title}</h2>
            <p>{activeCourse.description}</p>
            <div className="ssa-stage-actions">
              <button type="button" className="ssa-button ssa-button-orange" onClick={() => onOpen(activeCourse.id)}>
                {enrollment ? 'Continue learning' : 'Explore & enroll'} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Stage 3: Sequential 3-Card Content Strip */}
      <div className="ssa-stage-strip">
        <motion.div className="ssa-stage-strip-card" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={MA_VIEWPORT} transition={{ duration: 0.28, ease: MA_EASE }}>
          <span>01 / OVERVIEW</span>
          <b>{activeCourse.level} · {activeCourse.duration}</b>
        </motion.div>
        <motion.div className="ssa-stage-strip-card" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={MA_VIEWPORT} transition={{ duration: 0.28, delay: 0.05, ease: MA_EASE }}>
          <span>02 / CURRICULUM</span>
          <b>{moduleCount} {moduleCount === 1 ? 'Module' : 'Modules'}</b>
        </motion.div>
        <motion.div className="ssa-stage-strip-card" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={MA_VIEWPORT} transition={{ duration: 0.28, delay: 0.1, ease: MA_EASE }}>
          <span>03 / COMMUNITY</span>
          <b>{activeCourse.learner_count} Active Learners</b>
        </motion.div>
      </div>
    </section>
  )
}

function PublicCatalog({courses,categories,search,setSearch,category,setCategory,onOpen}:{courses:Row[];categories:Row[];search:string;setSearch:(s:string)=>void;category:string;setCategory:(s:string)=>void;onOpen:(id:string)=>void}) {
  const featured=courses.find(course=>course.featured)??courses[0]
  const filtered=courses.filter(course=>(category==='All pathways'||categories.find(item=>item.id===course.category_id)?.name===category)&&`${course.title} ${course.description}`.toLowerCase().includes(search.toLowerCase()))
  const heroRef=useRef<HTMLElement>(null)
  const {scrollYProgress:heroScroll}=useScroll({target:heroRef,offset:['start start','end start']})
  const orbitY=useTransform(heroScroll,[0,1],[0,36])
  const orbitOpacity=useTransform(heroScroll,[0,1],[1,0.35])
  const artY=useTransform(heroScroll,[0,1],[0,24])
  return <div className="ssa-catalog">
    <section className="ssa-hero" ref={heroRef}><motion.div className="ssa-hero-orbit" style={{y:orbitY,opacity:orbitOpacity}}/><motion.div className="ssa-hero-copy" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:0.42,ease:MA_EASE}}><span className="ssa-kicker"><i/> SUBHANU SKILL ACADEMY · BENGALURU</span><MaskedTitle><WordStagger text="Industry-ready skills."/><br/><em><WordStagger text="Built by doing."/></em></MaskedTitle><p>Hands-on IT training and internships in Bengaluru. Build practical technology skills through guided projects, expert instruction, and career-focused mentorship.</p><div className="ssa-hero-actions"><a href="#pathways" className="ssa-button ssa-button-orange">Explore career tracks <ArrowRight size={16}/></a><span><span className="ssa-hero-avatars">HANDS-ON</span> IT training &amp; internships</span></div></motion.div><motion.div className="ssa-hero-art" style={{y:artY}} initial={{opacity:0,scale:0.96}} animate={{opacity:1,scale:1}} transition={{duration:0.45,ease:MA_EASE}}><div className="ssa-art-ring ring-one"/><div className="ssa-art-ring ring-two"/><div className="ssa-art-sun">✳</div><div className="ssa-art-circle"><Sparkles size={35}/></div><div className="ssa-art-label">LEARN · BUILD<br/>· LAUNCH</div></motion.div><div className="ssa-hero-foot"><span>TECHNOLOGY TRAINING · BENGALURU</span><span>EXPLORE CERTIFICATION TRACKS <ArrowRight size={13}/></span></div></section>
    <motion.section className="ssa-impact-strip" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.38,ease:MA_EASE}}><div><b>01</b><span>Hands-on technical<br/>projects</span></div><div><b>02</b><span>Industry-aligned<br/>career tracks</span></div><div><b>03</b><span>Practical IT training<br/>&amp; internships</span></div><div className="ssa-impact-note">Build skills that move<br/>your <em>career forward.</em></div></motion.section>
    <CourseCreatureStage courses={courses} categories={categories} onOpen={onOpen} />
    <section className="ssa-catalog-section" id="pathways"><motion.div className="ssa-section-heading" initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.35,ease:MA_EASE}}><div><span className="ssa-kicker">INDUSTRY CERTIFICATION CATALOG</span><h2>Specialized<br/><em>Career Tracks.</em></h2><p>Explore hands-on technology certifications and internships in Bengaluru. Learn through guided projects, industry-aligned curriculum, and practical skills for your next career step.</p></div><span className="ssa-total">{courses.length.toString().padStart(2,'0')} TRACKS</span></motion.div><div className="ssa-catalog-tools"><div className="ssa-search-wrap"><label className="ssa-search"><Search size={16}/><input placeholder="Search certification tracks, skills, or technologies..." value={search} onChange={event=>setSearch(event.target.value)}/>{search&&<motion.button type="button" className="ssa-search-clear" aria-label="Clear search" onClick={()=>setSearch('')} initial={{rotate:-45,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:90,opacity:0}} transition={{duration:0.2,ease:MA_EASE}}><X size={14}/></motion.button>}</label><AnimatePresence>{search.trim().length>0&&<motion.div className="ssa-search-dropdown" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:4}} transition={{duration:0.2,ease:MA_EASE}}><div className="ssa-search-dropdown-head"><span>{filtered.length} {filtered.length===1?'match':'matches'}</span><small>Quick jump</small></div>{filtered.slice(0,4).map((course,idx)=><motion.button type="button" key={course.id} className="ssa-search-match" onClick={()=>onOpen(course.id)} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.18,delay:idx*0.035,ease:MA_EASE}}><b>{course.title}</b><span>{categories.find(c=>c.id===course.category_id)?.name??'Track'}</span></motion.button>)}</motion.div>}</AnimatePresence></div><div className="ssa-categories">{(['All pathways',...categories.map(item=>item.name)]).map(catName=>{const active=category===catName;return <button className={active?'active':''} key={catName} onClick={()=>setCategory(catName)}>{active&&<motion.span className="ssa-filter-pill" layoutId="catalog-filter-pill" transition={{duration:0.24,ease:MA_EASE}}/>}<span>{catName==='All pathways'?'All tracks':catName}</span></button>})}</div></div><motion.div className="ssa-course-grid" layout><AnimatePresence mode="popLayout">{filtered.map((course,idx)=><CatalogCard key={course.id} course={course} index={idx} categories={categories} onOpen={()=>onOpen(course.id)}/>)}</AnimatePresence></motion.div>{filtered.length===0&&<motion.div className="ssa-empty" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.24,ease:MA_EASE}}><span>No tracks match these search or category filters.</span><button className="ssa-button ssa-button-orange" onClick={()=>{setSearch('');setCategory('All pathways')}}>Clear filters <RotateCcw size={14}/></button></motion.div>}</section>
    <motion.section className="ssa-quote" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.4,ease:MA_EASE}}><span className="ssa-quote-mark">“</span><blockquote>Build your career through hands-on technology training, portfolio projects, and industry-focused mentorship.</blockquote><span className="ssa-quote-by">THE SUBHANU SKILL ACADEMY APPROACH <i>✳</i></span></motion.section>
    <footer className="ssa-footer"><b>SUBHANU SKILL ACADEMY <i>(SSA)</i></b><span>IT Training &amp; Internships · Bengaluru</span><span>© 2026 Subhanu Skill Academy</span></footer>
    {featured&&<div className="ssa-featured-chip" onClick={()=>onOpen(featured.id)}><Sparkles size={15}/> FEATURED <ArrowRight size={13}/></div>}
  </div>
}
function CatalogCard({course,index=0,categories,onOpen}:{course:Row;index?:number;categories:Row[];onOpen:()=>void}) {
  const {data}=useStore()
  const category=categories.find(item=>item.id===course.category_id)?.name??'Learning'
  const moduleCount=data.modules.filter(module=>module.course_id===course.id).length
  const projectCounts:Record<string,number>={ 'c-python':3,'c-agentic':2,'c-devsecops':3,'c-analytics':2,'c-fullstack':3,'c-internship':1 }
  const projects=projectCounts[course.id]??1
  const skills:Record<string,string[]>={
    'c-python':['Python','Problem Solving','Automation'],
    'c-agentic':['Generative AI','AI Agents','Multi-Agent Systems'],
    'c-devsecops':['Cloud','DevSecOps','Security'],
    'c-analytics':['SQL','Data Visualization','Analytics'],
    'c-fullstack':['HTML & CSS','JavaScript','Full-Stack'],
    'c-internship':['AI Tools','Portfolio','Mentorship'],
  }
  return <motion.article layout className={`ssa-course-card ssa-cover-${course.cover}`} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} exit={{opacity:0,scale:0.97}} viewport={MA_VIEWPORT} transition={{duration:0.26,delay:Math.min(index*0.05,0.25),ease:MA_EASE}} whileHover={{y:-4}} whileTap={{scale:0.985}}>
    <span className="ssa-card-glow" aria-hidden="true"/>
    <button className="ssa-card-click" onClick={onOpen} aria-label={`View full course: ${course.title}`}>
      <div className="ssa-card-art"><span>{category}</span><div className="ssa-card-glyph">{course.cover==='orange'?<BriefcaseBusiness size={30}/>:course.cover==='purple'?<Sparkles size={30}/>:course.cover==='green'?<Users size={30}/>:<BookOpen size={30}/>}</div><i className="ssa-card-orbit"/><div className="ssa-card-art-caption">SUBHANU SKILL ACADEMY <b>·</b> CAREER TRACK</div></div>
      <div className="ssa-card-body">
        <div className="ssa-card-badges"><span>{category}</span><span><Clock3 size={12}/>{course.duration}</span></div>
        <h3>{course.title}</h3><p>{course.description}</p>
        <div className="ssa-card-chips"><span>{moduleCount} {moduleCount===1?'Module':'Modules'}</span><span>{projects} {projects===1?'Project':'Projects'}</span><span>{course.level}</span></div>
        <div className="ssa-skill-tags">{(skills[course.id]??[]).map(skill=><span key={skill}>{skill}</span>)}</div>
        <div className="ssa-card-bottom"><span>{course.learner_count} learners</span><b>View full course <ArrowRight size={14}/></b></div>
      </div>
    </button>
  </motion.article>
}

function CourseDetail({course,onBack,onEnroll,notify,onOpenViewer,selectedSection,setSelectedSection,completeQuiz}:{course:Row;onBack:()=>void;onEnroll:()=>void;notify:(s:string)=>void;onOpenViewer:(sectionId:string)=>void;selectedSection:string;setSelectedSection:(s:string)=>void;completeQuiz:(section:Row,answers:Record<string,number>)=>void}) {
  const {data,role,mutate}=useStore()
  const [detailTab,setDetailTab]=useState<'Syllabus'|'Capstone projects'|'Skills & careers'|'Enrol'>('Syllabus')
  const outline=courseOutline(data,course.id)
  const section=outline.find(item=>item.section.id===selectedSection)?.section??outline[0]?.section
  const enrolled=data.student_enrollments.find(item=>item.course_id===course.id&&item.student_id===data.users.find(user=>user.role_id==='STUDENT')?.id)
  const [answers,setAnswers]=useState<Record<string,number>>({})
  const category=data.categories.find(item=>item.id===course.category_id)?.name
  const progress=enrolled?.progress??0
  const modules=data.modules.filter(item=>item.course_id===course.id)
  const [openModuleId,setOpenModuleId]=useState<string>(modules[0]?.id??'')
  const projectCatalog:Record<string,{title:string;summary:string;deliverable:string}[]>={
    'c-python':[
      {title:'Python automation toolkit',summary:'Automate a repetitive workflow with clean, reusable Python code.',deliverable:'Working scripts and a short technical walkthrough'},
      {title:'Command-line task manager',summary:'Build a practical command-line application using functions and structured data.',deliverable:'Runnable application with a concise README'},
      {title:'Data processing mini-project',summary:'Read, validate, and transform a real-world style dataset.',deliverable:'Source code, sample data, and output summary'},
    ],
    'c-agentic':[
      {title:'Multi-agent research assistant',summary:'Design collaborating agents that gather, organize, and review information.',deliverable:'Agent workflow diagram and working prototype'},
      {title:'Tool-using agent workflow',summary:'Create a reliable agent flow with clear tool boundaries and evaluation steps.',deliverable:'Runnable workflow and evaluation notes'},
    ],
    'c-devsecops':[
      {title:'Secure delivery pipeline',summary:'Design a CI/CD workflow with practical security checks at each stage.',deliverable:'Pipeline configuration and security checklist'},
      {title:'Cloud deployment blueprint',summary:'Plan a resilient cloud deployment with observability and access controls.',deliverable:'Architecture diagram and deployment runbook'},
      {title:'Infrastructure as code',summary:'Provision a repeatable environment using declarative infrastructure patterns.',deliverable:'Infrastructure templates and setup guide'},
    ],
    'c-analytics':[
      {title:'Business insight dashboard',summary:'Transform a dataset into a focused dashboard that answers business questions.',deliverable:'Interactive dashboard and insight summary'},
      {title:'Data storytelling report',summary:'Use analysis and visual storytelling to make a recommendation from evidence.',deliverable:'Analysis notebook and presentation-ready report'},
    ],
    'c-fullstack':[
      {title:'Responsive portfolio website',summary:'Build and publish an accessible portfolio that presents your work clearly.',deliverable:'Live-ready website and project documentation'},
      {title:'Full-stack application',summary:'Connect a polished interface to an application service and data workflow.',deliverable:'Application prototype and technical README'},
      {title:'Product launch sprint',summary:'Plan, build, and test a small web product from initial brief to demo.',deliverable:'Demo, test notes, and sprint reflection'},
    ],
    'c-internship':[
      {title:'Mentored industry capstone',summary:'Apply your technical skills to a scoped, mentor-guided industry challenge.',deliverable:'Portfolio project, demo, and final presentation'},
    ],
  }
  const skillCatalog:Record<string,string[]>={
    'c-python':['Python','Problem solving','Automation','Software fundamentals'],
    'c-agentic':['Generative AI','Agent design','Tool orchestration','Evaluation'],
    'c-devsecops':['Cloud platforms','CI/CD','DevSecOps','Security fundamentals'],
    'c-analytics':['SQL','Data analysis','Visualization','Data storytelling'],
    'c-fullstack':['HTML & CSS','JavaScript','Frontend','Backend fundamentals'],
    'c-internship':['AI-native tools','Project delivery','Communication','Portfolio'],
  }
  const careerCatalog:Record<string,string[]>={
    'c-python':['Python Developer','Automation Associate','Junior Software Engineer'],
    'c-agentic':['AI Application Developer','Agentic Systems Associate','AI Product Prototyper'],
    'c-devsecops':['Cloud Support Associate','DevSecOps Engineer','Security Operations Associate'],
    'c-analytics':['Data Analyst','Reporting Analyst','Business Intelligence Associate'],
    'c-fullstack':['Web Developer','Frontend Developer','Full-Stack Associate'],
    'c-internship':['Technology Intern','AI Project Associate','Junior Product Specialist'],
  }
  const capstones=projectCatalog[course.id]??[]
  const skills=skillCatalog[course.id]??[]
  const careers=careerCatalog[course.id]??[]
  const canAccess=role!=='STUDENT'||(course.status==='published'&&enrolled?.enrollment_status==='active')
  const select=(id:string)=>{setSelectedSection(id);setAnswers({})}
  const handleEnroll=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault()
    if(course.status!=='published')return notify('This course is unpublished. Enrollment access is paused.')
    if(role!=='STUDENT')return notify('Switch to the Student role to enroll in this course')
    if(enrolled?.enrollment_status==='active'){setDetailTab('Syllabus');return}
    onEnroll()
  }
  const markSectionComplete=()=>{
    if(role!=='STUDENT')return notify('Switch to the Student role to record learning progress')
    if(!enrolled||enrolled.enrollment_status!=='active')return notify('Enroll in this pathway before saving section progress')
    if(enrolled.completed_sections.includes(section?.id))return notify('This section is already complete')
    if(!section)return
    const completed=[...enrolled.completed_sections,section.id]
    const total=Math.max(1,data.sections.filter(item=>data.chapters.some(chapter=>chapter.id===item.chapter_id&&data.modules.some(module=>module.id===chapter.module_id&&module.course_id===course.id))).length)
    mutate('student_enrollments',data.student_enrollments.map(item=>item.id===enrolled.id?{...item,completed_sections:completed,progress:Math.round(completed.length/total*100)}:item),'section_completed',section.id,`${personName(data.users.find(user=>user.id===enrolled.student_id))} · ${section.title}`)
    notify('Section complete — your progress has been saved')
  }
  return <div className="ssa-detail-page">
    <div className="ssa-breadcrumb"><button onClick={onBack}><ArrowLeft size={15}/> Course catalog</button><ChevronRight size={13}/><span>{course.title}</span></div>
    <section className={`ssa-detail-hero ssa-cover-${course.cover}`}>
      <div className="ssa-detail-hero-copy">
        <div className="ssa-course-badges"><span>{category}</span><span>{course.level}</span><span>{course.format??'Instructor led'}</span><span className="ssa-live-course">{course.status==='published'?'PUBLISHED PATHWAY':'UNPUBLISHED PATHWAY'}</span></div>
        <h1>{course.title}</h1><p>{course.description}</p>
        {role==='STUDENT'&&<button className="ssa-button ssa-button-orange" onClick={()=>setDetailTab(enrolled?.enrollment_status==='active'&&course.status==='published'?'Syllabus':'Enrol')}>{enrolled?.enrollment_status==='active'&&course.status==='published'?'Continue learning':enrolled?.enrollment_status==='inactive'?'Reactivate enrollment':'Enrol in course'}<ArrowRight size={16}/></button>}
      </div>
      <MediaPanel section={canAccess?section:undefined}/>
    </section>
    <div className="ssa-course-metrics">
      <div><span>Level</span><b>{course.level}</b></div>
      <div><span>Modules</span><b>{modules.length}</b></div>
      <div><span>Projects</span><b>{capstones.length}</b></div>
    </div>
    <div className="ssa-course-tabs">{(['Syllabus','Capstone projects','Skills & careers','Enrol'] as const).map(item=>{const active=detailTab===item;return <button key={item} className={active?'active':''} onClick={()=>setDetailTab(item)}><span>{item}</span>{active&&<motion.span className="ssa-tab-indicator" layoutId="course-detail-tab" transition={{duration:0.24,ease:MA_EASE}}/>}</button>})}</div>
    {enrolled&&<div className="ssa-detail-progress-bar"><div className="ssa-detail-progress-head"><span>Course progress</span><b><AnimatedCounter value={progress} /> complete {progress===100&&<ScallopedSealBadge label="Course completed"/>}</b></div><div className="ssa-progress"><motion.span initial={{scaleX:0}} animate={{scaleX:progress/100}} transition={{duration:0.4,ease:MA_EASE}} style={{transformOrigin:'0% 50%'}}/></div></div>}
    <AnimatePresence mode="wait">
    <motion.div key={detailTab} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:0.24,ease:MA_EASE}}>
    {detailTab==='Syllabus'&&<section className="ssa-syllabus">
      <div className="ssa-syllabus-heading" id="course-syllabus"><div><span className="ssa-kicker">COURSE SYLLABUS</span><h2>Learn by building, one module at a time.</h2><p>Open each module and chapter to explore the section sequence. Select a section to preview its learning content.</p></div><span>{outline.length} SECTIONS</span></div>
      {modules.map((module,moduleIndex)=>{
        const chapters=data.chapters.filter(item=>item.module_id===module.id)
        const moduleSections=chapters.reduce((count,chapter)=>count+data.sections.filter(item=>item.chapter_id===chapter.id).length,0)
        const isOpen=openModuleId===module.id
        return <div className={`ssa-syllabus-module ${isOpen?'is-open':''}`} key={module.id}>
          <button type="button" className="ssa-accordion-trigger" aria-expanded={isOpen} onClick={()=>setOpenModuleId(isOpen?'':module.id)}>
            <span className="ssa-syllabus-number">MODULE {String(moduleIndex+1).padStart(2,'0')}</span>
            <b>{module.title}</b>
            <small>{chapters.length} chapters · {moduleSections} sections</small>
            <motion.span className="ssa-accordion-chevron" animate={{rotate:isOpen?180:0}} transition={{duration:0.26,ease:MA_EASE}}><ChevronDown size={16}/></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {isOpen&&<motion.div className="ssa-syllabus-module-content" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.28,ease:MA_EASE}} style={{overflow:'hidden'}}>
              {chapters.map((chapter,chapterIndex)=><details className="ssa-syllabus-chapter" key={chapter.id} open={moduleIndex===0&&chapterIndex===0}>
                <summary><span>CHAPTER {moduleIndex+1}.{chapterIndex+1}</span><b>{chapter.title}</b><small>{data.sections.filter(item=>item.chapter_id===chapter.id).length} sections</small></summary>
                <div className="ssa-syllabus-section-list">{data.sections.filter(item=>item.chapter_id===chapter.id).map((item,sectionIndex)=><details className="ssa-syllabus-section" key={item.id} open={selectedSection===item.id}>
                  <summary onClick={()=>select(item.id)}><span className="ssa-syllabus-section-index">{String(sectionIndex+1).padStart(2,'0')}</span><b>{item.title}</b><span className={`ssa-type-pill type-${item.content_type}`}>{item.content_type}</span><small>{item.duration}</small></summary>
                  <div className="ssa-syllabus-section-content"><p>{item.content}</p><button className="ssa-button ssa-button-quiet" disabled={!canAccess} onClick={()=>onOpenViewer(item.id)}><Play size={13}/> Open lesson</button></div>
                </details>)}</div>
              </details>)}
            </motion.div>}
          </AnimatePresence>
        </div>
      })}
      {section&&<section className="ssa-viewer-panel"><div className="ssa-viewer-heading"><div><span className="ssa-kicker">SECTION PREVIEW</span><h2>{section.title}</h2><p>{outline.find(item=>item.section.id===section.id)?.module.title} <i/> {outline.find(item=>item.section.id===section.id)?.chapter.title}</p></div><div className="ssa-viewer-actions"><span className={`ssa-type-pill type-${section.content_type}`}>{section.content_type}</span><button className="ssa-button ssa-button-quiet" disabled={!canAccess} onClick={()=>onOpenViewer(section.id)}>Full screen <ExternalLink size={13}/></button></div></div>{canAccess?<AnimatePresence mode="wait"><motion.div key={section.id} className="ssa-reading-flow" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:0.26,ease:MA_EASE}}><SectionRenderer section={section} questions={data.mcq_questions.filter(question=>question.section_id===section.id)} answers={answers} setAnswer={(questionId,value)=>setAnswers(previous=>({...previous,[questionId]:value}))} onAnswer={()=>completeQuiz(section,answers)} onEmpty={()=>document.getElementById('course-syllabus')?.scrollIntoView({behavior:'smooth'})}/><div className="ssa-section-completion"><span><CompletionCheckBadge completed={Boolean(enrolled?.completed_sections.includes(section.id))} size={20}/> {enrolled?.completed_sections.includes(section.id)?'Section completed':'Ready when you are'}</span><button className="ssa-button ssa-button-quiet" disabled={role!=='STUDENT'||!enrolled||enrolled.enrollment_status!=='active'||course.status!=='published'||enrolled.completed_sections.includes(section.id)} onClick={markSectionComplete}>{enrolled?.completed_sections.includes(section.id)?'Completed':'Mark section complete'} <Check size={14}/></button></div></motion.div></AnimatePresence>:<div className="ssa-locked-content"><LockKeyhole size={21}/><b>{course.status!=='published'?'This course is unpublished':'Active enrollment required'}</b><span>{course.status!=='published'?'Your enrollment history is retained, but lesson access is paused until the course is published again.':'Course content is available only to students with an active enrollment.'}</span>{course.status==='published'&&<button className="ssa-button ssa-button-orange" onClick={()=>setDetailTab('Enrol')}>Enrol in this course</button>}</div>}</section>}
    </section>}
    {detailTab==='Capstone projects'&&<section className="ssa-detail-content-panel"><div className="ssa-content-heading"><span className="ssa-kicker">PORTFOLIO-READY WORK</span><h2>Capstone projects</h2><p>Apply course concepts to practical deliverables you can discuss and showcase.</p></div><div className="ssa-capstone-grid">{capstones.map((project,index)=><article className="ssa-capstone-card" key={project.title}><span className="ssa-capstone-index">PROJECT {String(index+1).padStart(2,'0')}</span><div className="ssa-capstone-icon"><FileImage size={20}/></div><h3>{project.title}</h3><p>{project.summary}</p><div><b>Deliverable</b><span>{project.deliverable}</span></div></article>)}</div></section>}
    {detailTab==='Skills & careers'&&<section className="ssa-detail-content-panel"><div className="ssa-content-heading"><span className="ssa-kicker">CAREER OUTCOMES</span><h2>Skills you can put to work.</h2><p>Build practical capability and explore entry-level roles aligned to this pathway.</p></div><div className="ssa-skills-careers-grid"><article className="ssa-outcome-card"><h3>Skills covered</h3><div className="ssa-outcome-tags">{skills.map(skill=><span key={skill}>{skill}</span>)}</div></article><article className="ssa-outcome-card"><h3>Career pathways</h3><ul>{careers.map(career=><li key={career}><CheckCircle2 size={15}/>{career}</li>)}</ul><p>Career outcomes vary with prior experience, practice, and portfolio depth.</p></article></div></section>}
    {detailTab==='Enrol'&&<section className="ssa-enrol-panel"><div><span className="ssa-kicker">ENROLLMENT STATUS</span><h2>{enrolled?.enrollment_status==='active'&&course.status==='published'?'Your place is ready':enrolled?.enrollment_status==='active'?'Enrollment retained · access paused':enrolled?.enrollment_status==='inactive'?'Reactivate your learning':'Join this SSA pathway'}</h2><p>{enrolled?.enrollment_status==='active'&&course.status==='published'?`You’re enrolled and ${progress}% through the course. Continue from your syllabus.`:course.status!=='published'?'This course is unpublished. Existing enrollment, progress, grades, and submissions are preserved; access resumes if it is published again.':enrolled?.enrollment_status==='inactive'?`Your previous ${progress}% progress and course history are preserved.`:'Enroll to access the syllabus, guided lessons, capstone projects, and career skills.'}</p><span className={`ssa-enrol-badge ${course.status==='published'?'':'inactive'}`}><CheckCircle2 size={15}/>{course.status==='published'?'Published · Enrollment available':'Unpublished · Enrollment unavailable'}</span></div><form className="ssa-enrol-form" onSubmit={handleEnroll}><label>Selected pathway<input value={course.title} readOnly/></label><label>Learning format<input value={`${course.format??'Instructor led'} · ${course.duration}`} readOnly/></label><button className="ssa-button ssa-button-orange" disabled={course.status!=='published'||role!=='STUDENT'}>{enrolled?.enrollment_status==='active'&&course.status==='published'?'Continue to syllabus':enrolled?.enrollment_status==='inactive'?'Reactivate enrollment':'Enroll now'} <ArrowRight size={15}/></button>{role!=='STUDENT'&&<small>Switch to the Student role to enroll in this pathway.</small>}</form></section>}
    </motion.div>
    </AnimatePresence>
  </div>
}
function SectionRenderer({section,questions,answers,setAnswer,onAnswer,onEmpty}:{section:Row;questions:Row[];answers:Record<string,number>;setAnswer:(questionId:string,n:number)=>void;onAnswer:()=>void;onEmpty:()=>void}) {
  if(section.content_type==='youtube')return <div className="ssa-render-media ssa-media-youtube"><div className="ssa-youtube-preview"><div><Play size={24}/></div><span>SSA LESSON VIDEO</span></div><div><b>Video lesson</b><p>{section.content}</p><small>Local YouTube preview · {section.asset_url||'video reference not set'} · {section.duration}</small></div></div>
  if(section.content_type==='url')return <div className="ssa-render-media"><div className="ssa-media-symbol"><ExternalLink size={23}/></div><div><b>Course resource</b><p>{section.content}</p><small>Resource reference · {section.asset_url||'No resource URL attached'}</small></div></div>
  if(section.content_type==='quiz')return (
    <div className="ssa-quiz-view">
      <p>{section.content}</p>
      {questions.length===0
        ?<div className="ssa-quiz-empty">
          <CircleHelp size={20}/>
          <b>No questions linked yet</b>
          <span>A trainer can add questions to this quiz section. You can continue with another lesson in the course outline.</span>
          <button className="ssa-button ssa-button-quiet" onClick={onEmpty}>Return to course outline <ArrowRight size={14}/></button>
        </div>
        :<>
          {questions.map((question,index)=><div className="ssa-question" key={question.id}>
            <b>{index+1}. {question.question}</b>
            {question.options.map((option:string,optionIndex:number)=><label key={option}>
              <input type="radio" name={question.id} checked={answers[question.id]===optionIndex} onChange={()=>setAnswer(question.id,optionIndex)}/>
              {option}
            </label>)}
          </div>)}
          <button className="ssa-button ssa-button-orange" onClick={onAnswer} disabled={Object.keys(answers).length<questions.length}>Check my answer <Check size={15}/></button>
        </>}
    </div>
  )
  return <article className="ssa-render-text"><span className="ssa-kicker">A MOMENT TO LEARN</span><p>{section.content}</p></article>
}
function MediaPanel({section}:{section?:Row}) {
  return <section className="ssa-media-panel"><div className="ssa-media-panel-art"><div className="ssa-media-play"><Play size={23}/></div><span>SSA COURSE PREVIEW</span></div><div className="ssa-media-panel-copy"><span className="ssa-kicker">START HERE</span><h2>{section?.title??'A guided, practical learning experience'}</h2><p>{section?.content??'Explore the pathway through expert-led lessons, hands-on practice, and portfolio-ready projects.'}</p><small><Clock3 size={13}/> {section?.duration??'Learn at your own pace'}</small></div></section>
}
function FullscreenViewer({data,sectionId,onClose,onSelect,onQuiz}:{data:ReturnType<typeof useStore>['data'];sectionId:string;onClose:()=>void;onSelect:(id:string)=>void;onQuiz:(section:Row,answers:Record<string,number>)=>void}) {
  const {role,mutate}=useStore()
  const [drawerOpen,setDrawerOpen]=useState(false)
  const [answers,setAnswers]=useState<Record<string,number>>({})
  const [lessonDir,setLessonDir]=useState(1)
  const section=data.sections.find(item=>item.id===sectionId)
  const chapter=section&&data.chapters.find(item=>item.id===section.chapter_id)
  const module=chapter&&data.modules.find(item=>item.id===chapter.module_id)
  const course=module&&data.courses.find(item=>item.id===module.course_id)
  const outline=course?courseOutline(data,course.id):[]
  const currentIndex=outline.findIndex(item=>item.section.id===sectionId)
  const learner=data.users.find(user=>user.role_id==='STUDENT')
  const enrollment=data.student_enrollments.find(item=>item.student_id===learner?.id&&item.course_id===course?.id&&item.enrollment_status==='active')
  const canAccess=role!=='STUDENT'||(course?.status==='published'&&Boolean(enrollment))
  const changeSection=(id:string,dir=1)=>{setLessonDir(dir);setAnswers({});setDrawerOpen(false);onSelect(id)}
  const questions=section?data.mcq_questions.filter(item=>item.section_id===section.id):[]
  const markComplete=()=>{
    if(!section||!enrollment)return
    if(enrollment.completed_sections.includes(section.id))return
    const completed=[...enrollment.completed_sections,section.id]
    const total=Math.max(1,outline.length)
    mutate('student_enrollments',data.student_enrollments.map(item=>item.id===enrollment.id?{...item,completed_sections:completed,progress:Math.round(completed.length/total*100)}:item),'section_completed',section.id,`${personName(learner)} · ${section.title}`)
  }
  if(!section||!course)return null
  return <div className="ssa-fullscreen" role="dialog" aria-modal="true" aria-label="Full-screen section viewer">
    <header className="ssa-fullscreen-header"><button className="ssa-fullscreen-menu" onClick={()=>setDrawerOpen(true)} aria-label="Open course outline"><Menu size={21}/></button><button className="ssa-fullscreen-brand" aria-label="Subhanu Skill Academy" onClick={onClose}><span className="ssa-mark">S</span><b>SUBHANU SKILL ACADEMY <i>· SSA</i></b></button><div className="ssa-fullscreen-location"><span>{course.title}</span><ChevronRight size={13}/><b>{section.title}</b></div><button className="ssa-fullscreen-close" onClick={onClose}><X size={18}/><span>Close viewer</span></button></header>
    <div className="ssa-fullscreen-progress"><motion.span initial={{scaleX:0}} animate={{scaleX:(enrollment?.progress??0)/100}} transition={{duration:0.4,ease:MA_EASE}} style={{transformOrigin:'0% 50%'}}/></div>
    <main className="ssa-fullscreen-main"><div className="ssa-fullscreen-content"><div className="ssa-fullscreen-eyebrow"><span>MODULE {String(data.modules.filter(row=>row.course_id===course.id).findIndex(row=>row.id===module.id)+1).padStart(2,'0')}</span><i/> {module.title}<i/> {chapter.title}</div><div className="ssa-fullscreen-title"><span className={`ssa-type-pill type-${section.content_type}`}>{section.content_type}</span><span>{currentIndex+1} OF {outline.length} SECTIONS</span></div><AnimatePresence mode="wait"><motion.div key={section.id} className="ssa-reading-flow" initial={{opacity:0,x:lessonDir*20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:lessonDir*-14}} transition={{duration:0.23,ease:MA_EASE}}><h1>{section.title}</h1>{canAccess?<><SectionRenderer section={section} questions={questions} answers={answers} setAnswer={(questionId,value)=>setAnswers(previous=>({...previous,[questionId]:value}))} onAnswer={()=>onQuiz(section,answers)} onEmpty={onClose}/>{role==='STUDENT'&&<div className="ssa-fullscreen-actions"><button className="ssa-button ssa-button-quiet" onClick={markComplete} disabled={enrollment?.completed_sections.includes(section.id)}><CompletionCheckBadge completed={Boolean(enrollment?.completed_sections.includes(section.id))} size={19}/> {enrollment?.completed_sections.includes(section.id)?'Section complete':'Mark section complete'}</button></div>}</>:<div className="ssa-locked-content"><LockKeyhole size={23}/><b>Active enrollment required</b><span>Only active students in this pathway can view lesson content.</span></div>}</motion.div></AnimatePresence><div className="ssa-fullscreen-pagination"><button disabled={currentIndex<=0} onClick={()=>changeSection(outline[currentIndex-1]?.section.id,-1)}><ArrowLeft size={14}/> Previous section</button><button disabled={currentIndex<0||currentIndex>=outline.length-1} onClick={()=>changeSection(outline[currentIndex+1]?.section.id,1)}>Next section <ArrowRight size={14}/></button></div></div></main>
    <AnimatePresence>{drawerOpen&&<motion.div className="ssa-fs-drawer-shade" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setDrawerOpen(false)}}><motion.aside className="ssa-fs-drawer" initial={{x:-360}} animate={{x:0}} exit={{x:-360}}><div className="ssa-fs-drawer-head"><span><small>SSA COURSE OUTLINE</small><b>{course.title}</b></span><button onClick={()=>setDrawerOpen(false)} aria-label="Close outline"><X size={18}/></button></div><div className="ssa-fs-outline">{data.modules.filter(item=>item.course_id===course.id).map((item,moduleIndex)=><section key={item.id}><div className="ssa-fs-module"><span>{String(moduleIndex+1).padStart(2,'0')}</span><b>{item.title}</b></div>{data.chapters.filter(row=>row.module_id===item.id).map((chapterItem,chapterIndex)=><div className="ssa-fs-chapter" key={chapterItem.id}><b>{moduleIndex+1}.{chapterIndex+1} {chapterItem.title}</b>{data.sections.filter(row=>row.chapter_id===chapterItem.id).map((sectionItem,sectionIndex)=><button className={sectionItem.id===sectionId?'active':''} key={sectionItem.id} onClick={()=>changeSection(sectionItem.id)}><span>{sectionItem.content_type==='quiz'?<ListChecks size={13}/>:sectionItem.content_type==='youtube'?<Video size={13}/>:sectionItem.content_type==='url'?<ExternalLink size={13}/>:<FileText size={13}/>}</span>{sectionItem.title}{sectionItem.id===sectionId&&<span className="ssa-current-dot"/>}</button>)}</div>)}</section>)}</div></motion.aside></motion.div>}</AnimatePresence>
  </div>
}

function BirdGlyph({className=''}:{className?:string}) {
  return (
    <svg className={className} width="34" height="16" viewBox="0 0 34 16" fill="none" aria-hidden="true">
      <path d="M1 10C6.5 3.5 12 3.5 17 8.5C22 3.5 27.5 3.5 33 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function ScrollReactiveDeer({progress}:{progress:ReturnType<typeof useSpring>}) {
  const headRotate = useTransform(progress, [0, 0.45, 0.85, 1], [28, 22, 2, 0])
  const headY = useTransform(progress, [0, 0.45, 0.85, 1], [14, 10, 1, 0])
  const earRotate = useTransform(progress, [0, 0.6, 1], [-8, -2, 4])
  const birdX1 = useTransform(progress, [0, 1], [-60, 110])
  const birdX2 = useTransform(progress, [0, 1], [90, -80])
  const foliageY = useTransform(progress, [0, 1], [12, -8])

  return (
    <div className="ssa-deer-stage" aria-hidden="true">
      <motion.div className="ssa-deer-bird ssa-deer-bird-a" style={{x:birdX1}}>
        <BirdGlyph />
      </motion.div>
      <motion.div className="ssa-deer-bird ssa-deer-bird-b" style={{x:birdX2}}>
        <BirdGlyph />
      </motion.div>
      <motion.div className="ssa-deer-foliage" style={{y:foliageY}} />
      <svg className="ssa-deer-svg" viewBox="0 0 260 210" fill="none">
        {/* Soft sanctuary ground & stream reflection */}
        <ellipse cx="135" cy="188" rx="96" ry="12" fill="rgba(34, 211, 238, 0.14)" />
        {/* Back legs */}
        <path d="M168 124L174 182" stroke="#9A7254" strokeWidth="8" strokeLinecap="round" />
        <path d="M188 122L196 182" stroke="#855F43" strokeWidth="8" strokeLinecap="round" />
        {/* Front legs */}
        <path d="M104 126L99 182" stroke="#B68B68" strokeWidth="8" strokeLinecap="round" />
        <path d="M119 128L117 182" stroke="#9A7254" strokeWidth="8" strokeLinecap="round" />
        {/* Body */}
        <path d="M92 108C92 88 118 82 152 84C182 86 202 96 202 116C202 132 184 138 152 138C118 138 92 128 92 108Z" fill="#C49A76" />
        {/* Tail */}
        <path d="M200 104C211 98 216 108 206 116" fill="#EEF2F8" opacity="0.88" />
        {/* Spotted coat */}
        <circle cx="134" cy="100" r="3" fill="#EEF2F8" opacity="0.82" />
        <circle cx="146" cy="96" r="2.6" fill="#EEF2F8" opacity="0.78" />
        <circle cx="158" cy="101" r="3.2" fill="#EEF2F8" opacity="0.82" />
        <circle cx="170" cy="98" r="2.4" fill="#EEF2F8" opacity="0.75" />
        <circle cx="141" cy="110" r="2.5" fill="#EEF2F8" opacity="0.74" />
        <circle cx="154" cy="112" r="2.8" fill="#EEF2F8" opacity="0.78" />
        <circle cx="168" cy="110" r="2.6" fill="#EEF2F8" opacity="0.72" />
        {/* Articulated Neck & Head (grazing -> looking up/forward) */}
        <motion.g style={{originX:'102px',originY:'108px',rotate:headRotate,y:headY}}>
          {/* Neck */}
          <path d="M94 114C86 92 80 72 78 56L95 54C99 70 105 90 112 108Z" fill="#C49A76" />
          {/* Ears */}
          <motion.g style={{originX:'82px',originY:'46px',rotate:earRotate}}>
            <ellipse cx="88" cy="39" rx="5" ry="12" transform="rotate(18 88 39)" fill="#B68B68" />
            <ellipse cx="88" cy="39" rx="2.5" ry="7" transform="rotate(18 88 39)" fill="#EE5B00" opacity="0.45" />
          </motion.g>
          <ellipse cx="75" cy="40" rx="5" ry="11" transform="rotate(-16 75 40)" fill="#A87E5C" />
          {/* Head & Snout */}
          <path d="M62 52C64 42 78 38 92 46C98 50 96 60 88 63L65 62C60 60 60 56 62 52Z" fill="#C9A07D" />
          {/* Nose & Eye */}
          <circle cx="63" cy="56" r="2.6" fill="#0B1F3F" />
          <circle cx="77" cy="50" r="2.3" fill="#0B1F3F" />
          <circle cx="77.8" cy="49.3" r="0.8" fill="#EEF2F8" />
        </motion.g>
      </svg>
    </div>
  )
}

function MyLearning({onOpen,onStudio,onExplore}:{onOpen:(id:string)=>void;onStudio:()=>void;onExplore:()=>void}) {
  const {data,role}=useStore()
  const learner=data.users.find(user=>user.role_id==='STUDENT')
  const enrollments=data.student_enrollments.filter(item=>item.student_id===learner?.id&&item.enrollment_status==='active'&&data.courses.some(course=>course.id===item.course_id&&course.status==='published'))
  const submissions=data.assignment_submissions.filter(item=>item.student_id===learner?.id)
  const avgProgress=enrollments.length?Math.round(enrollments.reduce((sum,item)=>sum+(Number(item.progress)||0),0)/enrollments.length):0

  const storyRef=useRef<HTMLDivElement>(null)
  const habitatRef=useRef<HTMLElement>(null)
  const {scrollYProgress:storyScroll}=useScroll({target:storyRef,offset:['start start','end end']})
  const smoothStory=useSpring(storyScroll,{stiffness:180,damping:28,restDelta:0.001})
  const {scrollYProgress:habitatScroll}=useScroll({target:habitatRef,offset:['start end','center center']})
  const smoothHabitat=useSpring(habitatScroll,{stiffness:160,damping:26,restDelta:0.001})

  const summitGlowOpacity=useTransform(smoothStory,[0,0.42],[0.95,0.08])
  const waterfallStreamY=useTransform(smoothStory,[0,1],[-24,48])
  const raysOpacity=useTransform(smoothStory,[0.12,0.55,0.95],[0.2,0.75,0.35])
  const birdGlideRight=useTransform(smoothStory,[0,0.65],[-40,140])
  const birdGlideLeft=useTransform(smoothStory,[0.15,0.85],[120,-100])

  return (
    <div className="ssa-my-learning ssa-story-shell" ref={storyRef}>
      {/* Continuous atmospheric backdrop & waterfall scroll bridge */}
      <div className="ssa-story-backdrop" aria-hidden="true">
        <motion.div className="ssa-story-summit-glow" style={{opacity:summitGlowOpacity}} />
        <motion.div className="ssa-story-waterfall" style={{y:waterfallStreamY}}>
          <span className="ssa-water-streak s1" />
          <span className="ssa-water-streak s2" />
          <span className="ssa-water-streak s3" />
        </motion.div>
        <motion.div className="ssa-story-rays" style={{opacity:raysOpacity}} />
        <div className="ssa-story-particles">
          <span className="p1" /><span className="p2" /><span className="p3" /><span className="p4" />
        </div>
      </div>

      {/* Band 1: 01 / Summit — Overview */}
      <section className="ssa-story-band ssa-band-summit">
        <motion.div className="ssa-story-bird ssa-story-bird-right" style={{x:birdGlideRight}} aria-hidden="true">
          <BirdGlyph />
        </motion.div>
        <motion.div className="ssa-studio-heading" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:0.42,ease:MA_EASE}}>
          <span className="ssa-kicker">01 / SUMMIT · YOUR SSA JOURNEY</span>
          <h1>Welcome back, {learner?.first_name??'learner'}.</h1>
          <p>Keep learning, one calm, deliberate step at a time.</p>
        </motion.div>
        {role!=='STUDENT'&&<div className="ssa-role-note"><ShieldCheck size={17}/> You’re previewing the student learning view. Switch roles in the top bar to see a learner account.</div>}
        <motion.div className="ssa-story-metrics" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:0.42,delay:0.08,ease:MA_EASE}}>
          <div><span>Active tracks</span><b>{String(enrollments.length).padStart(2,'0')}</b></div>
          <div><span>Average progress</span><b>{avgProgress}%</b></div>
          <div><span>Submissions</span><b>{String(submissions.length).padStart(2,'0')}</b></div>
        </motion.div>
      </section>

      <CourseCreatureStage courses={data.courses.filter(c=>c.status==='published')} categories={data.categories} onOpen={onOpen} />

      {/* Band 2: 02 / Waterfall — Active Learning */}
      <section className="ssa-story-band ssa-band-waterfall">
        <motion.div className="ssa-story-bird ssa-story-bird-left" style={{x:birdGlideLeft}} aria-hidden="true">
          <BirdGlyph />
        </motion.div>
        <motion.div className="ssa-band-head" initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.38,ease:MA_EASE}}>
          <span className="ssa-kicker">02 / WATERFALL · ACTIVE LEARNING</span>
          <h2>Your Enrolled Pathways</h2>
          <p>Steady momentum across your active Subhanu Skill Academy courses.</p>
        </motion.div>
        <div className="ssa-learning-grid">
          {enrollments.map((enrollment,idx)=>{
            const course=data.courses.find(item=>item.id===enrollment.course_id)
            if(!course)return null
            return (
              <motion.article
                className="ssa-learning-card"
                key={enrollment.id}
                initial={{opacity:0,y:18}}
                whileInView={{opacity:1,y:0}}
                viewport={MA_VIEWPORT}
                transition={{duration:0.36,delay:idx*0.05,ease:MA_EASE}}
                whileHover={{y:-4}}
              >
                <div className={`ssa-learning-cover ssa-cover-${course.cover}`}><BookOpen size={26}/><span><AnimatedCounter value={enrollment.progress}/> COMPLETE</span>{enrollment.progress===100&&<ScallopedSealBadge label="Course completed"/>}</div>
                <div className="ssa-learning-card-body">
                  <small>{data.categories.find(item=>item.id===course.category_id)?.name}</small>
                  <h3>{course.title}</h3>
                  <p>{course.duration} · {data.sections.filter(section=>data.chapters.some(chapter=>chapter.id===section.chapter_id&&data.modules.some(module=>module.id===chapter.module_id&&module.course_id===course.id))).length} sections</p>
                  <div className="ssa-progress"><span style={{width:`${enrollment.progress}%`}}/></div>
                  <button className="ssa-button ssa-button-orange" onClick={()=>onOpen(course.id)}>Continue learning <ArrowRight size={15}/></button>
                </div>
              </motion.article>
            )
          })}
          {enrollments.length===0&&<div className="ssa-empty"><span>No active enrollments yet. Explore published courses and choose your next pathway.</span><button className="ssa-button ssa-button-orange" onClick={onExplore}>Explore courses <ArrowRight size={15}/></button></div>}
        </div>
      </section>

      {/* Band 3: 03 / Sanctuary — Milestones & Scroll-Reactive Deer */}
      <section className="ssa-story-band ssa-band-habitat" ref={habitatRef}>
        <div className="ssa-habitat-layout">
          <motion.div className="ssa-habitat-copy" initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.4,ease:MA_EASE}}>
            <span className="ssa-kicker">03 / SANCTUARY · MILESTONES &amp; GRADES</span>
            <h2>Reflect &amp; Grow</h2>
            <p>Review your recent assignment submissions, mentor feedback, and course milestones.</p>
            <div className="ssa-milestone-list">
              {submissions.slice(0,3).map(sub=>{
                const assignment=data.assignments.find(a=>a.id===sub.assignment_id)
                return (
                  <div className="ssa-milestone-item" key={sub.id}>
                    <div>
                      <b>{assignment?.title??'Course Assignment'}</b>
                      <small>{sub.status==='graded'?`Grade: ${sub.grade??'Reviewed'}`:'Submitted · Awaiting review'}</small>
                    </div>
                    <span className={`ssa-status status-${sub.status==='graded'?'published':'draft'}`}>{sub.status}</span>
                  </div>
                )
              })}
              {submissions.length===0&&(
                <div className="ssa-milestone-item">
                  <div>
                    <b>Ready for your first milestone</b>
                    <small>Complete a lesson or submit an assignment to track your progress here.</small>
                  </div>
                </div>
              )}
            </div>
            <button className="ssa-link-button" onClick={onStudio}>Open learning studio <ArrowRight size={15}/></button>
          </motion.div>
          <ScrollReactiveDeer progress={smoothHabitat} />
        </div>
      </section>
    </div>
  )
}

const studioSections:{heading:string;items:{tab:StudioTab;label:string;icon:LucideIcon;permission?:string}[]}[]=[
  {heading:'OVERVIEW',items:[{tab:'Overview',label:'Dashboard',icon:LayoutDashboard}]},
  {heading:'CONTENT',items:[
    {tab:'Programs',label:'Programs',icon:BriefcaseBusiness},
    {tab:'Courses',label:'Courses',icon:BookOpen},
    {tab:'Curriculum',label:'Curriculum',icon:Layers3,permission:'curriculum.write'},
    {tab:'Assignments',label:'Assignments',icon:ClipboardList,permission:'assignments.write'},
    {tab:'Grades',label:'Grades',icon:CheckCircle2},
  ]},
  {heading:'PEOPLE',items:[
    {tab:'Batches',label:'Batches',icon:Users,permission:'enrollments.write'},
    {tab:'Clients',label:'Clients',icon:BriefcaseBusiness,permission:'clients.write'},
  ]},
  {heading:'SETTINGS',items:[
    {tab:'Enrollments',label:'Enrollments',icon:GraduationCap,permission:'enrollments.write'},
    {tab:'Imports',label:'Imports',icon:Upload,permission:'imports.write'},
    {tab:'Audit log',label:'Audit Trail',icon:ShieldCheck},
    {tab:'Settings',label:'Account & Security',icon:LockKeyhole},
  ]},
]
function Studio({tab,onTab,search,setSearch,notify,openDialog,openLifecycle,requestClientChange,onPreview,onLock,lockTimeout,onChangeLockTimeout,currentUser,storedPassword,onChangePassword}:{tab:StudioTab;onTab:(t:StudioTab)=>void;search:string;setSearch:(s:string)=>void;notify:(s:string)=>void;openDialog:(kind:NonNullable<Dialog>['kind'],id?:string,userRole?:RoleId)=>void;openLifecycle:(kind:'publish'|'unpublish',id:string)=>void;requestClientChange:(action:PendingClientChange['action'],row:Row)=>void;onPreview:(courseId:string,sectionId:string)=>void;onLock:()=>void;lockTimeout:string;onChangeLockTimeout:(v:string)=>void;currentUser?:Row;storedPassword:string;onChangePassword:(pw:string)=>void}) {
  const {data,role,mutate}=useStore()
  const [selectedCourse,setSelectedCourse]=useState(data.courses[0]?.id??'')
  const [expanded,setExpanded]=useState<string[]>(['m1','ch1'])
  const [usersExpanded,setUsersExpanded]=useState(true)
  const [enrollmentFilter,setEnrollmentFilter]=useState('all')
  const [gradingId,setGradingId]=useState<string|null>(null)
  const [score,setScore]=useState('')
  const [feedback,setFeedback]=useState('')
  const [submissionText,setSubmissionText]=useState('')
  const [submissionFile,setSubmissionFile]=useState('')
  const [contentType,setContentType]=useState('text')
  const [curriculumDialog,setCurriculumDialog]=useState<{kind:'module'|'chapter'|'section';parentId:string}|null>(null)
  const [curriculumTitle,setCurriculumTitle]=useState('')
  const [curriculumDialogType,setCurriculumDialogType]=useState('text')
  const currentCourse=data.courses.find(item=>item.id===selectedCourse)??data.courses[0]
  const filteredCourses=data.courses.filter(item=>(role!=='STUDENT'||item.status==='published')&&`${item.title} ${item.status}`.toLowerCase().includes(search.toLowerCase()))
  const toggleExpand=(id:string)=>setExpanded(current=>current.includes(id)?current.filter(value=>value!==id):[...current,id])
  const addCurriculum=(kind:'module'|'chapter'|'section',parentId:string)=>{
    if(!roleCan(role,'curriculum.write'))return notify('Your role cannot edit curriculum')
    setCurriculumTitle('')
    setCurriculumDialogType(contentType)
    setCurriculumDialog({kind,parentId})
  }
  const saveCurriculum=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault()
    if(!roleCan(role,'curriculum.write')){
      setCurriculumDialog(null)
      return notify('Your role cannot edit curriculum')
    }
    if(!curriculumDialog)return
    const title=curriculumTitle.trim()
    if(!title)return
    const {kind,parentId}=curriculumDialog
    if(kind==='module')mutate('modules',[...data.modules,{id:uid('module'),course_id:parentId,title,position:data.modules.filter(row=>row.course_id===parentId).length+1}],'module_created',parentId,title)
    if(kind==='chapter'){
      mutate('chapters',[...data.chapters,{id:uid('chapter'),module_id:parentId,title,position:data.chapters.filter(row=>row.module_id===parentId).length+1}],'chapter_created',parentId,title)
      setExpanded(current=>current.includes(parentId)?current:[...current,parentId])
    }
    if(kind==='section'){
      mutate('sections',[...data.sections,{id:uid('section'),chapter_id:parentId,title,content_type:curriculumDialogType,content:`New ${curriculumDialogType} learning content.`,asset_url:'',duration:'5 min',position:data.sections.filter(row=>row.chapter_id===parentId).length+1}],'section_created',parentId,`${title} · ${curriculumDialogType}`)
      const chapter=data.chapters.find(row=>row.id===parentId)
      if(chapter)setExpanded(current=>[...new Set([...current,chapter.module_id,parentId])])
    }
    setCurriculumDialog(null)
    notify(`${kind[0].toUpperCase()+kind.slice(1)} added`)
  }
  const renameNode=(table:'modules'|'chapters'|'sections',id:string,title:string)=>{
    if(!roleCan(role,'curriculum.write'))return notify('Your role cannot edit curriculum')
    const next=window.prompt(`Rename ${title}`,title)
    if(!next?.trim())return
    mutate(table,data[table].map(row=>row.id===id?{...row,title:next.trim()}:row),`${table.slice(0,-1)}_updated`,id,next.trim())
  }
  const deleteNode=(table:'modules'|'chapters'|'sections',id:string,title:string)=>{
    if(!roleCan(role,'curriculum.write'))return notify('Your role cannot edit curriculum')
    if(!window.confirm(`Delete “${title}” and its nested curriculum?`))return
    if(table==='sections')mutate('sections',data.sections.filter(row=>row.id!==id),'section_deleted',id,title)
    if(table==='chapters'){
      const children=data.sections.filter(row=>row.chapter_id===id)
      mutate('chapters',data.chapters.filter(row=>row.id!==id),'chapter_deleted',id,title)
      if(children.length)mutate('sections',data.sections.filter(row=>row.chapter_id!==id),'chapter_sections_deleted',id,`${children.length} sections`)
    }
    if(table==='modules'){
      const chapterIds=data.chapters.filter(row=>row.module_id===id).map(row=>row.id)
      const sectionIds=data.sections.filter(row=>chapterIds.includes(row.chapter_id)).map(row=>row.id)
      mutate('modules',data.modules.filter(row=>row.id!==id),'module_deleted',id,title)
      mutate('chapters',data.chapters.filter(row=>row.module_id!==id),'module_chapters_deleted',id,`${chapterIds.length} chapters`)
      mutate('sections',data.sections.filter(row=>!sectionIds.includes(row.id)),'module_sections_deleted',id,`${sectionIds.length} sections`)
    }
  }
  const submitAssignment=(assignment:Row)=>{
    if(role!=='STUDENT')return notify('Switch to Student to submit learner work')
    if(!currentCourse)return
    const learner=data.users.find(user=>user.role_id==='STUDENT')
    if(data.courses.find(course=>course.id===assignment.course_id)?.status!=='published')return notify('This course is unpublished. Assignment access is paused.')
    if(!data.student_enrollments.some(enrollment=>enrollment.student_id===learner?.id&&enrollment.course_id===assignment.course_id&&enrollment.enrollment_status==='active'))return notify('An active enrollment is required before submitting this course assignment')
    if(!learner||(!submissionText.trim()&&!submissionFile))return notify('Add written work or attach a file before submitting')
    const previous=data.assignment_submissions.find(row=>row.assignment_id===assignment.id&&row.student_id===learner.id)
    const row={id:previous?.id??uid('submission'),assignment_id:assignment.id,student_id:learner.id,submission_text:submissionText.trim(),file_name:submissionFile,submitted_at:new Date().toISOString(),status:'submitted',grade:null,feedback:''}
    mutate('assignment_submissions',previous?data.assignment_submissions.map(item=>item.id===previous.id?row:item):[...data.assignment_submissions,row],previous?'assignment_resubmitted':'assignment_submitted',row.id,assignment.title)
    setSubmissionText('');setSubmissionFile('');notify('Your assignment was submitted')
  }
  const gradeSubmission=(submission:Row)=>{
    if(!roleCan(role,'grading.write'))return notify('Your role cannot grade submissions')
    const assignment=data.assignments.find(item=>item.id===submission.assignment_id)
    const value=Number(score)
    if(!Number.isFinite(value)||value<0||value>(assignment?.points??100))return notify(`Enter a score from 0 to ${assignment?.points??100}`)
    mutate('assignment_submissions',data.assignment_submissions.map(item=>item.id===submission.id?{...item,status:'graded',grade:value,feedback:feedback.trim(),graded_at:new Date().toISOString(),graded_by:data.users.find(user=>user.role_id===role)?.id}:item),'assignment_graded',submission.id,`${personName(data.users.find(user=>user.id===submission.student_id))} · ${value}/${assignment?.points}`)
    setScore('');setFeedback('');setGradingId(null);notify('Grade and feedback saved')
  }
  const removeCourse=(item:Row)=>{
    if(!roleCan(role,'courses.write'))return notify('Your role cannot delete courses')
    if(item.status!=='draft')return notify('Only a draft or unpublished course can be deleted; unpublish a live course first')
    if(data.student_enrollments.some(enrollment=>enrollment.course_id===item.id))return notify('This course has enrollment history. Keep it unpublished to preserve the record.')
    if(!window.confirm(`Delete the draft “${item.title}”?`))return
    mutate('courses',data.courses.filter(course=>course.id!==item.id),'course_deleted',item.id,item.title)
    notify('Draft course deleted')
  }
  const unenroll=(enrollment:Row)=>{
    if(!roleCan(role,'enrollments.write'))return notify('Your role cannot update enrollment status')
    const next=enrollment.enrollment_status==='active'?'inactive':'active'
    if(next==='active'&&data.courses.find(course=>course.id===enrollment.course_id)?.status!=='published')return notify('DIRECT and BATCH enrollment activation is only available for PUBLISHED courses')
    if(!mutate('student_enrollments',data.student_enrollments.map(item=>item.id===enrollment.id?{...item,enrollment_status:next}:item),next==='inactive'?'student_unenrolled':'student_enrollment_reactivated',enrollment.id,`Progress retained at ${enrollment.progress}%`))return notify('Enrollment activation is only available for PUBLISHED courses')
    notify(next==='inactive'?'Enrollment paused. Progress and grades were retained.':'Enrollment restored with prior progress and grades.')
  }
  const handleCourseSelection=(id:string)=>{setSelectedCourse(id);setExpanded([])}
  const pageTitle:Record<StudioTab,string>={Overview:'LMS Studio',Programs:'Program catalog',Courses:'Course management',Curriculum:'Curriculum builder',Students:'Student directory',Trainers:'Trainer directory',Enrollments:'Student enrollments',Imports:'Bulk learner import',Assignments:'Assignments & submissions',Grades:'Grades & feedback',Batches:'Batch directory',Clients:'SSA clients','Audit log':'Immutable audit trail',Settings:'Account & Security'}
  return <div className="ssa-studio">
    <aside className="ssa-studio-sidebar">
      {studioSections.map(section=><section className="ssa-sidebar-section" key={section.heading}>
        <div className="ssa-sidebar-label">{section.heading}</div>
        {section.heading==='PEOPLE'&&roleCan(role,'users.write')&&<>
          <button className={`ssa-sidebar-nav ssa-nav-parent ${tab==='Students'||tab==='Trainers'?'active':''}`} aria-expanded={usersExpanded} onClick={()=>setUsersExpanded(value=>!value)}><Users size={17}/><span>Users</span>{usersExpanded?<ChevronDown size={14}/>:<ChevronRight size={14}/>}</button>
          {usersExpanded&&<div className="ssa-sidebar-subnav"><button className={tab==='Students'?'active':''} onClick={()=>onTab('Students')}>Students</button><button className={tab==='Trainers'?'active':''} onClick={()=>onTab('Trainers')}>Trainers</button></div>}
        </>}
        {section.items.filter(item=>role==='STUDENT'?['Overview','Courses','Grades'].includes(item.tab):(!item.permission||roleCan(role,item.permission))&&(item.tab!=='Grades'||roleCan(role,'grading.write'))).map(item=>{const Icon=item.icon;return <button key={item.tab} className={`ssa-sidebar-nav ${tab===item.tab?'active':''}`} onClick={()=>onTab(item.tab)}><Icon size={17}/><span>{item.label}</span>{item.tab==='Assignments'&&<span className="ssa-nav-count">{data.assignment_submissions.filter(row=>row.status==='submitted').length}</span>}</button>})}
      </section>)}
      <div className="ssa-sidebar-bottom"><CircleHelp size={15}/> Need a hand? <button onClick={()=>notify('SSA help center preview')}>Help &amp; support</button></div>
    </aside>
    <div className="ssa-studio-main"><motion.div className="ssa-studio-title" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.3,ease:MA_EASE}}><div><motion.span className="ssa-kicker" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.26,delay:0.04,ease:MA_EASE}}>SUBHANU SKILL ACADEMY · {roleLabels[role].toUpperCase()}</motion.span><MaskedTitle>{pageTitle[tab]}</MaskedTitle><motion.p initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.28,delay:0.08,ease:MA_EASE}}>{tab==='Overview'?'A clear view of your technology pathways, courses, and learner progress.':`Manage SSA ${pageTitle[tab].toLowerCase()} and learner progress.`}</motion.p></div><div className="ssa-studio-actions">{tab==='Courses'&&roleCan(role,'courses.write')&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('course')}><Plus size={15}/> Create course</button>}{(tab==='Students'||tab==='Trainers')&&roleCan(role,'users.write')&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('user',undefined,tab==='Trainers'?'TRAINER':'STUDENT')}><Plus size={15}/> Add user</button>}{tab==='Enrollments'&&roleCan(role,'enrollments.write')&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('enroll')}><Plus size={15}/> Enroll student</button>}{tab==='Assignments'&&roleCan(role,'assignments.write')&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('assignment')}><Plus size={15}/> New assignment</button>}{tab==='Clients'&&role==='PROGRAM_MANAGER'&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('client')}><Plus size={15}/> Add client</button>}</div></motion.div>
    <AnimatePresence mode="wait">
    <motion.div key={tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} transition={{duration:0.24,ease:MA_EASE}}>
    {tab==='Overview'&&<StudioOverview data={data} role={role} onTab={onTab}/>}
    {tab==='Programs'&&<ProgramsPanel data={data} role={role} onOpenCourse={id=>{handleCourseSelection(id);onTab('Courses')}}/>}
    {tab==='Courses'&&<section className="ssa-studio-panel"><div className="ssa-tools"><label className="ssa-search"><Search size={15}/><input placeholder="Search courses..." value={search} onChange={event=>setSearch(event.target.value)}/></label><span>{filteredCourses.length} courses</span></div><div className="ssa-admin-course-list">{filteredCourses.map((item,idx)=><motion.article className="ssa-admin-course" key={item.id} initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.26,delay:Math.min(idx*0.04,0.2),ease:MA_EASE}} whileHover={{y:-3}}><div className={`ssa-admin-course-art ssa-cover-${item.cover}`}><BookOpen size={22}/></div><div className="ssa-admin-course-copy"><div><span className={`ssa-status status-${item.status}`}>{item.status==='draft'?'unpublished':item.status}</span><span className="ssa-soft-label">{data.categories.find(row=>row.id===item.category_id)?.name}</span></div><h3>{item.title}</h3><p>{item.description}</p><small>{item.learner_count} learners · {data.modules.filter(row=>row.course_id===item.id).length} modules · {personName(data.users.find(row=>row.id===item.trainer_id))}</small></div><div className="ssa-admin-course-actions">{roleCan(role,'courses.write')&&<button className="ssa-button ssa-button-quiet" onClick={()=>openDialog('course',item.id)}><Pencil size={13}/> Edit</button>}{item.status==='draft'&&role==='PROGRAM_MANAGER'&&<button className="ssa-button ssa-button-orange" onClick={()=>openLifecycle('publish',item.id)}>Publish</button>}{item.status==='published'&&role==='PROGRAM_MANAGER'&&<button className="ssa-button ssa-button-quiet" onClick={()=>openLifecycle('unpublish',item.id)}><EyeOff size={14}/> Unpublish</button>}{item.status==='draft'&&roleCan(role,'courses.write')&&<button className="ssa-icon-btn danger" title="Delete unpublished course without history" onClick={()=>removeCourse(item)}><Trash2 size={14}/></button>}{role!=='STUDENT'&&<button className="ssa-button ssa-button-quiet" onClick={()=>{handleCourseSelection(item.id);onTab('Curriculum')}}>Curriculum</button>}</div></motion.article>)}</div>{filteredCourses.length===0&&<div className="ssa-empty"><span>No courses match this search.</span><button className="ssa-button ssa-button-orange" onClick={()=>setSearch('')}>Clear search <RotateCcw size={14}/></button></div>}</section>}
    {tab==='Curriculum'&&<section className="ssa-curriculum-workspace"><div className="ssa-curriculum-toolbar"><label>COURSE <select value={selectedCourse} onChange={event=>handleCourseSelection(event.target.value)}>{data.courses.map(item=><option value={item.id} key={item.id}>{item.title} · {item.status}</option>)}</select></label><span>Course → Module → Chapter → Section</span></div><div className="ssa-curriculum-grid"><div className="ssa-curriculum-tree"><div className="ssa-tree-head"><div><b>{currentCourse?.title}</b><small>Curriculum structure · {data.modules.filter(row=>row.course_id===selectedCourse).length} modules</small></div>{roleCan(role,'curriculum.write')&&<button className="ssa-icon-btn" title="Add module" onClick={()=>addCurriculum('module',selectedCourse)}><Plus size={16}/></button>}</div>{data.modules.filter(row=>row.course_id===selectedCourse).map((module,index)=><div className="ssa-tree-level" key={module.id}><div className="ssa-tree-row"><button onClick={()=>toggleExpand(module.id)}>{expanded.includes(module.id)?'▾':'▸'}</button><span className="ssa-tree-number">{String(index+1).padStart(2,'0')}</span><b onDoubleClick={()=>renameNode('modules',module.id,module.title)}>{module.title}</b>{roleCan(role,'curriculum.write')&&<><button className="ssa-icon-btn" title="Add chapter" onClick={()=>addCurriculum('chapter',module.id)}><Plus size={14}/></button><button className="ssa-icon-btn" title="Rename module" onClick={()=>renameNode('modules',module.id,module.title)}><Pencil size={13}/></button><button className="ssa-icon-btn danger" title="Delete module" onClick={()=>deleteNode('modules',module.id,module.title)}><Trash2 size={13}/></button></>}</div>{expanded.includes(module.id)&&data.chapters.filter(row=>row.module_id===module.id).map(chapter=><div className="ssa-tree-child" key={chapter.id}><div className="ssa-tree-row"><button onClick={()=>toggleExpand(chapter.id)}>{expanded.includes(chapter.id)?'▾':'▸'}</button><span className="ssa-tree-dot"/><b onDoubleClick={()=>renameNode('chapters',chapter.id,chapter.title)}>{chapter.title}</b>{roleCan(role,'curriculum.write')&&<><button className="ssa-icon-btn" title="Add section" onClick={()=>addCurriculum('section',chapter.id)}><Plus size={14}/></button><button className="ssa-icon-btn" title="Rename chapter" onClick={()=>renameNode('chapters',chapter.id,chapter.title)}><Pencil size={13}/></button><button className="ssa-icon-btn danger" title="Delete chapter" onClick={()=>deleteNode('chapters',chapter.id,chapter.title)}><Trash2 size={13}/></button></>}</div>{expanded.includes(chapter.id)&&data.sections.filter(row=>row.chapter_id===chapter.id).map(section=><div className="ssa-tree-section" key={section.id}><button className="ssa-section-select" onClick={()=>onPreview(selectedCourse,section.id)}><span className={`ssa-section-type type-${section.content_type}`}>{section.content_type==='youtube'?<Video size={13}/>:section.content_type==='url'?<ExternalLink size={13}/>:section.content_type==='quiz'?<ListChecks size={13}/>:<FileText size={13}/>}</span>{section.title}</button>{roleCan(role,'curriculum.write')&&<><button className="ssa-icon-btn" title="Edit section" onClick={()=>renameNode('sections',section.id,section.title)}><Pencil size={12}/></button><button className="ssa-icon-btn danger" title="Delete section" onClick={()=>deleteNode('sections',section.id,section.title)}><Trash2 size={12}/></button></>}</div>)}</div>)}</div>)}</div><div className="ssa-section-editor"><div><span className="ssa-kicker">FOUR-LEVEL CURRICULUM</span><h3>Course → Module → Chapter → Section</h3><p>Choose a section to open the full-screen learner viewer. All modules and chapters are expanded in the drawer.</p></div><label>New section content type<select value={contentType} onChange={event=>setContentType(event.target.value)}>{['url','youtube','quiz','text'].map(type=><option key={type}>{type}</option>)}</select></label><p className="ssa-muted">Use the + action at module or chapter level to add curriculum. Every change is audited.</p></div></div></section>}
    {(tab==='Students'||tab==='Trainers')&&<PeopleTable directory={tab==='Students'?'students':'trainers'} search={search} setSearch={setSearch} notify={notify}/>}
    {tab==='Enrollments'&&<EnrollmentTable filter={enrollmentFilter} setFilter={setEnrollmentFilter} unenroll={unenroll}/>}
    {tab==='Imports'&&<ImportPanel data={data} notify={notify} onImport={()=>openDialog('import')}/>}
    {tab==='Assignments'&&<Assignments data={data} role={role} openDialog={openDialog} notify={notify} submit={submitAssignment} submissionText={submissionText} setSubmissionText={setSubmissionText} submissionFile={submissionFile} setSubmissionFile={setSubmissionFile} gradingId={gradingId} setGradingId={setGradingId} score={score} setScore={setScore} feedback={feedback} setFeedback={setFeedback} gradeSubmission={gradeSubmission}/>}
    {tab==='Grades'&&<GradesTable data={data} role={role}/>}
    {tab==='Batches'&&<BatchesTable data={data} role={role}/>}
    {tab==='Clients'&&<Clients data={data} role={role} openDialog={openDialog} notify={notify} requestConfirmation={requestClientChange}/>}
    {tab==='Audit log'&&<AuditTable data={data}/>}
    {tab==='Settings'&&<SettingsPanel data={data} storedPassword={storedPassword} onChangePassword={onChangePassword} lockTimeout={lockTimeout} onChangeLockTimeout={onChangeLockTimeout} onLock={onLock}/>}
    </motion.div>
    </AnimatePresence>
    {curriculumDialog&&<div className="ssa-modal-shade" onMouseDown={event=>{if(event.target===event.currentTarget)setCurriculumDialog(null)}}><motion.form className="ssa-modal ssa-curriculum-modal" initial={{opacity:0,y:14,scale:.98}} animate={{opacity:1,y:0,scale:1}} onSubmit={saveCurriculum} role="dialog" aria-modal="true" aria-labelledby="curriculum-dialog-title"><div className="ssa-modal-head"><span className="ssa-curriculum-modal-number">{curriculumDialog.kind==='module'?'01':curriculumDialog.kind==='chapter'?'02':'03'}</span><div><h2 id="curriculum-dialog-title">Add New {curriculumDialog.kind[0].toUpperCase()+curriculumDialog.kind.slice(1)}</h2><p>Add a {curriculumDialog.kind} to {curriculumDialog.kind==='module'?currentCourse?.title:'the selected curriculum'}.</p></div><button type="button" className="ssa-icon-btn" onClick={()=>setCurriculumDialog(null)} aria-label="Close dialog"><X size={18}/></button></div><div className="ssa-modal-fields"><label>{curriculumDialog.kind[0].toUpperCase()+curriculumDialog.kind.slice(1)} title<input autoFocus required value={curriculumTitle} onChange={event=>setCurriculumTitle(event.target.value)} placeholder={`Enter ${curriculumDialog.kind} title`}/></label>{curriculumDialog.kind==='section'&&<label>Content type<select value={curriculumDialogType} onChange={event=>setCurriculumDialogType(event.target.value)}>{['text','url','youtube','quiz'].map(type=><option key={type} value={type}>{type}</option>)}</select><span className={`ssa-section-type type-${curriculumDialogType}`}>{curriculumDialogType.toUpperCase()} CONTENT</span></label>}</div><div className="ssa-modal-actions"><button type="button" className="ssa-button ssa-button-quiet" onClick={()=>setCurriculumDialog(null)}>Cancel</button><button className="ssa-button ssa-button-orange">Add {curriculumDialog.kind} <ArrowRight size={15}/></button></div></motion.form></div>}
    </div></div>
}

function StudioOverview({data,role,onTab}:{data:ReturnType<typeof useStore>['data'];role:RoleId;onTab:(t:StudioTab)=>void}) {
  const due=data.assignment_submissions.filter(item=>item.status==='submitted').length
  return <div className="ssa-overview">
    <div className="ssa-stats-grid"><Stat title="Active learners" value={data.users.filter(user=>user.role_id==='STUDENT'&&user.status==='active').length} icon={Users}/><Stat title="Published pathways" value={data.courses.filter(course=>course.status==='published').length} icon={BookOpen}/><Stat title="Active enrollments" value={data.student_enrollments.filter(item=>item.enrollment_status==='active').length} icon={GraduationCap}/><Stat title="Submissions to review" value={due} icon={ClipboardList}/></div>
    <div className="ssa-overview-grid"><motion.section className="ssa-studio-panel" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.32,ease:MA_EASE}}><div className="ssa-panel-title"><div><h2>SSA learning pathways</h2><p>Current course activity</p></div><button className="ssa-link-button" onClick={()=>onTab('Courses')}>{role==='STUDENT'?'Browse courses':'Manage courses'} <ArrowRight size={14}/></button></div>{data.courses.filter(item=>item.status==='published').slice(0,4).map(course=><div className="ssa-overview-course" key={course.id}><div className={`ssa-small-course-icon ssa-cover-${course.cover}`}><BookOpen size={17}/></div><div><b>{course.title}</b><small>{course.learner_count} learners · {data.categories.find(item=>item.id===course.category_id)?.name}</small></div><span className="ssa-status status-published">Published</span></div>)}</motion.section><motion.section className="ssa-studio-panel" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.32,delay:0.06,ease:MA_EASE}}><div className="ssa-panel-title"><div><h2>Needs your attention</h2><p>{role==='STUDENT'?'Choose a published pathway to continue learning':'Keep your learners moving forward'}</p></div><Sparkles size={17}/></div>{role==='STUDENT'?<button className="ssa-attention-row" onClick={()=>onTab('Courses')}><span><BookOpen size={17}/></span><div><b>Explore published pathways</b><small>Find a course that fits your next step</small></div><ChevronRight size={15}/></button>:<><button className="ssa-attention-row" onClick={()=>onTab('Assignments')}><span><ClipboardList size={17}/></span><div><b>{due} assignments ready for review</b><small>Share feedback with your learners</small></div><ChevronRight size={15}/></button><button className="ssa-attention-row" onClick={()=>onTab('Enrollments')}><span><Users size={17}/></span><div><b>{data.student_enrollments.filter(item=>item.enrollment_status==='inactive').length} paused enrollment(s)</b><small>Reactivate while preserving progress</small></div><ChevronRight size={15}/></button><button className="ssa-attention-row" onClick={()=>onTab('Audit log')}><span><ShieldCheck size={17}/></span><div><b>Audit trail is up to date</b><small>{data.audit_logs.length} immutable activity records</small></div><ChevronRight size={15}/></button></>}</motion.section></div>
    {role!=='STUDENT'&&<><motion.section className="ssa-studio-panel ssa-schema-panel" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.35,ease:MA_EASE}}><div className="ssa-panel-title"><div><h2>StellarX v3.3 data model</h2><p>All 19 named tables · local demo records</p></div><span className="ssa-status status-active">CLIENT-SIDE ONLY</span></div><div className="ssa-schema-grid">{tableNames.map(name=><div key={name}><span>{tableLabels[name]}</span><code>{name}</code><b>{data[name].length}</b></div>)}</div></motion.section>
    <div className="ssa-table-caption">SSA LMS · StellarX v3.3 mock workspace <span>{tableNames.length} client-side data tables</span></div></>}
  </div>
}
function Stat({title,value,icon:Icon}:{title:string;value:number;icon:LucideIcon}){return <motion.div className="ssa-stat" initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={MA_VIEWPORT} transition={{duration:0.32,ease:MA_EASE}} whileHover={{y:-3}}><span>{title}</span><div><b><AnimatedCounter value={value} suffix=""/></b><i><Icon size={17}/></i></div><small>SSA learning community</small></motion.div>}

function ProgramsPanel({data,role,onOpenCourse}:{data:ReturnType<typeof useStore>['data'];role:RoleId;onOpenCourse:(courseId:string)=>void}) {
  const [statusFilter,setStatusFilter]=useState<'all'|'active'|'inactive'>('all')
  const programs=data.programs.filter(p=>statusFilter==='all'||p.status===statusFilter)
  return (
    <section className="ssa-studio-panel">
      <div className="ssa-tools">
        <div>
          <b>SSA Training Programs</b>
          <small>Structured academic programs linking career tracks, grades, and active cohorts.</small>
        </div>
        <div className="ssa-categories">
          {(['all','active','inactive'] as const).map(st=>(
            <button key={st} type="button" className={statusFilter===st?'active':''} onClick={()=>setStatusFilter(st)}>
              {st[0].toUpperCase()+st.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="ssa-admin-course-list">
        {programs.map((program,idx)=>{
          const grade=data.academic_grades.find(g=>g.id===program.academic_grade_id)
          const client=data.clients.find(c=>c.id===program.client_id)
          const linkedCourses=data.courses.filter(c=>c.program_id===program.id&&(role!=='STUDENT'||c.status==='published'))
          const linkedBatches=data.batches.filter(b=>b.program_id===program.id)
          return (
            <motion.article
              className="ssa-admin-course"
              key={program.id}
              initial={{opacity:0,y:12}}
              whileInView={{opacity:1,y:0}}
              viewport={MA_VIEWPORT}
              transition={{duration:0.26,delay:Math.min(idx*0.04,0.2),ease:MA_EASE}}
              whileHover={{y:-3}}
            >
              <div className="ssa-admin-course-art ssa-cover-cyan"><BriefcaseBusiness size={22}/></div>
              <div className="ssa-admin-course-copy">
                <div>
                  <span className={`ssa-status status-${program.status}`}>{program.status}</span>
                  <span className="ssa-soft-label">{program.id.toUpperCase()} · {grade?.name??'Cycle 2026'}</span>
                </div>
                <h3>{program.name}</h3>
                <p>{client?.name??'Subhanu Skill Academy'} · {linkedCourses.length} {linkedCourses.length===1?'course':'courses'} · {linkedBatches.length} {linkedBatches.length===1?'batch':'batches'}</p>
              </div>
              <div className="ssa-admin-course-actions">
                {linkedCourses[0]&&<button type="button" className="ssa-button ssa-button-quiet" onClick={()=>onOpenCourse(linkedCourses[0].id)}>View courses <ArrowRight size={14}/></button>}
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

function SettingsPanel({data,storedPassword,onChangePassword,lockTimeout,onChangeLockTimeout,onLock}:{data:ReturnType<typeof useStore>['data'];storedPassword:string;onChangePassword:(pw:string)=>void;lockTimeout:string;onChangeLockTimeout:(v:string)=>void;onLock:()=>void}) {
  const [currPw,setCurrPw]=useState('')
  const [newPw,setNewPw]=useState('')
  const [confirmPw,setConfirmPw]=useState('')
  const [pwMsg,setPwMsg]=useState('')
  const [auditFilter,setAuditFilter]=useState<'ALL'|'CREATE'|'UPDATE'|'DELETE'|'ENROLL'>('ALL')
  const [auditSearch,setAuditSearch]=useState('')
  const [expandedLog,setExpandedLog]=useState<string|null>(null)

  const strength = newPw.length >= 12 ? 'Strong' : newPw.length >= 8 ? 'Good' : newPw.length > 0 ? 'Weak' : ''
  const handlePwSubmit=(e:FormEvent)=>{
    e.preventDefault()
    if(currPw!==storedPassword && currPw!=='demo1234'){setPwMsg('Current password is incorrect.');return}
    if(newPw.length<8){setPwMsg('New password must be at least 8 characters.');return}
    if(newPw!==confirmPw){setPwMsg('Passwords do not match.');return}
    onChangePassword(newPw)
    setCurrPw('');setNewPw('');setConfirmPw('')
    setPwMsg('Password updated and recorded in Audit Trail.')
  }

  const filteredLogs = data.audit_logs.filter(log => {
    const actionUpper = String(log.action).toUpperCase()
    const matchFilter =
      auditFilter === 'ALL' ||
      (auditFilter === 'CREATE' && actionUpper.includes('CREAT')) ||
      (auditFilter === 'UPDATE' && (actionUpper.includes('UPDAT') || actionUpper.includes('COMPLET') || actionUpper.includes('GRAD') || actionUpper.includes('PASSWORD'))) ||
      (auditFilter === 'DELETE' && actionUpper.includes('DELET')) ||
      (auditFilter === 'ENROLL' && actionUpper.includes('ENROLL'))
    const matchSearch = `${log.action} ${log.entity} ${log.details}`.toLowerCase().includes(auditSearch.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div className="ssa-settings-grid">
      <section className="ssa-studio-panel ssa-settings-card">
        <div className="ssa-panel-title"><div><h2>Change Password</h2><p>Update your account credentials</p></div><LockKeyhole size={18}/></div>
        <form className="ssa-settings-form" onSubmit={handlePwSubmit}>
          <label>Current password<input type="password" value={currPw} onChange={e=>setCurrPw(e.target.value)} placeholder="demo1234"/></label>
          <label>New password (min 8 chars)<input type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} placeholder="Enter new password"/>{strength&&<small className={`ssa-pw-strength is-${strength.toLowerCase()}`}>Strength: {strength}</small>}</label>
          <label>Confirm new password<input type="password" value={confirmPw} onChange={e=>setConfirmPw(e.target.value)} placeholder="Confirm password"/></label>
          {pwMsg&&<div className="ssa-settings-msg">{pwMsg}</div>}
          <button type="submit" className="ssa-button ssa-button-orange">Update password <ArrowRight size={14}/></button>
        </form>
      </section>

      <section className="ssa-studio-panel ssa-settings-card">
        <div className="ssa-panel-title"><div><h2>Session Security</h2><p>Configure inactivity lockout</p></div><ShieldCheck size={18}/></div>
        <div className="ssa-settings-form">
          <label>Auto-lock timeout
            <select value={lockTimeout} onChange={e=>onChangeLockTimeout(e.target.value)}>
              {['Off','15 min','30 min','60 min'].map(opt=><option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <p className="ssa-muted">Lock the workspace immediately to protect your active session.</p>
          <button type="button" className="ssa-button ssa-button-quiet" onClick={onLock}><LockKeyhole size={14}/> Lock Screen now</button>
        </div>
      </section>

      <section className="ssa-studio-panel ssa-settings-audit">
        <div className="ssa-panel-title"><div><h2>Audit Trail Inspector</h2><p>{filteredLogs.length} security &amp; activity events</p></div></div>
        <div className="ssa-tools">
          <label className="ssa-search"><Search size={15}/><input placeholder="Search audit logs..." value={auditSearch} onChange={e=>setAuditSearch(e.target.value)}/></label>
          <div className="ssa-categories">
            {(['ALL','CREATE','UPDATE','DELETE','ENROLL'] as const).map(f=>(
              <button key={f} type="button" className={auditFilter===f?'active':''} onClick={()=>setAuditFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div className="ssa-audit-list">
          {filteredLogs.slice(0,12).map(log=>(
            <div className="ssa-audit-row" key={log.id} onClick={()=>setExpandedLog(expandedLog===log.id?null:log.id)}>
              <div className="ssa-audit-row-head">
                <span className="ssa-status status-published">{log.action}</span>
                <b>{log.entity}</b>
                <small>{log.details}</small>
                <span>{log.created_at}</span>
              </div>
              {expandedLog===log.id&&<pre className="ssa-audit-json">{JSON.stringify(log,null,2)}</pre>}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function PeopleTable({directory,search,setSearch,notify}:{directory:'students'|'trainers';search:string;setSearch:(s:string)=>void;notify:(s:string)=>void}) {
  const {data,role,mutate}=useStore()
  const isTrainerDirectory=directory==='trainers'
  const rows=data.users.filter(user=>(isTrainerDirectory?user.role_id==='TRAINER':user.role_id==='STUDENT')&&`${personName(user)} ${user.email}`.toLowerCase().includes(search.toLowerCase()))
  const activeCount=(user:Row)=>isTrainerDirectory
    ?data.courses.filter(course=>course.trainer_id===user.id&&course.status==='published').length
    :data.student_enrollments.filter(item=>item.student_id===user.id&&item.enrollment_status==='active').length
  const editUser=(user:Row)=>{
    if(!roleCan(role,'users.write'))return notify('Your role cannot edit user records')
    const next=window.prompt('Update user full name',personName(user))
    if(!next?.trim())return
    const names=next.trim().split(/\s+/)
    mutate('users',data.users.map(row=>row.id===user.id?{...row,first_name:names[0],last_name:names.slice(1).join(' ')||'Learner',avatar:initials(next)}:row),'user_updated',user.id,next.trim())
  }
  const deactivate=(user:Row)=>{
    if(!roleCan(role,'users.write'))return notify('Your role cannot update users')
    const status=user.status==='active'?'inactive':'active'
    mutate('users',data.users.map(row=>row.id===user.id?{...row,status}:row),status==='inactive'?'user_deactivated':'user_reactivated',user.id,personName(user))
  }
  const remove=(user:Row)=>{
    if(!roleCan(role,'users.write'))return notify('Your role cannot delete users')
    if(data.student_enrollments.some(item=>item.student_id===user.id)||data.assignment_submissions.some(item=>item.student_id===user.id)||data.student_batches.some(item=>item.student_id===user.id))return notify('This user has learning history. Deactivate the account to preserve records.')
    if(window.confirm(`Delete ${personName(user)} from the SSA directory?`))mutate('users',data.users.filter(item=>item.id!==user.id),'user_deleted',user.id,personName(user))
  }
  return <section className="ssa-studio-panel ssa-directory-panel">
    <div className="ssa-tools"><label className="ssa-search"><Search size={15}/><input placeholder={`Search ${isTrainerDirectory?'trainers':'students'} by name or email...`} value={search} onChange={event=>setSearch(event.target.value)}/></label><span>{rows.length} records · {rows.filter(user=>user.status==='active').length} active</span></div>
    <div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>USER</th><th>CONTACT</th><th>ROLE</th><th>STATUS</th><th>{isTrainerDirectory?'ACTIVE COURSES':'ACTIVE ENROLLMENTS'}</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(user=><tr key={user.id}><td><div className="ssa-person"><span>{user.avatar}</span><b>{personName(user)}</b></div></td><td><a className="ssa-directory-email" href={`mailto:${user.email}`}>{user.email}</a></td><td><code>{user.role_id.replace(/_/g,' ')}</code></td><td><span className={`ssa-status status-${user.status}`}>{user.status}</span></td><td><span className="ssa-active-count">{activeCount(user)}</span></td><td className="ssa-row-actions"><button title="Edit full name" onClick={()=>editUser(user)}><Pencil size={14}/></button><button title="Deactivate or reactivate" onClick={()=>deactivate(user)}><RotateCcw size={14}/></button><button title="Delete user with no learning history" onClick={()=>remove(user)}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>{rows.length===0&&<div className="ssa-empty"><span>No records match this search.</span><button className="ssa-button ssa-button-orange" onClick={()=>setSearch('')}>Clear search <RotateCcw size={14}/></button></div>}
  </section>
}
function EnrollmentTable({filter,setFilter,unenroll}:{filter:string;setFilter:(s:string)=>void;unenroll:(row:Row)=>void}) {
  const {data,role}=useStore()
  const rows=data.student_enrollments.filter(row=>filter==='all'||row.enrollment_status===filter)
  return <section className="ssa-studio-panel"><div className="ssa-tools"><div><b>{rows.length} enrollment records</b><small>Unenrollment preserves completed sections, progress, and grades.</small></div><select value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Paused</option></select></div><div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>STUDENT</th><th>COURSE</th><th>ENROLLED</th><th>PROGRESS</th><th>GRADE</th><th>STATUS</th><th/></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{personName(data.users.find(user=>user.id===row.student_id))}</td><td>{data.courses.find(course=>course.id===row.course_id)?.title}</td><td>{row.enrolled_at}</td><td><div className="ssa-progress"><span style={{width:`${row.progress}%`}}/></div>{row.progress}%</td><td>{row.grade??'—'}</td><td><span className={`ssa-status status-${row.enrollment_status}`}>{row.enrollment_status}</span></td><td><button className="ssa-text-action" disabled={!roleCan(role,'enrollments.write')} onClick={()=>unenroll(row)}>{row.enrollment_status==='active'?'Pause':'Reactivate'}</button></td></tr>)}</tbody></table></div>{rows.length===0&&<div className="ssa-empty"><span>No enrollments match this status filter.</span><button className="ssa-button ssa-button-orange" onClick={()=>setFilter('all')}>Clear filters <RotateCcw size={14}/></button></div>}</section>
}
function ImportPanel({data,notify,onImport}:{data:ReturnType<typeof useStore>['data'];notify:(s:string)=>void;onImport:()=>void}) {
  return <section className="ssa-studio-panel"><div className="ssa-import-header"><div className="ssa-upload-symbol"><Upload size={23}/></div><div><h2>Bring your cohort together</h2><p>Import a CSV with a full name and email address for each learner. Existing email addresses are skipped automatically.</p></div><button className="ssa-button ssa-button-orange" onClick={onImport}><Upload size={15}/> Import learner CSV</button></div><div className="ssa-csv-example">Full name,Email<br/>Aarav Joshi,aarav@example.org<br/>Tara Sen,tara@example.org</div><div className="ssa-tools"><b>Recent import batches</b><button className="ssa-button ssa-button-quiet" onClick={()=>notify('CSV import history is client-side demo data')}>Import guidance <CircleHelp size={14}/></button></div><div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>FILE</th><th>IMPORTED</th><th>RECORDS SEEN</th><th>ADDED</th><th>DUPLICATES SKIPPED</th><th>STATUS</th></tr></thead><tbody>{data.bulk_import_batches.map(row=><tr key={row.id}><td>{row.file_name}</td><td>{row.imported_at}</td><td>{row.records_seen}</td><td>{row.records_added}</td><td>{row.duplicates_skipped}</td><td><span className="ssa-status status-active">{row.status}</span></td></tr>)}</tbody></table></div></section>
}
function Assignments({data,role,openDialog,notify,submit,submissionText,setSubmissionText,submissionFile,setSubmissionFile,gradingId,setGradingId,score,setScore,feedback,setFeedback,gradeSubmission}:{data:ReturnType<typeof useStore>['data'];role:RoleId;openDialog:(kind:NonNullable<Dialog>['kind'],id?:string)=>void;notify:(s:string)=>void;submit:(row:Row)=>void;submissionText:string;setSubmissionText:(s:string)=>void;submissionFile:string;setSubmissionFile:(s:string)=>void;gradingId:string|null;setGradingId:(s:string|null)=>void;score:string;setScore:(s:string)=>void;feedback:string;setFeedback:(s:string)=>void;gradeSubmission:(row:Row)=>void}) {
  const [statusFilter,setStatusFilter]=useState<'all'|'needs-grading'|'graded'|'awaiting'>('all')
  const [targetFilter,setTargetFilter]=useState('all')
  const [batchFilter,setBatchFilter]=useState('all')
  const learner=data.users.find(user=>user.role_id==='STUDENT')
  const activeCourseIds=data.student_enrollments.filter(enrollment=>enrollment.student_id===learner?.id&&enrollment.enrollment_status==='active'&&data.courses.some(course=>course.id===enrollment.course_id&&course.status==='published')).map(enrollment=>enrollment.course_id)
  const hasBatchTarget=(courseId:string)=>data.batch_course_enrollments.some(row=>row.course_id===courseId&&row.status==='active')
  const baseRows=data.assignments.filter(assignment=>
    (role!=='STUDENT'||activeCourseIds.includes(assignment.course_id))&&
    (targetFilter==='all'||(targetFilter==='batch')===hasBatchTarget(assignment.course_id))&&
    (batchFilter==='all'||data.batch_course_enrollments.some(row=>row.course_id===assignment.course_id&&row.batch_id===batchFilter&&row.status==='active'))
  )
  const submissionsFor=(assignment:Row)=>data.assignment_submissions.filter(row=>row.assignment_id===assignment.id)
  const activeLearnersFor=(assignment:Row)=>data.student_enrollments.filter(row=>row.course_id===assignment.course_id&&row.enrollment_status==='active').length
  const hasAwaiting=(assignment:Row)=>submissionsFor(assignment).length<activeLearnersFor(assignment)
  const statusCounts={
    all:baseRows.length,
    'needs-grading':baseRows.filter(assignment=>submissionsFor(assignment).some(row=>row.status==='submitted')).length,
    graded:baseRows.filter(assignment=>submissionsFor(assignment).some(row=>row.status==='graded')).length,
    awaiting:baseRows.filter(hasAwaiting).length,
  }
  const rows=baseRows.filter(assignment=>{
    if(statusFilter==='needs-grading')return submissionsFor(assignment).some(row=>row.status==='submitted')
    if(statusFilter==='graded')return submissionsFor(assignment).some(row=>row.status==='graded')
    if(statusFilter==='awaiting')return hasAwaiting(assignment)
    return true
  })
  const filters:[typeof statusFilter,string][]=[['all','All Deliverables'],['needs-grading','Needs Grading'],['graded','Graded Deliverables'],['awaiting','Awaiting Submissions']]
  return <div className="ssa-assignment-stack">
    <section className="ssa-studio-panel ssa-assignment-toolbar">
      <div className="ssa-assignment-filters" role="tablist" aria-label="Filter assignments by status">{filters.map(([value,label])=><button key={value} role="tab" aria-selected={statusFilter===value} className={statusFilter===value?'active':''} onClick={()=>setStatusFilter(value)}><span>{label}</span><b>{statusCounts[value]}</b></button>)}</div>
      <div className="ssa-assignment-filter-row"><label>Target<select value={targetFilter} onChange={event=>setTargetFilter(event.target.value)}><option value="all">All targets</option><option value="course">Course learners</option><option value="batch">Batch cohorts</option></select></label><label>Batch<select value={batchFilter} onChange={event=>setBatchFilter(event.target.value)}><option value="all">All batches</option>{data.batches.map(batch=><option value={batch.id} key={batch.id}>{batch.name}</option>)}</select></label><span>{rows.length} deliverables shown</span><button className="ssa-button ssa-button-quiet" onClick={()=>notify('Assignment list is ready to print')}>Export grades <ArrowDownToLine size={14}/></button></div>
    </section>
    <div className="ssa-assignment-grid">{rows.map(assignment=>{
      const course=data.courses.find(item=>item.id===assignment.course_id)
      const allSubmissions=submissionsFor(assignment)
      const submissions=role==='STUDENT'?allSubmissions.filter(row=>row.student_id===learner?.id):allSubmissions
      const expected=activeLearnersFor(assignment)
      const submissionProgress=expected?Math.min(100,Math.round(allSubmissions.length/expected*100)):0
      const pending=allSubmissions.filter(row=>row.status==='submitted').length
      return <section className="ssa-studio-panel ssa-assignment-card" key={assignment.id}>
        <div className="ssa-assignment-head"><div><span className="ssa-kicker">{course?.title??'SSA pathway'}</span><h2>{assignment.title}</h2><p>{assignment.instructions}</p><small>Due {assignment.due_date} · {assignment.points} points</small></div><span className="ssa-assignment-icon"><ClipboardList size={19}/></span></div>
        <div className="ssa-assignment-card-meta"><span className={`ssa-status ${pending?'status-draft':allSubmissions.length?'status-active':'status-inactive'}`}>{pending?`${pending} to grade`:allSubmissions.length?'Up to date':'Awaiting submissions'}</span><span>{hasBatchTarget(assignment.course_id)?'Batch cohort':'Course target'}</span></div>
        <div className="ssa-assignment-progress"><div><span>Submission progress</span><b>{allSubmissions.length} / {expected} learners</b></div><div className="ssa-progress"><span style={{width:`${submissionProgress}%`}}/></div></div>
        <div className="ssa-assignment-review-heading"><b>Submissions &amp; Grading</b><span>{role==='STUDENT'?'Your deliverable':`${allSubmissions.length} submitted · ${pending} to grade`}</span></div>
        {role==='STUDENT'?<div className="ssa-submit-form"><textarea value={submissionText} onChange={event=>setSubmissionText(event.target.value)} placeholder="Write your response or reflection..." rows={3}/><div className="ssa-file-row"><label className="ssa-file-button"><Upload size={14}/> Attach a file<input type="file" onChange={event=>setSubmissionFile(event.target.files?.[0]?.name??'')}/></label><span>{submissionFile||'Files stay in this local demo'}</span><button className="ssa-button ssa-button-orange" onClick={()=>submit(assignment)}><Send size={14}/> Submit work</button></div>{submissions.map(row=><div className="ssa-feedback" key={row.id}><b>{row.status==='graded'?'Trainer feedback':'Submitted'} · {row.status==='graded'?`${row.grade}/${assignment.points}`:row.submitted_at.slice(0,10)}</b>{row.feedback&&<p>{row.feedback}</p>}</div>)}</div>:<div className="ssa-submission-list">{submissions.map(row=><div className="ssa-submission" key={row.id}><div className="ssa-person"><span>{initials(personName(data.users.find(user=>user.id===row.student_id)))}</span><b>{personName(data.users.find(user=>user.id===row.student_id))}</b></div><div className="ssa-submission-copy"><small>{row.submitted_at.slice(0,10)} · {row.file_name||'Written response'}</small><p>{row.submission_text||'File attachment submitted.'}</p>{row.status==='graded'&&<div className="ssa-feedback"><b>Grade {row.grade}/{assignment.points}</b><p>{row.feedback||'No written feedback yet.'}</p></div>}</div>{row.status==='graded'?<span className="ssa-status status-active">Graded</span>:roleCan(role,'grading.write')?<button className="ssa-button ssa-button-orange" onClick={()=>setGradingId(gradingId===row.id?null:row.id)}>Grade work</button>:<span className="ssa-status status-inactive">Submitted</span>}{gradingId===row.id&&<div className="ssa-grade-form"><label>Score<input type="number" min="0" max={assignment.points} value={score} onChange={event=>setScore(event.target.value)}/></label><label>Feedback<textarea value={feedback} onChange={event=>setFeedback(event.target.value)} rows={2} placeholder="Share specific, encouraging feedback."/></label><button className="ssa-button ssa-button-orange" onClick={()=>gradeSubmission(row)}>Save grade & feedback <Check size={14}/></button></div>}</div>)}{submissions.length===0&&<p className="ssa-muted">No submissions yet.</p>}</div>}
      </section>
    })}</div>
    {rows.length===0&&<div className="ssa-empty"><span>No deliverables match these filters.</span><button className="ssa-button ssa-button-orange" onClick={()=>{setStatusFilter('all');setTargetFilter('all');setBatchFilter('all')}}>Clear filters <RotateCcw size={14}/></button></div>}
  </div>
}
function Clients({data,role,openDialog,notify,requestConfirmation}:{data:ReturnType<typeof useStore>['data'];role:RoleId;openDialog:(kind:NonNullable<Dialog>['kind'],id?:string)=>void;notify:(s:string)=>void;requestConfirmation:(action:PendingClientChange['action'],row:Row)=>void}) {
  const edit=(client:Row)=>{
    if(role!=='PROGRAM_MANAGER')return notify('Only PROGRAM_MANAGER can edit clients')
    openDialog('client',client.id)
  }
  const remove=(client:Row)=>{
    if(role!=='PROGRAM_MANAGER')return notify('Only PROGRAM_MANAGER can remove clients')
    if(data.programs.some(program=>program.client_id===client.id)||data.courses.some(course=>course.client_id===client.id))return notify('Client has linked SSA programs or courses; keep the record to preserve relationships')
    requestConfirmation('client_deleted',client)
  }
  const toggleStatus=(client:Row)=>{
    if(role!=='PROGRAM_MANAGER')return notify('Only PROGRAM_MANAGER can change client status')
    const status=client.status==='active'?'inactive':'active'
    requestConfirmation(status==='inactive'?'client_deactivated':'client_reactivated',{...client,status})
  }
  return <section className="ssa-studio-panel"><div className="ssa-tools"><div><b>SSA partner clients</b><small>Only PROGRAM_MANAGER can create or change client records.</small></div>{role==='PROGRAM_MANAGER'&&<button className="ssa-button ssa-button-orange" onClick={()=>openDialog('client')}><Plus size={14}/> Add client</button>}</div><div className="ssa-client-grid">{data.clients.map(client=>{
    const programs=data.programs.filter(program=>program.client_id===client.id)
    const courses=data.courses.filter(course=>course.client_id===client.id)
    const courseIds=new Set(courses.map(course=>course.id))
    const learners=new Set(data.student_enrollments.filter(enrollment=>enrollment.enrollment_status==='active'&&courseIds.has(enrollment.course_id)).map(enrollment=>enrollment.student_id))
    const batches=data.batches.filter(batch=>programs.some(program=>program.id===batch.program_id))
    return <article className="ssa-client-card" key={client.id}><div className="ssa-client-avatar">{initials(client.name)}</div><div className="ssa-client-main"><div className="ssa-client-title"><h3>{client.name}</h3><span className={`ssa-status status-${client.status}`}>{client.status}</span></div><p>{client.contact_email}</p><div className="ssa-client-tags"><code>{client.slug.toUpperCase()}</code><span>{programs.length} programs</span><span>{courses.length} pathways</span></div></div><div className="ssa-client-counts"><span><b>{learners.size}</b> learners</span><span><b>{batches.length}</b> batches</span></div>{role==='PROGRAM_MANAGER'&&<div className="ssa-row-actions"><button title="Edit client" onClick={()=>edit(client)}><Pencil size={14}/></button><button title="Deactivate or reactivate client" onClick={()=>toggleStatus(client)}><RotateCcw size={14}/></button><button title="Delete unlinked client" onClick={()=>remove(client)}><Trash2 size={14}/></button></div>}</article>
  })}</div></section>
}
function GradesTable({data,role}:{data:ReturnType<typeof useStore>['data'];role:RoleId}) {
  const learner=data.users.find(user=>user.role_id==='STUDENT')
  const rows=role==='STUDENT'
    ?data.assignment_submissions.filter(row=>row.student_id===learner?.id)
    :roleCan(role,'grading.write')?data.assignment_submissions:[]
  const gradedCount=rows.filter(row=>row.status==='graded').length
  const pendingCount=rows.length-gradedCount
  return <section className="ssa-studio-panel ssa-grade-directory"><div className="ssa-tools"><div><b>Grades &amp; feedback</b><small>{role==='STUDENT'?'Your assignment results and trainer feedback.':'Recorded assessment results across SSA pathways.'}</small></div><div className="ssa-grade-pills"><span className="ssa-status status-active"><AnimatedCounter value={gradedCount} suffix=""/> graded</span><span className="ssa-status status-draft"><AnimatedCounter value={pendingCount} suffix=""/> pending</span></div></div><div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>LEARNER</th><th>ASSIGNMENT</th><th>COURSE</th><th>SCORE</th><th>STATUS</th><th>FEEDBACK</th></tr></thead><tbody>{rows.map(row=>{
    const assignment=data.assignments.find(item=>item.id===row.assignment_id)
    return <tr key={row.id}><td>{personName(data.users.find(user=>user.id===row.student_id))}</td><td>{assignment?.title??'Assignment'}</td><td>{data.courses.find(course=>course.id===assignment?.course_id)?.title??'—'}</td><td><b>{row.grade??'—'} / {assignment?.points??'—'}</b></td><td><span className={`ssa-status status-${row.status==='graded'?'active':'inactive'}`}>{row.status}</span></td><td>{row.feedback||'—'}</td></tr>
  })}</tbody></table></div>{rows.length===0&&<div className="ssa-empty">No grades or submissions are available yet.</div>}</section>
}
function BatchesTable({data,role}:{data:ReturnType<typeof useStore>['data'];role:RoleId}) {
  const learner=data.users.find(user=>user.role_id==='STUDENT')
  const studentBatchIds=new Set(data.student_batches.filter(row=>row.student_id===learner?.id&&row.status==='active').map(row=>row.batch_id))
  const batches=data.batches.filter(batch=>role!=='STUDENT'||studentBatchIds.has(batch.id))
  return <section className="ssa-studio-panel ssa-batch-directory"><div className="ssa-tools"><div><b>SSA learning cohorts</b><small>Batch rosters and their linked pathways.</small></div><span>{batches.length} batches</span></div><div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>BATCH</th><th>PROGRAM</th><th>ACTIVE LEARNERS</th><th>LINKED COURSES</th><th>DATES</th><th>STATUS</th></tr></thead><tbody>{batches.map(batch=>{
    const program=data.programs.find(item=>item.id===batch.program_id)
    const courses=data.batch_course_enrollments.filter(row=>row.batch_id===batch.id&&row.status==='active').map(row=>data.courses.find(course=>course.id===row.course_id)).filter((course):course is Row=>Boolean(course))
    const learners=data.student_batches.filter(row=>row.batch_id===batch.id&&row.status==='active')
    return <tr key={batch.id}><td><b>{batch.name}</b></td><td>{program?.name??'—'}</td><td>{learners.length}</td><td>{courses.length?courses.map(course=>course.title).join(', '):'—'}</td><td>{batch.start_date} – {batch.end_date}</td><td><span className={`ssa-status status-${batch.status}`}>{batch.status}</span></td></tr>
  })}</tbody></table></div>{batches.length===0&&<div className="ssa-empty">No active batch memberships are linked to this student.</div>}</section>
}
function AuditTable({data}:{data:ReturnType<typeof useStore>['data']}) {
  return <section className="ssa-studio-panel"><div className="ssa-audit-note"><LockKeyhole size={17}/><span><b>Immutable event trail</b><small>Every create, update, lifecycle, enrollment, import, submission, and grading action is appended.</small></span><span>{data.audit_logs.length} EVENTS</span></div><div className="ssa-table-scroll"><table className="ssa-table"><thead><tr><th>TIME</th><th>ACTOR</th><th>ROLE ID</th><th>ACTION</th><th>ENTITY</th><th>DETAILS</th></tr></thead><tbody>{data.audit_logs.map(row=><tr key={row.id}><td>{new Date(row.created_at).toLocaleString()}</td><td>{personName(data.users.find(user=>user.id===row.actor_id))}</td><td><code>{row.actor_role}</code></td><td><b>{row.action}</b></td><td>{row.entity}</td><td>{row.details}</td></tr>)}</tbody></table></div></section>
}

function DialogForm({dialog,onClose,onSubmit,data}:{dialog:NonNullable<Dialog>;onClose:()=>void;onSubmit:(event:FormEvent<HTMLFormElement>,csv:string,file:string)=>void;data:ReturnType<typeof useStore>['data']}) {
  const [csv,setLocalCsv]=useState('')
  const [file,setLocalFile]=useState('')
  const [content,setContent]=useState('')
  const chosen=data.courses.find(course=>course.id===dialog.id)
  const chosenClient=data.clients.find(client=>client.id===dialog.id)
  const heading:Record<string,string>={client:dialog.id?'Edit SSA client':'Add SSA client',user:'Add a learner or team member',course:dialog.id?'Edit course details':'Create a course draft',enroll:'Enroll a student',import:'Import SSA learners',assignment:'Create an assignment',publish:'Publish course pathway',unpublish:'Unpublish course pathway'}
  const submit=(event:FormEvent<HTMLFormElement>)=>onSubmit(event,csv,file)
  const options=data.courses.filter(course=>course.status==='published')
  return <div className="ssa-modal-shade" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}><motion.section className="ssa-modal" initial={{opacity:0,y:14,scale:.98}} animate={{opacity:1,y:0,scale:1}} role="dialog" aria-modal="true"><div className="ssa-modal-head"><span className="ssa-modal-icon">{dialog.kind==='client'?<BriefcaseBusiness size={18}/>:dialog.kind==='user'?<Users size={18}/>:dialog.kind==='course'?<BookOpen size={18}/>:dialog.kind==='enroll'?<GraduationCap size={18}/>:dialog.kind==='import'?<Upload size={18}/>:dialog.kind==='assignment'?<ClipboardList size={18}/>:dialog.kind==='unpublish'?<EyeOff size={18}/>:<CheckCircle2 size={18}/>}</span><div><h2>{heading[dialog.kind]}</h2><p>{dialog.kind==='publish'?'Confirm this pathway is ready for Subhanu Skill Academy learners.':dialog.kind==='unpublish'?'Unpublishing removes the course from the public catalog and pauses enrolled students’ access. Enrollment history, progress, grades, and submissions are preserved.':'Changes are saved to this browser’s SSA demo workspace.'}</p></div><button className="ssa-icon-btn" onClick={onClose}><X size={18}/></button></div>
    {(dialog.kind==='publish'||dialog.kind==='unpublish')?<div className="ssa-lifecycle-confirm"><div className={`ssa-lifecycle-art ssa-cover-${chosen?.cover}`}><BookOpen size={28}/></div><b>{chosen?.title}</b><p>{dialog.kind==='publish'?'This course will appear in the public catalog and become available for student enrollment.':`Students will immediately lose access to ${chosen?.title??'this course'} and its assignments while it is unpublished. Enrollment records, completed sections, grades, and submissions remain unchanged.`}</p><div><CheckCircle2 size={15}/>{dialog.kind==='publish'?'Course has a module, chapter, and section':'Enrollment history and learner progress will be retained'}</div><form onSubmit={submit}><div className="ssa-modal-actions"><button type="button" className="ssa-button ssa-button-quiet" onClick={onClose}>Cancel</button><button className="ssa-button ssa-button-orange">{dialog.kind==='publish'?'Confirm publish':'Unpublish course'} <ArrowRight size={15}/></button></div></form></div>:<form onSubmit={submit}><div className="ssa-modal-fields">
      {dialog.kind==='client'&&<><label>Client name<input name="name" autoFocus required defaultValue={chosenClient?.name??''} placeholder="e.g. SSA Community Partner"/></label><label>Contact email<input name="contact_email" type="email" required defaultValue={chosenClient?.contact_email??''} placeholder="contact@example.org"/></label><div className="ssa-permission-hint"><ShieldCheck size={15}/> A Program Manager must confirm this client change before it is saved.</div></>}
      {dialog.kind==='user'&&<><label>Full Name<input name="full_name" autoFocus required placeholder="e.g. Tara Kumari Sen"/></label><label>Email address<input name="email" type="email" required placeholder="name@example.org"/></label><label>Role<select name="role_id" defaultValue={dialog.userRole??'STUDENT'}>{roleIds.map(id=><option value={id} key={id}>{roleLabels[id]}</option>)}</select></label><div className="ssa-permission-hint"><LockKeyhole size={15}/> No password is collected; this is a local demo record.</div></>}
      {dialog.kind==='course'&&<><label>Course title<input name="title" autoFocus required defaultValue={chosen?.title??''} placeholder="A practical SSA learning pathway"/></label><label>Course description<textarea name="description" rows={3} defaultValue={chosen?.description??''} placeholder="What will learners explore and practice?"/></label><div className="ssa-form-pair"><label>Category<select name="category_id" defaultValue={chosen?.category_id??data.categories[0]?.id}>{data.categories.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>Program<select name="program_id" defaultValue={chosen?.program_id??data.programs[0]?.id}>{data.programs.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label></div><div className="ssa-form-pair"><label>Client<select name="client_id" defaultValue={chosen?.client_id??data.clients[0]?.id}>{data.clients.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>Trainer<select name="trainer_id" defaultValue={chosen?.trainer_id??data.users.find(item=>item.role_id==='TRAINER')?.id}>{data.users.filter(item=>item.role_id==='TRAINER').map(item=><option value={item.id} key={item.id}>{personName(item)}</option>)}</select></label></div><div className="ssa-permission-hint"><BookOpen size={15}/>{chosen?'Course details are updated in place.':'New courses start as drafts.'} Only PROGRAM_MANAGER can publish.</div></>}
      {dialog.kind==='enroll'&&<><label>Student<select name="student_id">{data.users.filter(user=>user.role_id==='STUDENT'&&user.status==='active').map(user=><option value={user.id} key={user.id}>{personName(user)} · {user.email}</option>)}</select></label><label>Published course<select name="course_id" required>{options.map(course=><option value={course.id} key={course.id}>{course.title}</option>)}</select></label><div className="ssa-permission-hint"><CheckCircle2 size={15}/> Active duplicates are blocked; reactivation retains progress and grades.</div></>}
      {dialog.kind==='import'&&<><label className="ssa-dropzone"><Upload size={23}/><b>{file||'Choose an SSA learner CSV'}</b><small>or paste name,email rows below · duplicate emails are skipped</small><input type="file" accept=".csv,text/csv" onChange={event=>{const selected=event.target.files?.[0];if(!selected)return;setLocalFile(selected.name);const reader=new FileReader();reader.onload=()=>setLocalCsv(String(reader.result??''));reader.readAsText(selected)}}/></label><label>CSV data<textarea rows={5} value={csv} onChange={event=>setLocalCsv(event.target.value)} placeholder={'Full name,Email\nAarav Joshi,aarav@example.org'}/></label></>}
      {dialog.kind==='assignment'&&<><label>Assignment title<input name="title" required placeholder="A reflection, project, or portfolio task"/></label><label>Course pathway<select name="course_id">{data.courses.filter(item=>item.status==='published').map(item=><option value={item.id} key={item.id}>{item.title}</option>)}</select></label><label>Instructions<textarea name="instructions" rows={3} placeholder="Explain the task and what success looks like."/></label><div className="ssa-form-pair"><label>Due date<input name="due_date" type="date" defaultValue="2026-12-15"/></label><label>Points<input name="points" type="number" min="1" defaultValue="20"/></label></div></>}
    </div><div className="ssa-modal-actions"><button type="button" className="ssa-button ssa-button-quiet" onClick={onClose}>Cancel</button><button className="ssa-button ssa-button-orange">{dialog.kind==='client'?(dialog.id?'Review changes':'Review client'):dialog.kind==='user'?'Add person':dialog.kind==='course'?(dialog.id?'Save course changes':'Save course draft'):dialog.kind==='enroll'?'Enroll student':dialog.kind==='import'?'Import learners':'Create assignment'} <ArrowRight size={15}/></button></div></form>}
  </motion.section></div>
}
function Confirm({title,body,confirm,onCancel,onConfirm}:{title:string;body:string;confirm:string;onCancel:()=>void;onConfirm:()=>void}) {return <div className="ssa-modal-shade"><section className="ssa-modal ssa-confirm"><span className="ssa-modal-icon"><RotateCcw size={18}/></span><h2>{title}</h2><p>{body}</p><div className="ssa-modal-actions"><button className="ssa-button ssa-button-quiet" onClick={onCancel}>Cancel</button><button className="ssa-button ssa-button-orange" onClick={onConfirm}>{confirm}</button></div></section></div>}

function courseOutline(data:ReturnType<typeof useStore>['data'],courseId:string) {
  return data.modules.filter(module=>module.course_id===courseId).flatMap(module=>data.chapters.filter(chapter=>chapter.module_id===module.id).flatMap(chapter=>data.sections.filter(section=>section.chapter_id===chapter.id).map(section=>({module,chapter,section}))))
}
function parseCsv(value:string) {
  return value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map((line,index)=>{
    const cells=line.split(',').map(cell=>cell.trim().replace(/^"|"$/g,''))
    if(index===0&&cells.some(cell=>['email','email address','e-mail','e-mail address'].includes(cell.toLowerCase())))return null
    const email=cells.find(cell=>cell.includes('@'));const name=cells.find(cell=>cell&&!cell.includes('@'))
    return email&&name?{email,name}:null
  }).filter((row):row is {email:string;name:string}=>Boolean(row))
}
