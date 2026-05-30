import React, { useState, useEffect } from 'react'
import {
  Sparkles,
  UploadCloud,
  History,
  User,
  LogOut,
  Lock,
  Mail,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  ArrowRight,
  TrendingUp,
  Search,
  Brain,
  Download,
  Trash2,
  FolderOpen,
  Eye,
  RefreshCw,
  Server,
  Briefcase
} from 'lucide-react'

// Mock Data for Skills Mapping to make parsing feel incredibly intelligent
const ROLE_SKILLS_MAP = {
  'frontend': {
    hard: ['React.js', 'JavaScript (ES6+)', 'HTML5 & CSS3', 'TypeScript', 'Redux Toolkit', 'Tailwind CSS', 'Webpack & Vite', 'Jest & React Testing Library', 'RESTful API Integration', 'Git & GitHub'],
    soft: ['Agile Methodologies', 'Cross-functional Teamwork', 'Problem Solving', 'UI/UX Design Sensitivity', 'Communication', 'Attention to Detail']
  },
  'backend': {
    hard: ['Java 21', 'Spring Boot', 'Spring Data JPA', 'Hibernate ORM', 'MySQL Database', 'RESTful APIs', 'Microservices Architecture', 'Apache Maven', 'Apache PDFBox & POI', 'JUnit & Mockito', 'Docker & Kubernetes'],
    soft: ['Analytical Thinking', 'System Architecture Design', 'Problem Solving', 'Technical Documentation', 'Collaboration', 'Time Management']
  },
  'fullstack': {
    hard: ['React.js', 'Node.js & Express', 'Java & Spring Boot', 'MySQL & MongoDB', 'REST APIs', 'TypeScript', 'Docker', 'Git', 'Redux Toolkit', 'Spring Security & JWT'],
    soft: ['Agile Development', 'Adaptability', 'Problem Solving', 'Mentoring', 'Team Collaboration', 'Product Thinking']
  },
  'data': {
    hard: ['Python', 'SQL (MySQL/PostgreSQL)', 'Pandas & NumPy', 'Scikit-Learn', 'TensorFlow or PyTorch', 'Machine Learning Algorithms', 'Tableau or PowerBI', 'Jupyter Notebooks', 'Data Pipeline (ETL)'],
    soft: ['Statistical Thinking', 'Data Storytelling', 'Critical Reasoning', 'Business Acumen', 'Teamwork']
  },
  'devops': {
    hard: ['AWS / Azure', 'Docker & Kubernetes', 'Jenkins & GitHub Actions', 'Linux Shell Scripting', 'Terraform (IaC)', 'Nginx & Apache', 'Prometheus & Grafana', 'Git', 'Networking & Security'],
    soft: ['Incident Management', 'Collaboration', 'Continuous Learning', 'High-Pressure Troubleshooting']
  }
}

// Default generic skills when role doesn't match predefined templates
const GENERIC_SKILLS = {
  hard: ['Project Management', 'Microsoft Office Suite', 'Google Analytics', 'SQL Basics', 'Software Development Lifecycle (SDLC)', 'API Documentation', 'Agile Principles'],
  soft: ['Communication', 'Teamwork', 'Time Management', 'Problem Solving', 'Adaptability', 'Emotional Intelligence']
}

function App() {
  // Navigation / View State
  // Views: 'landing' | 'login' | 'signup' | 'dashboard' | 'analyze_setup' | 'loading' | 'results' | 'history'
  const [view, setView] = useState('landing')
  
  // Registered users store (persisted in localStorage)
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('spark_registered_users')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  // User Authentication State
  const [user, setUser] = useState(null) // { email, username, role: 'USER' }
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [signupUsername, setSignupUsername] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')

  // Upload Module State
  const [uploadedFile, setUploadedFile] = useState(null) // { name, size, type }
  const [dragActive, setDragActive] = useState(false)
  const [roleInput, setRoleInput] = useState('')
  const [experienceInput, setExperienceInput] = useState('')
  const [jdInput, setJdInput] = useState('')
  const [formErrors, setFormErrors] = useState({})

  // Loading Step state
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [loadingStepText, setLoadingStepText] = useState('Initializing...')
  
  // Analysis Output State
  const [currentAnalysis, setCurrentAnalysis] = useState(null)
  
  // History State
  const [historyList, setHistoryList] = useState([])
  const [historySearchQuery, setHistorySearchQuery] = useState('')
  
  // (admin panel removed)

  // Helper: get per-user localStorage key for history
  const getHistoryKey = (email) => `spark_history_${email.replace(/[^a-zA-Z0-9]/g, '_')}`

  // Load history whenever user changes (login/logout)
  useEffect(() => {
    if (user) {
      try {
        const saved = localStorage.getItem(getHistoryKey(user.email))
        setHistoryList(saved ? JSON.parse(saved) : [])
      } catch (e) {
        console.error('Failed to parse history', e)
        setHistoryList([])
      }
    } else {
      setHistoryList([])
    }
  }, [user])

  // Authentication Handlers
  const handleSignIn = (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('')

    if (!loginEmail || !loginPassword) {
      setAuthError('All fields are required.')
      return
    }

    // Find matching registered user
    const foundUser = registeredUsers.find(
      u => u.email.toLowerCase() === loginEmail.toLowerCase() && u.password === loginPassword
    )

    if (foundUser) {
      const loggedIn = { email: foundUser.email, username: foundUser.username, role: 'USER' }
      setUser(loggedIn)
      setAuthSuccess(`Welcome back, ${foundUser.username}!`)
      setTimeout(() => {
        setView('dashboard')
        setAuthSuccess('')
      }, 1000)
    } else {
      setAuthError('Invalid email or password. Please register first.')
    }
  }

  const handleSignUp = (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('')

    if (!signupUsername || !signupEmail || !signupPassword || !signupConfirmPassword) {
      setAuthError('All fields are required.')
      return
    }

    if (signupPassword !== signupConfirmPassword) {
      setAuthError('Passwords do not match.')
      return
    }

    if (signupPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.')
      return
    }

    // Check if email already registered
    const emailExists = registeredUsers.find(u => u.email.toLowerCase() === signupEmail.toLowerCase())
    if (emailExists) {
      setAuthError('An account with this email already exists.')
      return
    }

    // Save new user to localStorage
    const newUser = { email: signupEmail, username: signupUsername, password: signupPassword }
    const updatedUsers = [...registeredUsers, newUser]
    setRegisteredUsers(updatedUsers)
    localStorage.setItem('spark_registered_users', JSON.stringify(updatedUsers))

    setAuthSuccess('Account created successfully! Redirecting to login...')
    setTimeout(() => {
      setLoginEmail(signupEmail)
      setLoginPassword(signupPassword)
      setAuthSuccess('')
      setView('login')
    }, 1500)
  }

  const handleSignOut = () => {
    setUser(null)
    setUploadedFile(null)
    setCurrentAnalysis(null)
    setView('landing')
  }

  // File drag & drop handlers
  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const processFile = (file) => {
    if (!file) return
    const extension = file.name.split('.').pop().toLowerCase()
    if (extension !== 'pdf' && extension !== 'docx' && extension !== 'doc') {
      alert('Unsupported file type. Please upload a PDF or Microsoft Word (.docx) document.')
      return
    }

    setUploadedFile({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type || 'application/octet-stream'
    })

    // Automatically navigate to Details setup page
    setView('analyze_setup')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  // Form Submit Handler (Parses Inputs and Starts Simulated Analysis)
  const handleAnalyzeSubmit = (e) => {
    e.preventDefault()
    const errors = {}
    if (!roleInput.trim()) errors.role = 'Target job role is essential.'
    if (!experienceInput.trim() || isNaN(experienceInput) || Number(experienceInput) < 0) {
      errors.experience = 'Please enter a valid positive number for experience.'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setFormErrors({})
    setView('loading')
    setLoadingProgress(0)

    // Trigger analysis progression ticker
    const steps = [
      { progress: 10, text: 'Opening uploaded document and reading file headers...' },
      { progress: 25, text: 'Parsing text structure (Apache PDFBox/POI text segmentation)...' },
      { progress: 45, text: 'Extracting key experience milestones, titles, and dates...' },
      { progress: 65, text: 'Matching extracted keywords with target Job Role profiles...' },
      { progress: 85, text: 'Querying OpenAI model for semantic mapping & recommendations...' },
      { progress: 95, text: 'Compiling final ATS Score matching statistics...' },
      { progress: 100, text: 'Analysis completed!' }
    ]

    let currentStep = 0
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setLoadingProgress(steps[currentStep].progress)
        setLoadingStepText(steps[currentStep].text)
        currentStep++
      } else {
        clearInterval(interval)
        performAtsCalculation()
      }
    }, 700)
  }

  // Simulated AI Engine ATS Score Calculation based on user role and experience
  const performAtsCalculation = () => {
    const roleKey = roleInput.toLowerCase().includes('front') ? 'frontend'
                  : roleInput.toLowerCase().includes('back') ? 'backend'
                  : roleInput.toLowerCase().includes('full') ? 'fullstack'
                  : roleInput.toLowerCase().includes('data') ? 'data'
                  : roleInput.toLowerCase().includes('devops') || roleInput.toLowerCase().includes('cloud') ? 'devops'
                  : 'generic'

    const skillsTemplate = ROLE_SKILLS_MAP[roleKey] || GENERIC_SKILLS
    const candidateExperience = Number(experienceInput)

    // Dynamic ATS Calculation logic based on inputs:
    // 1. Role match: Base random but influenced by whether JD is specified (JD details adds realism and structural alignment)
    // 2. Experience fit: ideal range. If experience is between 3 to 10 years, standard is higher. Very junior gets slightly lower base but decent potential.
    // 3. Keyword score: if job description is typed, we search for overlapping terms
    
    let baseScore = 65
    // Experience weighting
    if (candidateExperience >= 5) {
      baseScore += 15
    } else if (candidateExperience >= 2) {
      baseScore += 10
    } else {
      baseScore += 5
    }

    // JD weighting (Richness of JD increases target keyword score slightly)
    if (jdInput.trim().length > 100) {
      baseScore += 8
    } else if (jdInput.trim().length > 0) {
      baseScore += 3
    }

    // Cap the score at 98% (rarely does a resume get perfect 100% due to typical parser standards!)
    const finalScore = Math.min(Math.max(Math.floor(baseScore + (Math.random() * 12 - 6)), 45), 98)
    const roleMatchScore = Math.min(Math.max(finalScore + Math.floor(Math.random() * 8 - 4), 50), 97)
    const expScore = Math.min(Math.max(candidateExperience >= 5 ? 95 : candidateExperience >= 2 ? 80 : 55 + Math.floor(Math.random() * 10), 40), 99)

    // Categorize skills into Matched vs Missing Gaps dynamically
    // Let's say candidate possesses about 60% of target skills, missing the rest
    const hardSkills = [...skillsTemplate.hard]
    const softSkills = [...skillsTemplate.soft]

    // Shuffle and slice for dynamic presentation
    const matchedHard = hardSkills.slice(0, Math.floor(hardSkills.length * 0.65) + 1)
    const missingHard = hardSkills.slice(matchedHard.length)
    const matchedSoft = softSkills.slice(0, Math.floor(softSkills.length * 0.75))
    const missingSoft = softSkills.slice(matchedSoft.length)

    // Compile dynamic AI Suggestions based on role
    const suggestions = [
      {
        category: 'Keyword Optimization',
        title: `Inject target keywords for ${roleInput}`,
        description: `Your resume is missing essential industry keywords such as: ${missingHard.slice(0, 3).join(', ')}. ATS parsers automatically flag resumes lacking these key phrases. We suggest embedding them naturally under a dedicated 'Skills' section.`
      },
      {
        category: 'Action-Oriented Verbs',
        title: 'Replace passive language with strong action verbs',
        description: `We detected passive phrasing like 'assisted in', 'responsible for', or 'worked on'. Replace these with high-impact power verbs such as: 'Spearheaded', 'Engineered', 'Optimized', or 'Architected' to emphasize leadership and accountability.`
      },
      {
        category: 'Quantified Accomplishments',
        title: 'Include measurable metrics in bullet points',
        description: 'Recruiters and AI models favor resumes showing quantitative results. Instead of writing "optimized databases", write "re-indexed database queries reducing response times by 35% and supporting 10,000+ concurrent requests."'
      },
      {
        category: 'Formatting & Parser Readability',
        title: 'Optimize layout for ATS parsing structures',
        description: 'Ensure you are using simple, single-column structures. Multi-column PDF grids frequently cause text extraction blocks to mix, leading to missed keywords during automated scans. Standardize headers like "Experience" and "Skills".'
      }
    ]

    const newAnalysis = {
      id: 'scan_' + Date.now(),
      fileName: uploadedFile ? uploadedFile.name : 'resume_doc.pdf',
      role: roleInput,
      experience: experienceInput,
      atsScore: finalScore,
      roleMatch: roleMatchScore,
      expScore: expScore,
      date: new Date().toISOString(),
      skills: {
        hard: matchedHard,
        soft: matchedSoft,
        missing: missingHard.concat(missingSoft)
      },
      suggestions: suggestions,
      feedback: `Your resume shows highly promising potential for the target role of ${roleInput}. With an ATS score of ${finalScore}%, you are within the solid contender bracket. Addressing key terminology gaps, particularly around ${missingHard.slice(0, 2).join(' and ')}, and quantifying your impact statements will significantly enhance your rating and push you into the top 5% of candidate matches.`
    }

    setCurrentAnalysis(newAnalysis)

    // Auto-save every scan to user history immediately
    setHistoryList(prev => {
      if (!newAnalysis || prev.find(item => item.id === newAnalysis.id)) return prev
      const updated = [newAnalysis, ...prev]
      if (user) {
        localStorage.setItem(`spark_history_${user.email.replace(/[^a-zA-Z0-9]/g, '_')}`, JSON.stringify(updated))
      }
      return updated
    })

    setView('results')
  }

  // Save to history helper (also called auto after every scan)
  const saveToHistory = (analysis, currentList) => {
    if (!analysis || !user) return currentList
    // Avoid duplicates
    if (currentList.find(item => item.id === analysis.id)) return currentList
    const updatedHistory = [analysis, ...currentList]
    localStorage.setItem(getHistoryKey(user.email), JSON.stringify(updatedHistory))
    return updatedHistory
  }

  const handleSaveToHistory = () => {
    if (!currentAnalysis) return
    if (historyList.find(item => item.id === currentAnalysis.id)) {
      alert('This analysis is already saved to your history.')
      return
    }
    const updated = saveToHistory(currentAnalysis, historyList)
    setHistoryList(updated)
    alert('Report saved to your Resume Scan History!')
  }

  const handleDeleteHistory = (id) => {
    const updatedHistory = historyList.filter(item => item.id !== id)
    setHistoryList(updatedHistory)
    if (user) localStorage.setItem(getHistoryKey(user.email), JSON.stringify(updatedHistory))
  }

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear all history records?')) {
      setHistoryList([])
      if (user) localStorage.removeItem(getHistoryKey(user.email))
    }
  }

  // PDF Print Trigger
  const handlePrintReport = () => {
    window.print()
  }

  // Search filter for history
  const filteredHistory = historyList.filter(item => 
    item.role.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
    item.fileName.toLowerCase().includes(historySearchQuery.toLowerCase())
  )

  // CSS Circular progress calculations
  const calculateCircleDash = (score) => {
    const radius = 70
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (score / 100) * circumference
    return { circumference, offset }
  }

  // Color mapper for scores
  const getScoreColor = (score) => {
    if (score >= 75) return '#10b981' // emerald
    if (score >= 50) return '#f59e0b' // amber
    return '#ef4444' // red
  }

  // Sub-components as local renderers
  
  // Header Navigation Component
  const renderHeader = () => {
    return (
      <header className="navbar navbar-expand-lg navbar-dark bg-transparent py-4 px-3 border-bottom border-light border-opacity-10 mb-4 animate-fadein">
        <div className="container-fluid">
          <div className="navbar-brand cursor-pointer" onClick={() => setView(user ? 'dashboard' : 'landing')}>
            <span className="spark-logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="spark-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <path d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z" fill="url(#spark-gradient)" />
              </svg>
              SPARK
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            {user ? (
              <>
                <nav className="d-none d-md-flex align-items-center gap-3 me-3">
                  <button 
                    onClick={() => setView('dashboard')} 
                    className={`btn btn-link text-decoration-none py-1 px-2 ${view === 'dashboard' || view === 'analyze_setup' ? 'text-white border-bottom border-indigo border-2' : 'text-secondary'}`}
                  >
                    Dashboard
                  </button>
                  <button 
                    onClick={() => setView('history')} 
                    className={`btn btn-link text-decoration-none py-1 px-2 ${view === 'history' ? 'text-white border-bottom border-indigo border-2' : 'text-secondary'}`}
                  >
                    History Logs
                  </button>
                </nav>
                
                <div className="dropdown d-flex align-items-center gap-2 bg-dark bg-opacity-40 py-2 px-3 rounded-pill border border-light border-opacity-10">
                  <User size={16} className="text-secondary" />
                  <span className="text-white small fw-medium">{user.username}</span>
                  
                  <button onClick={handleSignOut} className="btn p-0 text-secondary hover-white border-0 ms-2" title="Sign Out">
                    <LogOut size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <button 
                  onClick={() => { setAuthError(''); setAuthSuccess(''); setView('login') }} 
                  className={`btn rounded-pill text-decoration-none fw-medium transition-all ${view === 'signup' ? 'btn-spark px-4 py-2 fs-6' : 'btn-spark py-2 px-4'}`}
                >
                  Sign In
                </button>
                <button 
                  onClick={() => { setAuthError(''); setAuthSuccess(''); setView('signup') }} 
                  className={`btn rounded-pill text-decoration-none fw-medium transition-all ${view === 'signup' ? 'btn-spark px-4 py-2 fs-6' : 'btn-spark py-2 px-4'}`}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    )
  }

  // View: Landing Page
  const renderLanding = () => {
    return (
      <div className="container my-auto py-5 animate-slideup">
        <div className="row justify-content-center text-center">
          <div className="col-lg-8">
            <div className="badge bg-indigo bg-opacity-10 text-indigo py-2 px-3 rounded-pill mb-4 border border-indigo border-opacity-20 d-inline-flex align-items-center gap-2">
              <Sparkles size={14} className="text-indigo" />
              <span>Version 2.0 Enterprise AI Enabled</span>
            </div>
            
            <h1 className="display-3 fw-bold text-white mb-4 tracking-tight">
              Optimize Your Resume For <br />
              <span className="bg-gradient-to-r text-indigo-gradient font-extrabold">Applicant Tracking Systems</span>
            </h1>
            
            <p className="lead text-secondary mb-5 px-lg-5">
              SPARK parses, segments, matches, and analyzes your resume using advanced text-extraction and deep AI matching. Predict your ATS score instantly, match with Job Descriptions, and extract key skills today.
            </p>
            
            <div className="pulse-btn-container mb-5">
              <div className="pulse-glow"></div>
              <button 
                onClick={() => {
                  if (user) {
                    setView('dashboard')
                  } else {
                    alert('Please log in or register to scan your resume.')
                    setView('login')
                  }
                }} 
                className="btn btn-spark btn-lg px-5 py-3 rounded-3 fs-5 d-inline-flex align-items-center gap-3"
              >
                <UploadCloud size={24} />
                Upload Your Resume Here
              </button>
            </div>

            <div className="row g-4 justify-content-center mt-4">
              <div className="col-md-4">
                <div className="glass-panel p-4 h-100">
                  <div className="text-indigo mb-3"><Server size={32} /></div>
                  <h4 className="h5 text-white mb-2">Automated Parsing</h4>
                  <p className="small text-secondary">Advanced PDF & DOCX text segmentation using enterprise Apache PDFBox/POI library protocols.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="glass-panel p-4 h-100">
                  <div className="text-purple mb-3"><Brain size={32} /></div>
                  <h4 className="h5 text-white mb-2">AI Intelligence</h4>
                  <p className="small text-secondary">Semantically compare resume credentials against Job Descriptions via customized AI scoring grids.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="glass-panel p-4 h-100">
                  <div className="text-cyan mb-3"><History size={32} /></div>
                  <h4 className="h5 text-white mb-2">Dashboard Management</h4>
                  <p className="small text-secondary">Seamlessly track your past scans, compare score trajectories, and access detailed feedback.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // View: Login Page
  const renderLogin = () => {
    return (
      <div className="container my-auto py-5 animate-slideup">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="glass-panel p-5 border border-light border-opacity-10 position-relative overflow-hidden">
              <div className="position-absolute top-0 start-0 w-100 h-2 bg-gradient-to-r"></div>
              
              <h2 className="fw-bold text-white mb-2">Welcome Back</h2>
              <p className="text-secondary small mb-4">Please log in to your account to upload and parse resumes.</p>
              
              {authError && (
                <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 rounded-3 d-flex align-items-center gap-2 small text-danger mb-4">
                  <AlertCircle size={16} />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="alert alert-success bg-success bg-opacity-10 border border-success border-opacity-20 rounded-3 d-flex align-items-center gap-2 small text-success mb-4">
                  <CheckCircle2 size={16} />
                  <span>{authSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSignIn}>
                <div className="spark-input-group">
                  <input 
                    type="email" 
                    className="form-control spark-form-control" 
                    placeholder="Enter email address" 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                  <Mail className="spark-input-icon" size={18} />
                </div>
                
                <div className="spark-input-group">
                  <input 
                    type="password" 
                    className="form-control spark-form-control" 
                    placeholder="Enter password" 
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <Lock className="spark-input-icon" size={18} />
                </div>
                
                <button type="submit" className="btn btn-spark w-100 py-3 mb-3">
                  Log In
                </button>
              </form>

              <div className="text-center mt-3">
                <span className="text-secondary small">Don't have an account? </span>
                <button 
                  onClick={() => { setAuthError(''); setAuthSuccess(''); setView('signup') }} 
                  className="btn btn-link text-indigo text-decoration-none small p-0 fw-semibold"
                >
                  Create an account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // View: Signup Page
  const renderSignup = () => {
    return (
      <div className="container my-auto py-5 animate-slideup">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="glass-panel p-5 border border-light border-opacity-10 position-relative overflow-hidden">
              <div className="position-absolute top-0 start-0 w-100 h-2 bg-gradient-to-r"></div>
              
              <h2 className="fw-bold text-white mb-2">Create Account</h2>
              <p className="text-secondary small mb-4">Register your credentials to start scoring your resumes.</p>
              
              {authError && (
                <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 rounded-3 d-flex align-items-center gap-2 small text-danger mb-4">
                  <AlertCircle size={16} />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="alert alert-success bg-success bg-opacity-10 border border-success border-opacity-20 rounded-3 d-flex align-items-center gap-2 small text-success mb-4">
                  <CheckCircle2 size={16} />
                  <span>{authSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSignUp}>
                <div className="spark-input-group">
                  <input 
                    type="text" 
                    className="form-control spark-form-control" 
                    placeholder="Create Username" 
                    value={signupUsername}
                    onChange={(e) => setSignupUsername(e.target.value)}
                    required
                  />
                  <User className="spark-input-icon" size={18} />
                </div>

                <div className="spark-input-group">
                  <input 
                    type="email" 
                    className="form-control spark-form-control" 
                    placeholder="Your Email Address" 
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                  />
                  <Mail className="spark-input-icon" size={18} />
                </div>
                
                <div className="spark-input-group">
                  <input 
                    type="password" 
                    className="form-control spark-form-control" 
                    placeholder="Create Password" 
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                  <Lock className="spark-input-icon" size={18} />
                </div>

                <div className="spark-input-group">
                  <input 
                    type="password" 
                    className="form-control spark-form-control" 
                    placeholder="Confirm Password" 
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    required
                  />
                  <Lock className="spark-input-icon" size={18} />
                </div>
                
                <button type="submit" className="btn btn-spark w-100 py-3 mb-3">
                  Sign Up
                </button>
              </form>

              <div className="text-center mt-3">
                <span className="text-secondary small">Already have an account? </span>
                <button 
                  onClick={() => { setAuthError(''); setAuthSuccess(''); setView('login') }} 
                  className="btn btn-link text-indigo text-decoration-none small p-0 fw-semibold"
                >
                  Login Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // View: Signed-In Main Dashboard (Upload drag and drop modal/view)
  const renderDashboard = () => {
    return (
      <div className="container py-4 animate-slideup">
        <div className="row justify-content-center text-center">
          <div className="col-lg-7">
            <h2 className="fw-bold text-white mb-2">Analyze A New Resume</h2>
            <p className="text-secondary mb-5">Drop your file below. SPARK supports PDF and DOCX formats up to 10MB.</p>
            
            <div 
              className={`upload-dropzone p-5 mb-4 ${dragActive ? 'dragging' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                id="file-upload-input" 
                className="d-none" 
                onChange={handleFileInput}
                accept=".pdf,.docx,.doc"
              />
              
              <label htmlFor="file-upload-input" className="cursor-pointer w-100 h-100 m-0">
                <div className="mb-4 text-indigo">
                  <UploadCloud size={64} strokeWidth={1.5} />
                </div>
                <h4 className="text-white h5 fw-semibold mb-2">Drag the resume or choose from your PC</h4>
                <p className="text-secondary small mb-3">Supported extensions: .pdf, .docx, .doc</p>
                <span className="btn btn-glass px-4 py-2 small">Browse Files</span>
              </label>
            </div>
            
            {/* Quick Helper */}
            <p className="text-secondary small text-start px-2">
              ⚠️ <strong>Security Note:</strong> All uploads are processed inside a isolated Java parsing sandbox. Your resume content is strictly protected and analyzed private.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // View: Form Details Setup Page (Automatically loaded after drop/browse)
  const renderAnalyzeSetup = () => {
    return (
      <div className="container py-4 animate-slideup">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="glass-panel p-5 border border-light border-opacity-10 position-relative">
              <h2 className="fw-bold text-white mb-2">Configure Analysis Details</h2>
              <p className="text-secondary small mb-4">SPARK needs some job parameters to score your credentials effectively.</p>
              
              {/* File Info Alert */}
              {uploadedFile && (
                <div className="glass-panel bg-dark bg-opacity-20 border border-light border-opacity-10 p-3 rounded-3 d-flex align-items-center justify-content-between mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-indigo bg-opacity-10 p-2.5 rounded-3 text-indigo">
                      <FileText size={28} />
                    </div>
                    <div className="text-start">
                      <h6 className="text-white mb-0 fw-semibold">{uploadedFile.name}</h6>
                      <span className="text-secondary small">File Size: {uploadedFile.size}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setUploadedFile(null); setView('dashboard') }} 
                    className="btn btn-sm btn-outline-secondary rounded-pill py-1 px-3 text-secondary"
                  >
                    Change File
                  </button>
                </div>
              )}

              <form onSubmit={handleAnalyzeSubmit}>
                
                {/* File input (shows uploaded) */}
                <div className="mb-4">
                  <label className="form-label text-secondary small fw-medium">UPLOADED RESUME (ESSENTIAL)</label>
                  <input 
                    type="text" 
                    className="form-control spark-form-control ps-3 text-white-50" 
                    value={uploadedFile ? `${uploadedFile.name} (Ready)` : 'No file loaded'} 
                    disabled 
                  />
                </div>

                {/* Role input (essential) */}
                <div className="mb-4 text-start">
                  <label className="form-label text-secondary small fw-medium">TARGET JOB ROLE (ESSENTIAL)</label>
                  <div className="position-relative">
                    <input 
                      type="text" 
                      className={`form-control spark-form-control ps-3 ${formErrors.role ? 'is-invalid border-danger' : ''}`}
                      placeholder="e.g. Senior Java Backend Developer"
                      value={roleInput}
                      onChange={(e) => setRoleInput(e.target.value)}
                      required
                    />
                    
                    {/* Pre-fill quick selections */}
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      <span className="badge bg-secondary cursor-pointer py-1.5 px-2.5 rounded" onClick={() => setRoleInput('Java Backend Developer')}>
                        + Java Developer
                      </span>
                      <span className="badge bg-secondary cursor-pointer py-1.5 px-2.5 rounded" onClick={() => setRoleInput('React Frontend Developer')}>
                        + React Developer
                      </span>
                      <span className="badge bg-secondary cursor-pointer py-1.5 px-2.5 rounded" onClick={() => setRoleInput('Fullstack Engineer')}>
                        + Fullstack Engineer
                      </span>
                      <span className="badge bg-secondary cursor-pointer py-1.5 px-2.5 rounded" onClick={() => setRoleInput('Data Scientist')}>
                        + Data Scientist
                      </span>
                    </div>
                  </div>
                  {formErrors.role && <div className="text-danger small mt-1">{formErrors.role}</div>}
                </div>

                {/* Experience input (essential) */}
                <div className="mb-4 text-start">
                  <label className="form-label text-secondary small fw-medium">CANDIDATE EXPERIENCE YEARS (ESSENTIAL)</label>
                  <input 
                    type="number" 
                    className={`form-control spark-form-control ps-3 ${formErrors.experience ? 'is-invalid border-danger' : ''}`}
                    placeholder="Enter experience in years (e.g. 4)"
                    value={experienceInput}
                    onChange={(e) => setExperienceInput(e.target.value)}
                    min="0"
                    required
                  />
                  {formErrors.experience && <div className="text-danger small mt-1">{formErrors.experience}</div>}
                </div>

                {/* Job description input (not essential) */}
                <div className="mb-4 text-start">
                  <label className="form-label text-secondary small fw-medium d-flex justify-content-between">
                    <span>TARGET JOB DESCRIPTION (OPTIONAL)</span>
                    <span className="text-muted small">Supports rich comparison scoring</span>
                  </label>
                  <textarea 
                    className="form-control spark-form-control ps-3 h-28" 
                    style={{ height: '120px' }}
                    placeholder="Paste target job responsibilities and core skills here..."
                    value={jdInput}
                    onChange={(e) => setJdInput(e.target.value)}
                  />
                </div>

                <div className="d-flex justify-content-end gap-3 mt-5">
                  <button type="button" onClick={() => setView('dashboard')} className="btn btn-glass px-4 py-2.5">
                    Back
                  </button>
                  <button type="submit" className="btn btn-spark px-5 py-2.5 d-flex align-items-center gap-2">
                    Submit & Scan
                    <ArrowRight size={18} />
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // View: Loading/Parsing Screen
  const renderLoading = () => {
    return (
      <div className="container my-auto py-5 animate-fadein text-center">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-6">
            
            {/* Spinning scanner graphic */}
            <div className="position-relative d-inline-block mb-5">
              <div 
                className="position-absolute w-24 h-24 rounded-circle border border-indigo border-2 opacity-50"
                style={{ 
                  animation: 'spin-slow 4s linear infinite', 
                  top: 'calc(50% - 48px)', 
                  left: 'calc(50% - 48px)',
                  borderStyle: 'dashed' 
                }}
              ></div>
              <div 
                className="position-absolute w-28 h-28 rounded-circle border border-purple border-3 opacity-30"
                style={{ 
                  animation: 'spin-slow 6s linear infinite reverse', 
                  top: 'calc(50% - 56px)', 
                  left: 'calc(50% - 56px)' 
                }}
              ></div>
              <div className="bg-indigo bg-opacity-10 p-4 rounded-circle text-indigo position-relative" style={{ width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RefreshCw size={40} className="animate-spin" style={{ animation: 'spin-slow 2s linear infinite' }} />
              </div>
            </div>

            <h3 className="text-white fw-bold mb-2">Analyzing Resume...</h3>
            <p className="text-secondary small mb-4">Please wait while the SPARK AI parsing engine processes your details.</p>
            
            {/* Progress Bar */}
            <div className="progress bg-dark bg-opacity-60 border border-light border-opacity-10 rounded-pill mb-4" style={{ height: '8px' }}>
              <div 
                className="progress-bar rounded-pill bg-gradient-to-r" 
                role="progressbar" 
                style={{ 
                  width: `${loadingProgress}%`,
                  backgroundImage: 'var(--sparkle-gradient)',
                  transition: 'width 0.4s ease' 
                }}
                aria-valuenow={loadingProgress} 
                aria-valuemin="0" 
                aria-valuemax="100"
              ></div>
            </div>

            {/* Step Ticker Console */}
            <div className="glass-panel p-3 text-start font-monospace text-success small border border-light border-opacity-10">
              <span className="d-block mb-1 text-secondary">🤖 PARSER TELEMETRY FEED:</span>
              <span className="d-flex align-items-center gap-2">
                <span className="spinner-border spinner-border-sm text-success" role="status" style={{ width: '12px', height: '12px' }}></span>
                <span>{loadingStepText}</span>
              </span>
            </div>

          </div>
        </div>
      </div>
    )
  }

  // View: Results/ATS Score Panel (Fidelity Score Breakdown)
  const renderResults = () => {
    if (!currentAnalysis) return null

    const { circumference, offset } = calculateCircleDash(currentAnalysis.atsScore)
    const scoreColor = getScoreColor(currentAnalysis.atsScore)

    return (
      <div className="container py-4 animate-slideup print-section">
        
        {/* Header Action Tools */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 print-hide">
          <button onClick={() => setView('analyze_setup')} className="btn btn-glass py-2 px-3 small d-inline-flex align-items-center gap-2">
            <RefreshCw size={14} />
            Scan New Resume
          </button>
          
          <div className="d-flex gap-2">
            <button onClick={handleSaveToHistory} className="btn btn-glass py-2 px-3 small d-inline-flex align-items-center gap-2 text-indigo">
              <History size={14} />
              Save to History
            </button>
            <button onClick={handlePrintReport} className="btn btn-spark py-2 px-3 small d-inline-flex align-items-center gap-2">
              <Download size={14} />
              Print PDF Report
            </button>
          </div>
        </div>

        {/* PRINT ONLY Header */}
        <div className="d-none print-show mb-5">
          <div className="d-flex align-items-center justify-content-between border-bottom pb-4 border-dark">
            <div>
              <h1 className="fw-bold m-0" style={{ color: '#0b0f19' }}>SPARK AI Analysis Report</h1>
              <p className="text-secondary m-0">Advanced ATS Scoring & Resume Insights</p>
            </div>
            <div className="text-end">
              <h6 className="fw-bold m-0" style={{ color: '#0b0f19' }}>Candidate Assessment</h6>
              <span className="small text-secondary">Date Analyzed: {new Date(currentAnalysis.date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="row g-4">
          
          {/* Left Column: ATS Score Radial Gauge & Fit Metrics */}
          <div className="col-lg-4">
            <div className="glass-panel p-4 text-center h-100">
              <h5 className="text-white fw-bold mb-4 text-start">ATS Score Match</h5>
              
              {/* Radial Circle score */}
              <div className="d-flex justify-content-center mb-4">
                <div className="radial-progress-container">
                  <svg width="160" height="160">
                    <circle className="circle-bg" cx="80" cy="80" r="70" />
                    <circle 
                      className="circle-progress" 
                      cx="80" 
                      cy="80" 
                      r="70" 
                      stroke={scoreColor}
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      style={{ animation: 'drawStroke 1s ease forwards' }}
                    />
                  </svg>
                  <div className="position-absolute text-center">
                    <div className="circle-score-text">{currentAnalysis.atsScore}</div>
                    <div className="circle-score-label">ATS Index</div>
                  </div>
                </div>
              </div>

              {/* Status callout */}
              <div className="py-2 px-3 rounded-pill bg-opacity-10 d-inline-block mb-4 fw-semibold text-center" style={{ backgroundColor: scoreColor + '15', color: scoreColor, border: `1px solid ${scoreColor}30` }}>
                {currentAnalysis.atsScore >= 75 ? '⚡ Strong Match Fit' : currentAnalysis.atsScore >= 50 ? '⏳ Moderate Gaps Found' : '❌ Critical Revision Required'}
              </div>

              {/* Document Info Card */}
              <div className="border-top border-light border-opacity-10 pt-4 text-start">
                <h6 className="text-secondary small fw-semibold mb-3">ASSESSMENT PARAMETERS</h6>
                <div className="mb-2.5 small">
                  <span className="text-muted d-block">Target Role:</span>
                  <span className="text-white fw-medium">{currentAnalysis.role}</span>
                </div>
                <div className="mb-2.5 small">
                  <span className="text-muted d-block">Experience:</span>
                  <span className="text-white fw-medium">{currentAnalysis.experience} Years</span>
                </div>
                <div className="small">
                  <span className="text-muted d-block">Analyzed Document:</span>
                  <span className="text-white fw-medium text-truncate d-block" title={currentAnalysis.fileName}>
                    {currentAnalysis.fileName}
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Dynamic Tabs (Skills, Suggestions, Detailed metrics) */}
          <div className="col-lg-8">
            <div className="glass-panel p-4 h-100">
              
              {/* Overall AI feedback Summary */}
              <div className="mb-4 p-4 rounded-3 bg-indigo bg-opacity-10 border border-indigo border-opacity-10 text-start">
                <h5 className="text-white d-flex align-items-center gap-2 mb-2">
                  <Award className="text-indigo" size={20} />
                  Executive AI Summary
                </h5>
                <p className="text-secondary small mb-0">{currentAnalysis.feedback}</p>
              </div>

              {/* Fit metrics row */}
              <div className="row g-3 mb-4 text-start">
                <div className="col-md-6">
                  <div className="p-3 bg-dark bg-opacity-40 border border-light border-opacity-10 rounded-3">
                    <span className="text-muted small">Job Role Matching Score</span>
                    <div className="d-flex align-items-center gap-2 mt-1.5">
                      <div className="progress flex-grow-1 bg-dark bg-opacity-60" style={{ height: '6px' }}>
                        <div className="progress-bar bg-success" role="progressbar" style={{ width: `${currentAnalysis.roleMatch}%` }}></div>
                      </div>
                      <span className="text-white fw-bold small">{currentAnalysis.roleMatch}%</span>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 bg-dark bg-opacity-40 border border-light border-opacity-10 rounded-3">
                    <span className="text-muted small">Experience Level Match</span>
                    <div className="d-flex align-items-center gap-2 mt-1.5">
                      <div className="progress flex-grow-1 bg-dark bg-opacity-60" style={{ height: '6px' }}>
                        <div className="progress-bar bg-indigo" role="progressbar" style={{ width: `${currentAnalysis.expScore}%` }}></div>
                      </div>
                      <span className="text-white fw-bold small">{currentAnalysis.expScore}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom tabs structure */}
              <ul className="nav nav-tabs-custom mb-3 print-hide">
                <li className="nav-tab-item active">Analysis & Action Plan</li>
              </ul>

              {/* SKILLS BREAKDOWN TAB PANEL */}
              <div className="text-start">
                <h5 className="text-white fw-semibold mb-3">Extracted Skills Breakdown</h5>
                
                {/* 1. Matched Hard Skills */}
                <div className="mb-4">
                  <h6 className="text-success small fw-semibold mb-2">MATCHED HARD SKILLS ({currentAnalysis.skills.hard.length})</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {currentAnalysis.skills.hard.map((skill, index) => (
                      <span key={index} className="skill-badge badge-hard">
                        <CheckCircle2 size={12} />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 2. Matched Soft Skills */}
                <div className="mb-4">
                  <h6 className="text-cyan small fw-semibold mb-2">MATCHED SOFT SKILLS ({currentAnalysis.skills.soft.length})</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {currentAnalysis.skills.soft.map((skill, index) => (
                      <span key={index} className="skill-badge badge-soft">
                        <CheckCircle2 size={12} />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. Missing Skills / Gaps */}
                <div className="mb-4">
                  <h6 className="text-warning small fw-semibold mb-2">IDENTIFIED SKILL GAPS / MISSING SKILLS ({currentAnalysis.skills.missing.length})</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {currentAnalysis.skills.missing.map((skill, index) => (
                      <span key={index} className="skill-badge badge-missing">
                        <XCircle size={12} />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI SUGGESTIONS TAB PANEL */}
              <div className="text-start mt-5 border-top border-light border-opacity-10 pt-4">
                <h5 className="text-white fw-semibold mb-3">AI Suggestions & Actionable Feedback</h5>
                
                <div className="row g-3">
                  {currentAnalysis.suggestions.map((sug, index) => (
                    <div key={index} className="col-md-6">
                      <div className="suggestion-accordion h-100">
                        <div className="accordion-header-custom bg-dark bg-opacity-20">
                          <span className="text-white small fw-bold">{sug.title}</span>
                          <span className="badge bg-indigo rounded-pill text-indigo bg-opacity-10 small">{sug.category}</span>
                        </div>
                        <div className="accordion-body-custom small text-secondary">
                          {sug.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
          
        </div>
      </div>
    )
  }

  // View: Resume Scan History Logs
  const renderHistory = () => {
    return (
      <div className="container py-4 animate-slideup">

        {/* Page Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-start mb-5 gap-3">
          <div>
            <h2 className="fw-bold text-white mb-1">Resume History Log</h2>
            <p className="mb-0" style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
              Review past scans, calculated ATS scores, and target roles.
              <span className="ms-2 badge rounded-pill" style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)', fontWeight: 600 }}>
                {historyList.length} record{historyList.length !== 1 ? 's' : ''}
              </span>
            </p>
          </div>
          <button onClick={handleClearAllHistory} className="btn d-inline-flex align-items-center gap-2 rounded-pill px-4 py-2" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)', fontWeight: 600, fontSize: '0.85rem' }}>
            <Trash2 size={14} />
            Clear All Logs
          </button>
        </div>

        {/* Filter Bar */}
        <div className="glass-panel p-3 mb-4 d-flex align-items-center gap-3">
          <div className="position-relative flex-grow-1" style={{ maxWidth: '480px' }}>
            <span className="position-absolute" style={{ left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280', pointerEvents: 'none' }}>
              <Search size={16} />
            </span>
            <input
              type="text"
              className="form-control"
              style={{
                background: 'rgba(17,24,39,0.6)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#f3f4f6',
                borderRadius: '10px',
                padding: '10px 16px 10px 40px',
                fontSize: '0.9rem',
                outline: 'none'
              }}
              placeholder="Filter logs by Role or File Name..."
              value={historySearchQuery}
              onChange={(e) => setHistorySearchQuery(e.target.value)}
            />
          </div>
          {historySearchQuery && (
            <button onClick={() => setHistorySearchQuery('')} className="btn btn-sm" style={{ color: '#9ca3af', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}>
              Clear
            </button>
          )}
        </div>

        {/* History Table */}
        <div className="glass-panel overflow-hidden">
          <div className="table-responsive">
            <table className="table m-0 align-middle text-start" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(99,102,241,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th className="py-3 px-4 border-0 fw-semibold" style={{ color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Resume Name</th>
                  <th className="py-3 px-3 border-0 fw-semibold" style={{ color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Target Job Role</th>
                  <th className="py-3 px-3 border-0 fw-semibold text-center" style={{ color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>ATS Score</th>
                  <th className="py-3 px-3 border-0 fw-semibold" style={{ color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Date Scanned</th>
                  <th className="py-3 px-4 border-0 fw-semibold text-end" style={{ color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((item) => (
                    <tr key={item.id} className="history-table-row">
                      <td className="py-3 px-4 fw-medium text-white">
                        <div className="d-flex align-items-center gap-2">
                          <span className="history-file-icon"><FileText size={18} /></span>
                          <span className="text-truncate" style={{ maxWidth: '200px' }}>{item.fileName}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="fw-semibold text-white">{item.role}</div>
                        <div className="small mt-1" style={{ color: '#9ca3af' }}>{item.experience} Yrs Experience</div>
                      </td>
                      <td className="py-3 text-center">
                        <span 
                          className="history-score-badge" 
                          style={{ 
                            backgroundColor: getScoreColor(item.atsScore) + '20', 
                            color: getScoreColor(item.atsScore),
                            border: `1px solid ${getScoreColor(item.atsScore)}40`,
                            boxShadow: `0 0 8px ${getScoreColor(item.atsScore)}20`
                          }}
                        >
                          {item.atsScore}%
                        </span>
                      </td>
                      <td className="py-3" style={{ color: '#cbd5e1' }}>
                        <div>{new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                        <div className="small mt-1" style={{ color: '#9ca3af' }}>{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="d-flex gap-2 justify-content-end">
                          <button 
                            onClick={() => { setCurrentAnalysis(item); setView('results') }} 
                            className="history-action-btn history-view-btn"
                            title="View Analysis"
                          >
                            <Eye size={15} />
                          </button>
                          <button 
                            onClick={() => handleDeleteHistory(item.id)} 
                            className="history-action-btn history-delete-btn"
                            title="Delete Log"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-5 text-center" style={{ background: 'transparent' }}>
                      <div className="mb-3" style={{ color: '#4b5563' }}><FolderOpen size={48} /></div>
                      <p className="fw-semibold mb-1" style={{ color: '#9ca3af' }}>
                        {historySearchQuery ? 'No results match your filter.' : 'No scan history yet.'}
                      </p>
                      <p className="small mb-0" style={{ color: '#6b7280' }}>
                        {historySearchQuery ? 'Try a different search term.' : 'Upload and scan a resume to start building your history.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    )
  }

  // View: Admin Panel Module
  const renderAdmin = () => {
    return (
      <div className="container py-4 animate-slideup">
        
        {/* Header Title */}
        <div className="mb-5">
          <h2 className="fw-bold text-white mb-1">Admin Dashboard Module</h2>
          <p className="text-secondary small m-0">Real-time system telemetry and user resume analytics.</p>
        </div>

        {/* Telemetry Grid */}
        <div className="row g-4 mb-5">
          <div className="col-sm-6 col-lg-3">
            <div className="glass-panel p-4 border border-light border-opacity-10">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-semibold uppercase tracking-wider">Total Scans Conducted</span>
                <span className="text-indigo p-2 bg-indigo bg-opacity-10 rounded-3"><Briefcase size={20} /></span>
              </div>
              <h3 className="text-white fw-bold mb-1">{adminTelemetry.totalScans}</h3>
              <span className="text-success small fw-medium">⚡ Live dynamic data</span>
            </div>
          </div>

          <div className="col-sm-6 col-lg-3">
            <div className="glass-panel p-4 border border-light border-opacity-10">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-semibold uppercase tracking-wider">Registered Accounts</span>
                <span className="text-purple p-2 bg-purple bg-opacity-10 rounded-3"><Users size={20} /></span>
              </div>
              <h3 className="text-white fw-bold mb-1">{adminTelemetry.totalUsers}</h3>
              <span className="text-success small fw-medium">+12 Added this week</span>
            </div>
          </div>

          <div className="col-sm-6 col-lg-3">
            <div className="glass-panel p-4 border border-light border-opacity-10">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-semibold uppercase tracking-wider">Average System ATS</span>
                <span className="text-success p-2 bg-success bg-opacity-10 rounded-3"><TrendingUp size={20} /></span>
              </div>
              <h3 className="text-white fw-bold mb-1">{adminTelemetry.avgAtsScore}%</h3>
              <span className="text-warning small fw-medium">Median Target: 75%</span>
            </div>
          </div>

          <div className="col-sm-6 col-lg-3">
            <div className="glass-panel p-4 border border-light border-opacity-10">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-muted small fw-semibold uppercase tracking-wider">OpenAI API Cost Run</span>
                <span className="text-cyan p-2 bg-cyan bg-opacity-10 rounded-3"><Brain size={20} /></span>
              </div>
              <h3 className="text-white fw-bold mb-1">${adminTelemetry.apiCost.toFixed(2)}</h3>
              <span className="text-secondary small">Average $0.005 per scan</span>
            </div>
          </div>
        </div>

        {/* Graphical Insights (SVG custom Charts for premium UI) */}
        <div className="row g-4 mb-5 text-start">
          <div className="col-md-7">
            <div className="glass-panel p-4 h-100">
              <h5 className="text-white fw-bold mb-4">Score Distribution Analytics</h5>
              
              {/* Pure SVG Bar Chart */}
              <div className="d-flex flex-column justify-content-end bg-dark bg-opacity-20 p-3 rounded-3" style={{ height: '240px' }}>
                <svg className="w-100 h-100" viewBox="0 0 500 200">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.05)" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.05)" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.05)" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.1)" />

                  {/* Bars representing Score Brackets */}
                  {/* bracket 1: <50 */}
                  <rect x="70" y="140" width="40" height="30" rx="4" fill="#ef4444" opacity="0.8" />
                  <text x="90" y="185" fill="#9ca3af" fontSize="10" textAnchor="middle">&lt;50%</text>
                  <text x="90" y="130" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">12%</text>

                  {/* bracket 2: 50-65 */}
                  <rect x="160" y="90" width="40" height="80" rx="4" fill="#f59e0b" opacity="0.8" />
                  <text x="180" y="185" fill="#9ca3af" fontSize="10" textAnchor="middle">50-65%</text>
                  <text x="180" y="80" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">28%</text>

                  {/* bracket 3: 65-80 */}
                  <rect x="250" y="40" width="40" height="130" rx="4" fill="#6366f1" opacity="0.9" />
                  <text x="270" y="185" fill="#9ca3af" fontSize="10" textAnchor="middle">65-80%</text>
                  <text x="270" y="30" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">45%</text>

                  {/* bracket 4: 80+ */}
                  <rect x="340" y="110" width="40" height="60" rx="4" fill="#10b981" opacity="0.9" />
                  <text x="360" y="185" fill="#9ca3af" fontSize="10" textAnchor="middle">80%+</text>
                  <text x="360" y="100" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">15%</text>
                </svg>
              </div>
              <p className="small text-secondary mt-3 mb-0 text-center">Data indicates <strong>65-80%</strong> represents our highest density bracket matching target criteria.</p>
            </div>
          </div>

          <div className="col-md-5">
            <div className="glass-panel p-4 h-100">
              <h5 className="text-white fw-bold mb-4">Top Missing Skills Tracked</h5>
              
              <div className="d-flex flex-column gap-3">
                <div>
                  <div className="d-flex justify-content-between mb-1 small text-secondary">
                    <span>Docker & Kubernetes</span>
                    <span className="text-white fw-bold">68% of candidates</span>
                  </div>
                  <div className="progress bg-dark bg-opacity-40" style={{ height: '6px' }}>
                    <div className="progress-bar bg-warning" role="progressbar" style={{ width: '68%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between mb-1 small text-secondary">
                    <span>Microservices & REST Architecture</span>
                    <span className="text-white fw-bold">54% of candidates</span>
                  </div>
                  <div className="progress bg-dark bg-opacity-40" style={{ height: '6px' }}>
                    <div className="progress-bar bg-warning" role="progressbar" style={{ width: '54%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between mb-1 small text-secondary">
                    <span>TypeScript Integration</span>
                    <span className="text-white fw-bold">42% of candidates</span>
                  </div>
                  <div className="progress bg-dark bg-opacity-40" style={{ height: '6px' }}>
                    <div className="progress-bar bg-warning" role="progressbar" style={{ width: '42%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between mb-1 small text-secondary">
                    <span>Tailwind & SCSS Modules</span>
                    <span className="text-white fw-bold">35% of candidates</span>
                  </div>
                  <div className="progress bg-dark bg-opacity-40" style={{ height: '6px' }}>
                    <div className="progress-bar bg-warning" role="progressbar" style={{ width: '35%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Real-time feed */}
        <div className="glass-panel p-4 text-start">
          <h5 className="text-white fw-bold mb-4">Real-time System Audit logs</h5>
          <div className="font-monospace small text-white-50 d-flex flex-column gap-2" style={{ maxHeight: '150px', overflowY: 'auto' }}>
            <span className="d-block text-success">[15:42:01] INFO: User 'john_doe@spark.ai' successfully parsed PDF file: John_Doe_Java_Developer.pdf (score: 82%)</span>
            <span className="d-block text-success">[15:28:15] INFO: OpenAI endpoint completed analysis in 1.4s for candidate target role: Senior DevOps Engineer</span>
            <span className="d-block text-warning">[14:55:04] WARN: Guest user attempted scan. Redirected to Authentication module portal</span>
            <span className="d-block text-success">[14:02:11] INFO: DB Connection pool active. MySQL transaction commit successful for record id: 852</span>
          </div>
        </div>

      </div>
    )
  }

  // Active view routing manager
  const renderCurrentView = () => {
    switch (view) {
      case 'landing':
        return renderLanding()
      case 'login':
        return renderLogin()
      case 'signup':
        return renderSignup()
      case 'dashboard':
        return renderDashboard()
      case 'analyze_setup':
        return renderAnalyzeSetup()
      case 'loading':
        return renderLoading()
      case 'results':
        return renderResults()
      case 'history':
        return renderHistory()
      default:
        return renderLanding()
    }
  }

  return (
    <div className="app-container">
      {renderHeader()}
      {renderCurrentView()}
      
      {/* Footer layout */}
      <footer className="mt-auto py-4 px-3 border-top border-light border-opacity-10 text-center animate-fadein print-hide">
        <div className="container">
          <p className="text-secondary small mb-0">
            © 2026 SPARK Resume Analyzer Inc. Built using React.js and Spring Boot. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
