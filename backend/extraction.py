import spacy
import re
from spacy.matcher import PhraseMatcher


nlp = spacy.load("en_core_web_sm") #spacy english language model

#extraction skills
#skil dict
SKILLS_DB= [
    # Programming Languages
    "python", "java", "javascript", "typescript", "c", "c++", "c#", "php",
    "ruby", "go", "rust", "kotlin", "swift", "scala", "r", "matlab", "perl",
    "dart", "shell scripting", "bash",

    # Web Development
    "html", "css", "react", "angular", "vue.js", "next.js", "node.js",
    "express.js", "django", "flask", "fastapi", "spring boot", "asp.net",
    "laravel", "jquery", "bootstrap", "tailwind css", "webpack", "graphql",
    "rest api", "soap",

    # Databases
    "sql", "mysql", "postgresql", "mongodb", "sqlite", "oracle database",
    "redis", "cassandra", "firebase", "dynamodb", "elasticsearch",
    "microsoft sql server",

    # Cloud & DevOps
    "aws", "azure", "google cloud platform", "docker", "kubernetes",
    "terraform", "ansible", "jenkins", "ci/cd", "git", "github", "gitlab",
    "linux", "nginx", "apache", "vagrant", "github actions", "circleci",

    # Data Science & Machine Learning
    "machine learning", "deep learning", "data science", "data analysis",
    "data visualization", "natural language processing", "computer vision",
    "tensorflow", "pytorch", "scikit-learn", "keras", "pandas", "numpy",
    "matplotlib", "seaborn", "opencv", "spacy", "nltk", "big data",
    "data mining", "data warehousing", "etl", "power bi", "tableau",
    "apache spark", "hadoop",

    # Mobile Development
    "android development", "ios development", "react native", "flutter",
    "xamarin",

    # Software Engineering & Tools
    "object-oriented programming", "design patterns", "agile methodology",
    "scrum", "unit testing", "test-driven development", "microservices",
    "api development", "system design", "version control", "jira",
    "confluence", "uml",

    # Networking & Security
    "networking", "cybersecurity", "penetration testing", "tcp/ip",
    "firewall configuration", "vpn", "cryptography", "oauth",

    # Other / Soft Technical Skills
    "project management", "problem solving", "communication",
    "team leadership", "technical writing", "excel", "powerpoint",
    "ui/ux design", "figma", "photoshop",
]

matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
patterns = [nlp.make_doc(skill) for skill in SKILLS_DB]
matcher.add("SKILLS", patterns)

def extract_skills(text: str) -> set:
    doc = nlp(text)
    matches = matcher(doc)
    return {doc[start:end].text.lower() for match_id, start, end in matches}

#extract XP
def extract_experience_years(text: str) -> int | None:
    pattern = r"(\d+)\+?\s*(?:years|ans)\s+(?:of\s+)?experience"
    match = re.search(pattern, text, re.IGNORECASE)
    return int(match.group(1)) if match else None


#extraction education
EDUCATION_LEVELS={
    "phd":5 , "doctorate":5,
    "master":4, "ingenieura":4,
    "bachelor":3,"licence":3
}

def extract_education_level(text:str)->int:
    text=text.lower()
    level=[score for keyword, score in EDUCATION_LEVELS.items() if keyword in text]
    return max(level,default=0)

#general structure
def build_profile(text: str) -> dict:
    return {
    "skills": list(extract_skills(text)),
    "experience_years": extract_experience_years(text),
    "education_level": extract_education_level(text),
    }

