"""
Curated skills dictionary used by extraction.py (spaCy PhraseMatcher).

This is DATA, not logic — keeping it in its own file means you can grow it
over time without touching the extraction code itself.

Covers multiple career fields so the platform isn't limited to CS/tech roles:
  - Computer Science / Software Engineering
  - Design (graphic, UX/UI, product)
  - Marketing & Communication
  - Economics / Finance / Business
  - Teaching / Education
  - Engineering (mechanical, electrical, civil, industrial)
  - Architecture & Construction

Organize by category for your own sanity when adding new entries later.
Keep everything lowercase; PhraseMatcher is configured with attr="LOWER"
in extraction.py, so casing here doesn't matter for matching, but lowercase
keeps the list consistent and avoids accidental duplicates.

NOTE ON SCORING: skill_similarity() in scoring.py only counts skills that
appear in BOTH the CV and job offer. Adding many unrelated-field skills here
does not penalize a candidate — it only ever helps the matcher recognize
more vocabulary, regardless of which field the job offer is in.
"""

# ============================================================
# COMPUTER SCIENCE / SOFTWARE ENGINEERING
# ============================================================

PROGRAMMING_LANGUAGES = [
    "python", "java", "javascript", "typescript", "c", "c++", "c#",
    "php", "ruby", "go", "rust", "kotlin", "swift", "scala", "r",
    "matlab", "perl", "dart", "sql", "plsql", "bash", "shell scripting",
]

WEB_FRONTEND = [
    "react", "vue", "angular", "next.js", "nuxt.js", "svelte",
    "html", "css", "sass", "tailwind", "tailwind css", "bootstrap",
    "jquery", "webpack", "vite", "redux",
]

WEB_BACKEND = [
    "fastapi", "flask", "django", "node.js", "express", "express.js",
    "spring", "spring boot", "laravel", "symfony", ".net", "asp.net",
    "ruby on rails", "nestjs",
]

DATABASES = [
    "postgresql", "mysql", "sqlite", "mongodb", "redis", "oracle",
    "sql server", "mariadb", "cassandra", "dynamodb", "elasticsearch",
    "firebase", "supabase",
]

DATA_ML_AI = [
    "machine learning", "deep learning", "natural language processing", "nlp",
    "computer vision", "scikit-learn", "tensorflow", "pytorch", "keras",
    "pandas", "numpy", "spacy", "nltk", "opencv", "hugging face",
    "data analysis", "data visualization", "matplotlib", "seaborn",
    "power bi", "tableau", "etl", "data warehousing", "olap",
    "big data", "spark", "hadoop", "airflow",
]

DEVOPS_CLOUD = [
    "docker", "kubernetes", "jenkins", "git", "github", "gitlab",
    "ci/cd", "aws", "azure", "gcp", "google cloud", "terraform",
    "ansible", "linux", "nginx", "apache", "vagrant", "helm",
]

MOBILE = [
    "android", "ios", "flutter", "react native", "swiftui", "jetpack compose",
]

TESTING_QA = [
    "selenium", "junit", "pytest", "cypress", "jest", "postman",
    "istqb", "unit testing", "integration testing", "test automation",
]

PROJECT_METHODOLOGY = [
    "agile", "scrum", "kanban", "jira", "uml", "design patterns",
    "rest api", "graphql", "microservices", "soap", "mvc",
]

CYBERSECURITY = [
    "penetration testing", "network security", "cryptography", "owasp",
    "firewall configuration", "siem", "vulnerability assessment", "iso 27001",
]

# ============================================================
# DESIGN (graphic, UX/UI, product)
# ============================================================

DESIGN_TOOLS = [
    "adobe photoshop", "adobe illustrator", "adobe indesign", "adobe xd",
    "figma", "sketch", "canva", "after effects", "premiere pro",
    "blender", "cinema 4d", "procreate", "coreldraw",
]

DESIGN_SKILLS = [
    "typography", "branding", "brand identity", "color theory", "print design",
    "ui design", "ux design", "ux research", "wireframing", "prototyping",
    "user research", "usability testing", "interaction design",
    "graphic design", "illustration", "logo design", "packaging design",
    "motion graphics", "video editing", "photo editing", "3d modeling",
    "design systems", "responsive design",
]

# ============================================================
# MARKETING & COMMUNICATION
# ============================================================

MARKETING_SKILLS = [
    "seo", "sem", "google ads", "google analytics", "facebook ads",
    "social media marketing", "content marketing", "email marketing",
    "marketing strategy", "brand management", "market research",
    "copywriting", "content creation", "influencer marketing",
    "growth hacking", "crm", "hubspot", "mailchimp", "salesforce",
    "public relations", "media planning", "campaign management",
    "a/b testing", "conversion rate optimization",
]

# ============================================================
# ECONOMICS / FINANCE / BUSINESS
# ============================================================

FINANCE_ECONOMICS = [
    "financial analysis", "financial modeling", "accounting", "bookkeeping",
    "budgeting", "forecasting", "valuation", "risk management",
    "investment analysis", "portfolio management", "auditing", "taxation",
    "ifrs", "gaap", "excel", "vba", "bloomberg terminal", "quickbooks",
    "sap", "erp", "econometrics", "macroeconomics", "microeconomics",
    "business analysis", "business strategy", "supply chain management",
    "procurement", "negotiation", "stakeholder management",
]

# ============================================================
# TEACHING / EDUCATION
# ============================================================

TEACHING_SKILLS = [
    "curriculum design", "lesson planning", "classroom management",
    "instructional design", "e-learning", "pedagogy", "differentiated instruction",
    "student assessment", "educational technology", "moodle", "google classroom",
    "tutoring", "special education", "early childhood education",
    "tefl", "tesol", "academic advising", "training and development",
]

# ============================================================
# ENGINEERING (mechanical, electrical, civil, industrial)
# ============================================================

ENGINEERING_TOOLS = [
    "autocad", "solidworks", "catia", "ansys", "matlab simulink",
    "revit", "plc programming", "labview", "fusion 360", "creo",
]

ENGINEERING_SKILLS = [
    "mechanical design", "structural analysis", "thermodynamics",
    "fluid mechanics", "circuit design", "embedded systems", "plc",
    "control systems", "robotics", "manufacturing processes",
    "quality control", "six sigma", "lean manufacturing", "cad",
    "cnc machining", "electrical wiring", "power systems",
    "renewable energy systems", "hvac", "industrial automation",
    "process engineering", "product development",
]

# ============================================================
# ARCHITECTURE & CONSTRUCTION
# ============================================================

ARCHITECTURE_SKILLS = [
    "architectural design", "building information modeling", "bim",
    "urban planning", "construction management", "site planning",
    "sketchup", "rhino", "grasshopper", "lumion", "v-ray",
    "sustainable design", "landscape architecture", "interior design",
    "construction documentation", "building codes", "cost estimation",
    "project scheduling", "land surveying",
]

# ============================================================
# CROSS-FIELD / SOFT SKILLS
# ============================================================

PROJECT_TOOLS = [
    "excel", "powerpoint", "word", "notion", "trello", "asana",
    "slack", "microsoft project", "google workspace",
]

SOFT_SKILLS = [
    "project management", "team leadership", "communication",
    "problem solving", "critical thinking", "time management",
    "presentation skills", "client relations", "cross-functional collaboration",
]

# ============================================================
# FINAL EXPORT — flattened, de-duplicated list used by PhraseMatcher
# ============================================================

SKILLS_DB = sorted(set(
    PROGRAMMING_LANGUAGES
    + WEB_FRONTEND
    + WEB_BACKEND
    + DATABASES
    + DATA_ML_AI
    + DEVOPS_CLOUD
    + MOBILE
    + TESTING_QA
    + PROJECT_METHODOLOGY
    + CYBERSECURITY
    + DESIGN_TOOLS
    + DESIGN_SKILLS
    + MARKETING_SKILLS
    + FINANCE_ECONOMICS
    + TEACHING_SKILLS
    + ENGINEERING_TOOLS
    + ENGINEERING_SKILLS
    + ARCHITECTURE_SKILLS
    + PROJECT_TOOLS
    + SOFT_SKILLS
))