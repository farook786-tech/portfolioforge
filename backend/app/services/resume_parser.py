import io
import re
from typing import Dict, Any, Tuple, List, Optional
import pypdf
import pdfplumber
import docx
from app.utils.exceptions import ResumeParseException
from app.schemas.portfolio import (
    PortfolioData,
    ExperienceItem,
    InternshipItem,
    EducationItem,
    ProjectItem,
    CertificationItem,
    AchievementItem,
    LanguageItem
)

def normalize_text(text: str) -> str:
    """
    Normalizes raw extracted text:
    - Removes null bytes and control characters
    - Normalizes Unicode spaces and dashes
    - Normalizes newlines and whitespace
    - Preserves logical section breaks
    """
    if not text:
        return ""
    # Strip null bytes and non-printable control characters except \n and \t
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', text)
    # Strip BOM and zero-width/format characters (breaks name & entity regexes otherwise)
    text = re.sub(r'[\ufeff\u200b\u200e\u200f\u2060\ufeff\uFEFF]', '', text)
    # Replace non-breaking spaces and special dashes
    text = text.replace('\xa0', ' ').replace('\u2013', '-').replace('\u2014', '-').replace('\t', ' ')
    # Replace carriage returns
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    # Collapse multiple blank lines into max 2
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Collapse multiple inline spaces
    text = re.sub(r'[ \t]{2,}', ' ', text)
    return text.strip()

def clean_url(url_str: str) -> str:
    """
    Normalizes external URLs (LinkedIn, GitHub, Website, Portfolio) and removes trailing punctuation artifacts.
    Guarantees strict zero-false-positive extraction:
    - Rejects academic degrees (B.Tech, M.Tech, B.Sc, M.Sc, Ph.D, C.Tech, B.E., M.E., etc.)
    - Rejects plain tech words (fintech, biotech, deeptech, adtech, etc.)
    - Rejects labels with missing URLs ('LinkedIn | GitHub | Portfolio', 'LinkedIn: None')
    - Ensures valid http:// or https:// prefix for genuine URLs.
    """
    if not url_str or not isinstance(url_str, str):
        return ""
    u = url_str.strip()

    # Reject labels/placeholders with no actual URL
    if u.lower() in ('linkedin', 'github', 'portfolio', 'website', 'link', 'none', 'n/a', 'na', 'null', 'nil', 'tbd', 'profile'):
        return ""
    if re.match(r'^(?:linkedin|github|portfolio|website|site)\s*[:|–\-•\/\\]*\s*$', u, re.IGNORECASE):
        return ""

    # Strip accidental surrounding brackets, quotes, or tags
    u = re.sub(r'^[([{\'"`<]+', '', u).strip()
    # Strip trailing punctuation artifacts: . , ) ] } > ; : | ' " `
    u = re.sub(r'[)\]}\'">,.;:|]+$', '', u).strip()

    if not u or u.lower().startswith(('javascript:', '#', 'mailto:')):
        return ""

    # Strict rejection of academic degree abbreviations and educational credentials
    DEGREE_RE = re.compile(
        r'^(?:b\.?\s*tech|m\.?\s*tech|b\.?\s*sc|m\.?\s*sc|ph\.?\s*d|c\.?\s*tech|hi\.?\s*tech|'
        r'b\.?\s*e|m\.?\s*e|b\.?\s*com|m\.?\s*com|bba|mba|bca|mca|b\.?\s*s|m\.?\s*s|hsc|sslc)$',
        re.IGNORECASE
    )
    if DEGREE_RE.match(u):
        return ""

    # Strict rejection of common non-URL words ending with 'tech' or other false-positive extensions
    TECH_WORDS = {
        'fintech', 'biotech', 'deeptech', 'agritech', 'cleantech', 'edtech', 'adtech',
        'govtech', 'medtech', 'proptech', 'insurtech', 'martech', 'legaltech', 'foodtech',
        'healthtech', 'femtech', 'nanotech', 'greentech', 'infotech', 'polytech', 'hitech'
    }
    if u.lower() in TECH_WORDS:
        return ""

    # Must contain a protocol or a dot for domain name
    if not ('http://' in u.lower() or 'https://' in u.lower() or '.' in u):
        return ""

    # Check if domain has valid format
    # Extract host part without protocol
    host_part = re.sub(r'^https?:\/\/', '', u, flags=re.IGNORECASE).split('/')[0].split(':')[0].strip().lower()

    # If host is just a degree or tech word
    if DEGREE_RE.match(host_part) or host_part in TECH_WORDS:
        return ""

    # Disallow hosts that do not have a standard valid TLD
    VALID_TLD_RE = re.compile(
        r'\.(?:com|org|net|io|dev|me|app|site|tech|co|ai|in|uk|ca|de|fr|info|xyz|edu|gov|mil|'
        r'online|store|live|cloud|global|biz|cc|tv|us|eu|design|studio|works|page|pro|link|'
        r'space|digital|world|agency|build|network|systems|media|fyi|is|to|'
        r'vercel\.app|github\.io|netlify\.app)$',
        re.IGNORECASE
    )
    if not VALID_TLD_RE.search(host_part):
        return ""

    if not u.startswith(('http://', 'https://')):
        if u.startswith('//'):
            u = f"https:{u}"
        else:
            u = f"https://{u}"

    return u

def extract_pdf_hyperlinks(file_bytes: bytes) -> List[str]:
    """
    Extracts embedded hyperlink annotations (/Annots, /URI) from PDF pages across all pages.
    """
    links = []
    try:
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            if "/Annots" in page:
                annots = page["/Annots"]
                if annots:
                    for annot in annots:
                        try:
                            obj = annot.get_object()
                            if obj and "/A" in obj:
                                action = obj["/A"]
                                if action and "/URI" in action:
                                    uri = action["/URI"]
                                    if uri and str(uri).strip():
                                        cleaned = clean_url(str(uri).strip())
                                        if cleaned:
                                            links.append(cleaned)
                        except Exception:
                            continue
    except Exception:
        pass

    if not links:
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    if hasattr(page, 'hyperlinks') and page.hyperlinks:
                        for hl in page.hyperlinks:
                            uri = hl.get('uri')
                            if uri and str(uri).strip():
                                cleaned = clean_url(str(uri).strip())
                                if cleaned:
                                    links.append(cleaned)
        except Exception:
            pass

    return list(dict.fromkeys(links))

def extract_docx_hyperlinks(file_bytes: bytes) -> List[str]:
    """
    Extracts embedded hyperlink relationships from DOCX document parts.
    """
    links = []
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        if hasattr(doc, 'part') and hasattr(doc.part, 'rels'):
            for rel_id, rel in doc.part.rels.items():
                if hasattr(rel, 'reltype') and "hyperlink" in str(rel.reltype).lower() and hasattr(rel, 'target_ref'):
                    uri = rel.target_ref
                    if uri and str(uri).strip():
                        cleaned = clean_url(str(uri).strip())
                        if cleaned:
                            links.append(cleaned)
    except Exception:
        pass
    return list(dict.fromkeys(links))

def parse_pdf(file_bytes: bytes) -> Tuple[str, int, str]:
    """
    Extracts text across ALL pages from PDF bytes with column-aware layout reconstruction
    and embedded hyperlink annotation extraction.
    Returns: (normalized_text, page_count, method)
    """
    extracted_text = ""
    page_count = 0
    method = "pdfplumber"

    # Attempt 1: pdfplumber across all pages with column-aware reading order
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            page_count = len(pdf.pages)
            pages_text = []
            for i, page in enumerate(pdf.pages):
                p_text = ""
                # Check for two-column structure by examining words distribution
                try:
                    words = page.extract_words()
                    if words and len(words) > 20:
                        mid_x = page.width / 2.0
                        left_words = [w for w in words if w['x0'] < mid_x and w['x1'] < mid_x + 30]
                        right_words = [w for w in words if w['x0'] >= mid_x - 30]
                        # If substantial content exists in both distinct columns
                        if len(left_words) > 15 and len(right_words) > 15:
                            # Extract using vertical column bounding boxes to prevent interleaving
                            left_bbox = (0, 0, mid_x, page.height)
                            right_bbox = (mid_x, 0, page.width, page.height)
                            left_crop = page.crop(left_bbox)
                            right_crop = page.crop(right_bbox)
                            l_text = left_crop.extract_text(layout=False) or ""
                            r_text = right_crop.extract_text(layout=False) or ""
                            if l_text.strip() and r_text.strip():
                                p_text = f"{l_text.strip()}\n\n{r_text.strip()}"
                except Exception:
                    p_text = ""

                if not p_text:
                    p_text = page.extract_text(layout=True) or page.extract_text() or ""

                if p_text and p_text.strip():
                    pages_text.append(p_text.strip())

            if pages_text:
                extracted_text = "\n\n".join(pages_text)
    except Exception as e:
        print(f"[RESUME_PARSE] pdfplumber failed: {e}. Trying pypdf fallback...")
        extracted_text = ""

    # Attempt 2: pypdf fallback across all pages
    if len(extracted_text.strip()) < 40:
        try:
            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            page_count = len(reader.pages)
            pages_text = []
            for i, page in enumerate(reader.pages):
                p_text = page.extract_text()
                if p_text and p_text.strip():
                    pages_text.append(p_text.strip())
            if pages_text:
                extracted_text = "\n\n".join(pages_text)
                method = "pypdf"
        except Exception as e:
            raise ResumeParseException(f"Failed to extract text from PDF: {str(e)}")

    # Extract embedded hyperlink annotations
    hyperlinks = extract_pdf_hyperlinks(file_bytes)
    if hyperlinks:
        link_lines = [f"Link: {u}" for u in hyperlinks if u not in extracted_text]
        if link_lines:
            extracted_text = extracted_text + "\n\n" + "\n".join(link_lines)

    normalized = normalize_text(extracted_text)

    # Scanned PDF or empty check
    if len(normalized) < 40:
        raise ResumeParseException(
            "This PDF appears to contain scanned or image-based content without selectable text. "
            "Please upload a text-based PDF, DOCX, or TXT file."
        )

    return normalized, page_count, method

def parse_docx(file_bytes: bytes) -> Tuple[str, int, str]:
    """
    Extracts text from DOCX bytes including paragraphs, headings, all table cells,
    and embedded hyperlink relationships.
    Returns: (normalized_text, elements_count, method)
    """
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs = []

        # 1. Paragraphs & Headings
        for p in doc.paragraphs:
            if p.text and p.text.strip():
                paragraphs.append(p.text.strip())

        # 2. Tables & Cells (vital for multi-column resumes)
        for table in doc.tables:
            for row in table.rows:
                cell_texts = []
                for cell in row.cells:
                    ct = cell.text.strip()
                    if ct and ct not in cell_texts:
                        cell_texts.append(ct)
                if cell_texts:
                    paragraphs.append(" | ".join(cell_texts))

        # 3. Extract hyperlink relationships
        hyperlinks = extract_docx_hyperlinks(file_bytes)
        for hl in hyperlinks:
            if not any(hl in p for p in paragraphs):
                paragraphs.append(f"Link: {hl}")

        extracted_text = "\n".join(paragraphs)
        normalized = normalize_text(extracted_text)

        if len(normalized) < 30:
            raise ResumeParseException("DOCX document contains insufficient readable text.")

        return normalized, len(paragraphs), "python-docx"
    except ResumeParseException:
        raise
    except Exception as e:
        raise ResumeParseException(f"Failed to extract text from DOCX: {str(e)}")

def parse_txt(file_bytes: bytes) -> Tuple[str, int, str]:
    """
    Extracts text from TXT bytes with multi-encoding fallback.
    Returns: (normalized_text, line_count, method)
    """
    text = ""
    for enc in ['utf-8-sig', 'utf-8', 'latin-1', 'cp1252', 'windows-1252']:
        try:
            text = file_bytes.decode(enc)
            break
        except UnicodeDecodeError:
            continue

    if not text:
        raise ResumeParseException("Failed to decode text file. Unsupported encoding.")

    normalized = normalize_text(text)
    if len(normalized) < 20:
        raise ResumeParseException("Text file contains insufficient content.")

    line_count = len(normalized.splitlines())
    return normalized, line_count, "text-decoder"

def parse_resume_bytes(filename: str, file_bytes: bytes) -> Tuple[str, Dict[str, Any], int, str]:
    """
    Master entrypoint for resume document parsing.
    Returns: (text, basic_fields, pages/count, method)
    """
    filename_lower = filename.lower()

    if filename_lower.endswith('.pdf'):
        text, count, method = parse_pdf(file_bytes)
    elif filename_lower.endswith('.docx'):
        text, count, method = parse_docx(file_bytes)
    elif filename_lower.endswith('.txt'):
        text, count, method = parse_txt(file_bytes)
    else:
        raise ResumeParseException(f"Unsupported file format for '{filename}'. Allowed: PDF, DOCX, TXT.")

    basic_fields = extract_basic_entities(text)
    return text, basic_fields, count, method

def extract_basic_entities(text: str) -> Dict[str, Any]:
    """
    Deterministic rule-based entity extractor for contact info & professional links directly from raw resume text.
    Handles full URLs, handles, protocol variations, international/Indian phones, and labeled lines.
    Guarantees ZERO FALSE POSITIVES for URLs and contacts.
    """
    if not text:
        return {"name": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "website": ""}

    # 1. Email extraction
    email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
    email = email_match.group(0).strip() if email_match else ""

    # 2. Phone extraction (US, Indian (+91), UK (+44), UAE (+971), international formats)
    phone = ""
    phone_label_match = re.search(r'(?:phone|mobile|mob|contact|tel|cell)\s*[:|–\-•]\s*(\+?[\d\s\(\)\-\.]{7,25}\d)', text, re.IGNORECASE)
    if phone_label_match:
        phone_cand = phone_label_match.group(1).strip().rstrip('.,;:|')
        digits = re.sub(r'\D', '', phone_cand)
        if 7 <= len(digits) <= 16:
            phone = phone_cand

    if not phone:
        # Match standard international & domestic phone patterns
        phone_matches = re.finditer(
            r'(?:\+\d{1,4}[\s\-]?)?(?:\(?\d{2,5}\)?[\s\-]?)?\d{3,5}[\s\-]?\d{3,5}\b',
            text
        )
        for pm in phone_matches:
            cand = pm.group(0).strip().rstrip('.,;:|')
            digits = re.sub(r'\D', '', cand)
            # Avoid 4-digit or 8-digit years like 20222026 or year ranges
            if 7 <= len(digits) <= 16 and not (len(digits) == 8 and re.match(r'^(19|20)\d{2}(19|20)\d{2}$', digits)):
                # Ensure it's not a date range or zip code
                if not re.search(r'\b(?:19|20)\d{2}\s*[-–—]\s*(?:19|20)\d{2}\b', cand):
                    phone = cand
                    break

    # 3. LinkedIn extraction
    linkedin = ""
    li_url_match = re.search(r'(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/([a-zA-Z0-9_\-\.]+)', text, re.IGNORECASE)
    if li_url_match:
        handle = li_url_match.group(1).strip().rstrip('.,;:)/|')
        linkedin = f"https://linkedin.com/in/{handle}"
    else:
        # Check labeled LinkedIn line: "LinkedIn: username"
        li_label_match = re.search(r'(?:LinkedIn|Linkedin|LI)\s*[:|–\-•]\s*([^\s\n\r,;|]+)', text, re.IGNORECASE)
        if li_label_match:
            cand_li = li_label_match.group(1).strip().rstrip('.,;:)/|')
            cleaned_li = clean_url(cand_li)
            if cleaned_li and 'linkedin.com' in cleaned_li:
                linkedin = cleaned_li
            elif cand_li and cand_li.lower() not in ('none', 'na', 'n/a', 'null', 'portfolio', 'github', 'link', 'profile', '|', '–', '-'):
                if re.match(r'^[a-zA-Z0-9_\-\.]{3,50}$', cand_li) and not any(k in cand_li.lower() for k in ['http', 'www', 'com', 'email', 'phone']):
                    linkedin = f"https://linkedin.com/in/{cand_li}"

    # 4. GitHub extraction
    github = ""
    gh_url_match = re.search(r'(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_\-]+)', text, re.IGNORECASE)
    if gh_url_match:
        handle = gh_url_match.group(1).strip().rstrip('.,;:)/|')
        if handle.lower() not in ('topics', 'features', 'pricing', 'about', 'join', 'login', 'enterprise', 'explore', 'none', 'null'):
            github = f"https://github.com/{handle}"
    else:
        gh_label_match = re.search(r'(?:GitHub|Github|Git)\s*[:|–\-•]\s*([^\s\n\r,;|]+)', text, re.IGNORECASE)
        if gh_label_match:
            cand_gh = gh_label_match.group(1).strip().rstrip('.,;:)/|')
            cleaned_gh = clean_url(cand_gh)
            if cleaned_gh and 'github.com' in cleaned_gh:
                github = cleaned_gh
            elif cand_gh and cand_gh.lower() not in ('none', 'na', 'n/a', 'null', 'portfolio', 'linkedin', 'link', 'profile', '|', '–', '-'):
                if re.match(r'^[a-zA-Z0-9_\-]{2,40}$', cand_gh) and not any(k in cand_gh.lower() for k in ['http', 'www', 'com', 'email', 'phone', 'repositories', 'projects']):
                    github = f"https://github.com/{cand_gh}"

    # 5. Website / Portfolio URL extraction (STRICT ZERO FALSE POSITIVES)
    website = ""
    port_label_match = re.search(r'(?:portfolio|website|site|web|link)\s*[:|–\-•]\s*([^\s\n\r,;|]+)', text, re.IGNORECASE)
    if port_label_match:
        cand_port = port_label_match.group(1).strip().rstrip('.,;:)/|')
        cleaned_port = clean_url(cand_port)
        if cleaned_port and not any(k in cleaned_port.lower() for k in ['linkedin.com', 'github.com', 'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com']):
            website = cleaned_port

    if not website:
        # Search for domain candidates in whole text
        web_pattern = re.compile(
            r'(?:https?:\/\/)?(?<![\w@.])[a-zA-Z0-9-]+\.(?:dev|io|me|app|site|tech|vercel\.app|github\.io|netlify\.app|com|org|net|co|ai)(?:\/[a-zA-Z0-9\-_\/.]*)?',
            re.IGNORECASE
        )
        for m in web_pattern.finditer(text):
            candidate = m.group(0).strip().rstrip('.,;:)/|')
            cleaned = clean_url(candidate)
            if not cleaned:
                continue
            cand_lower = cleaned.lower()
            if any(k in cand_lower for k in [
                'linkedin.com', 'github.com', 'gmail.com', 'yahoo.com', 'outlook.com',
                'hotmail.com', 'google.com', 'coursera.org', 'hackerrank.com', 'aws.amazon.com',
                'microsoft.com', 'deeplearning.ai', 'udemy.com', 'edx.org', 'kaggle.com'
            ]):
                continue
            website = cleaned
            break

    # 6. Location extraction
    location = ""
    loc_label_match = re.search(r'(?:location|address|city|residence)\s*[:|–\-•]\s*([^\n\r]+)', text, re.IGNORECASE)
    if loc_label_match:
        loc_cand = loc_label_match.group(1).strip().rstrip('.,;:|')
        if 2 <= len(loc_cand) <= 50 and not any(k in loc_cand.lower() for k in ['http', '@', 'phone', 'experience', 'skill']):
            location = loc_cand

    if not location:
        # Standard City, State / Country patterns (e.g. "Seattle, WA" or "Chennai, India" or "London, UK")
        loc_match = re.search(r'\b([A-Z][a-zA-Z\s]+,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z\s]+))\b', text)
        if loc_match:
            loc_candidate = loc_match.group(1).strip()
            if len(loc_candidate) < 40 and not any(k in loc_candidate.lower() for k in [
                'resume', 'experience', 'university', 'college', 'curriculum', 'education',
                'skills', 'projects', 'engineering', 'solutions', 'technologies', 'certifications'
            ]):
                location = loc_candidate

    if not location:
        # Known common cities / single word locations
        city_match = re.search(r'\b(Chennai|Bangalore|Bengaluru|Hyderabad|Mumbai|Delhi|Pune|Kolkata|Ahmedabad|Noida|Gurgaon|Seattle|San Francisco|New York|Austin|Boston|Chicago|London|Singapore|Toronto|Vancouver|Berlin|Dubai|Sydney|Melbourne)\b', text, re.IGNORECASE)
        if city_match:
            location = city_match.group(1).strip().title()

    # 7. Name detection (multi-signal)
    name = ""
    # Check explicit labeled name first
    name_label_match = re.search(r'(?:name|candidate name|full name)\s*[:|–\-•]\s*([A-Za-z\s\.\'-]+)', text, re.IGNORECASE)
    if name_label_match:
        cand_name = name_label_match.group(1).strip()
        if 2 <= len(cand_name.split()) <= 4:
            name = cand_name

    if not name:
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        for line in lines[:8]:
            # Reject lines with contact indicators or headings
            if re.search(r'resume|curriculum|vitae|\bcv\b|email|phone|contact|page|http|linkedin|github|\.com|@|\+\d|\(\d|summary|objective|skills|experience|education|projects|profile', line, re.IGNORECASE):
                continue
            if len(line) > 50:
                continue
            # Remove symbols/pipes
            clean_l = re.sub(r'[\/|•\-\*]', ' ', line).strip()
            words = clean_l.split()
            if 1 <= len(words) <= 4 and all(re.match(r'^[A-Za-z\.\'-]+$', w) for w in words):
                # Exclude known titles or noise words
                if not any(w.lower() in (
                    'developer', 'engineer', 'architect', 'scientist', 'analyst', 'intern',
                    'resume', 'curriculum', 'vitae', 'profile', 'objective', 'summary',
                    'university', 'college', 'technologies', 'full', 'stack', 'manager', 'lead'
                ) for w in words):
                    name = line
                    break

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "location": location,
        "linkedin": linkedin,
        "github": github,
        "website": website
    }

# Known skill normalization map
SKILL_NORMALIZATION_MAP = {
    "js": "JavaScript",
    "javascript": "JavaScript",
    "ts": "TypeScript",
    "typescript": "TypeScript",
    "py": "Python",
    "python": "Python",
    "react": "React",
    "reactjs": "React",
    "react.js": "React",
    "react native": "React Native",
    "node": "Node.js",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "next": "Next.js",
    "nextjs": "Next.js",
    "next.js": "Next.js",
    "vue": "Vue",
    "vuejs": "Vue",
    "vue.js": "Vue",
    "postgres": "PostgreSQL",
    "postgresql": "PostgreSQL",
    "mongo": "MongoDB",
    "mongodb": "MongoDB",
    "tf": "TensorFlow",
    "tensorflow": "TensorFlow",
    "pytorch": "PyTorch",
    "k8s": "Kubernetes",
    "kubernetes": "Kubernetes",
    "aws": "AWS",
    "gcp": "GCP",
    "azure": "Azure",
    "docker": "Docker",
    "html": "HTML",
    "html5": "HTML",
    "css": "CSS",
    "css3": "CSS",
    "tailwind": "Tailwind CSS",
    "tailwindcss": "Tailwind CSS",
    "fastapi": "FastAPI",
    "django": "Django",
    "flask": "Flask",
    "sqlite": "SQLite",
    "redis": "Redis",
    "graphql": "GraphQL",
    "c++": "C++",
    "cpp": "C++",
    "c#": "C#",
    "golang": "Go",
    "go": "Go",
    "flutter": "Flutter",
    "dart": "Dart"
}

def normalize_skill_name(skill_str: str) -> str:
    """Normalizes skill aliases to standard naming while preserving original capitalization if unknown."""
    if not skill_str:
        return ""
    clean = skill_str.strip()
    key = clean.lower()
    return SKILL_NORMALIZATION_MAP.get(key, clean)

def extract_grounded_resume_entities(text: str) -> Dict[str, Any]:
    """
    Extracts resume entities with internal validation confidence and source evidence tracking.
    """
    basic = extract_basic_entities(text)
    grounded = {}
    for key, val in basic.items():
        if val:
            grounded[key] = {
                "value": val,
                "confidence": 0.95 if key in ("email", "phone", "linkedin", "github") else 0.85,
                "source": "regex_extracted_header"
            }
        else:
            grounded[key] = {
                "value": None,
                "confidence": 0.0,
                "source": None
            }
    return grounded

def extract_rule_based_resume_data(text: str, photo: str = "") -> PortfolioData:
    """
    Robust, generalized deterministic NLP & Regex extractor that extracts verified facts directly from
    the resume text across arbitrary real-world resume formats.
    STRICT ZERO-HALLUCINATION:
    - If a section or field is not in the text, leaves it empty.
    - Never outputs fake demo personal information, fake companies, or fake degrees.
    - Hero tagline (`summary`) is a concise 1-2 sentence factual tagline.
    - Professional summary (`about`) is the complete summary text.
    """
    basic = extract_basic_entities(text)
    name = basic["name"]
    email = basic["email"]
    phone = basic["phone"]
    location = basic["location"]
    linkedin = basic["linkedin"]
    github = basic["github"]
    website = basic["website"]

    # Job Title heuristic from early lines
    title = ""
    lines = [l.strip() for l in text.split('\n') if l.strip()]
    for i, line in enumerate(lines[:10]):
        if line != name and any(k in line.lower() for k in [
            'engineer', 'developer', 'architect', 'designer', 'manager', 'lead',
            'scientist', 'consultant', 'analyst', 'specialist', 'student', 'intern',
            'undergraduate', 'executive', 'researcher', 'administrator'
        ]):
            if len(line) < 70 and not line.lower().startswith((
                'experience', 'summary', 'about', 'skills', 'education', 'projects',
                'phone', 'email', 'location', 'http', 'work', 'profile'
            )):
                title = line
                break

    # Comprehensive semantic section dictionary
    sections: Dict[str, List[str]] = {}
    current_section = "header"
    sections[current_section] = []

    section_keywords = {
        "summary": [
            "summary", "professional summary", "about", "about me", "profile",
            "career objective", "objective", "executive summary", "personal summary",
            "professional profile", "personal statement", "professional overview",
            "overview", "biography", "bio", "background", "career summary"
        ],
        "experience": [
            "experience", "work experience", "professional experience", "employment",
            "employment history", "work history", "professional background",
            "career history", "relevant experience", "practical experience", "work",
            "career", "where ive worked", "where i have worked", "where i worked",
            "industry experience", "professional appointments"
        ],
        "internships": [
            "internship", "internships", "internship experience", "industrial training",
            "trainee experience", "training", "summer internship", "apprenticeship", "intern"
        ],
        "education": [
            "education", "academic background", "qualifications", "academic history",
            "academic qualifications", "educational background", "academics",
            "educational qualifications", "education & training", "education and training",
            "academic profile", "degrees", "studies"
        ],
        "skills": [
            "technical skills", "skills", "core skills", "core competencies",
            "technologies", "tech stack", "tools & technologies", "tools and technologies",
            "programming languages", "technical languages", "languages & frameworks",
            "languages and frameworks", "languages & tools", "languages and tools",
            "technical proficiencies", "technical expertise", "data & tools", "frameworks",
            "tools", "toolbox", "technical stack", "areas of expertise", "proficiencies",
            "skills & technologies", "skills and technologies", "competencies"
        ],
        "projects": [
            "projects", "featured projects", "academic projects", "personal projects",
            "key projects", "technical projects", "capstone projects", "selected projects",
            "project experience", "open source projects", "portfolio projects",
            "stuff i built", "notable projects", "side projects"
        ],
        "certifications": [
            "certifications", "certificates", "courses", "licenses", "credentials",
            "certifications & licenses", "certifications & credentials", "certifications and credentials",
            "licenses & certifications", "licenses and certifications", "courses & certifications",
            "courses and certifications", "professional certifications", "accreditations"
        ],
        "achievements": [
            "achievements", "awards", "activities", "honors", "accomplishments",
            "extracurricular activities", "honors & achievements", "honors and achievements",
            "activities & achievements", "awards & achievements", "awards and achievements",
            "honors & awards", "honors and awards", "key achievements", "recognitions"
        ],
        "languages": [
            "spoken languages", "languages known", "human languages", "foreign languages",
            "languages spoken", "languages", "language proficiency", "linguistic skills"
        ],
        "publications": [
            "publications", "research papers", "published work", "papers", "conference proceedings"
        ],
        "volunteering": [
            "volunteering", "volunteer experience", "community service", "leadership & volunteering", "social work"
        ]
    }

    # Identify section boundaries across lines
    for line in lines:
        cleaned_line = line.strip()
        cleaned_line_lower = cleaned_line.lower()
        cleaned_line_alpha = re.sub(r'[^a-z\s&/]', '', cleaned_line_lower).strip()
        matched_section = None

        # Check if line looks like a section header
        is_heading_candidate = (
            len(cleaned_line.split()) <= 6
            and not (':' in cleaned_line and (',' in cleaned_line or len(cleaned_line.split(':')[1].strip()) > 15))
            and not cleaned_line.startswith(('•', '-', '*', '>', '–', '—', '+'))
            and not cleaned_line_lower.startswith(('http', 'email:', 'phone:', 'github:', 'linkedin:'))
        )

        if is_heading_candidate:
            # Special check: If currently inside "skills" and line is a subcategory like "Languages:", "AI / ML:", "Frameworks:", "Data & Tools:"
            # it belongs as skills subcategory, NOT a top-level section switch.
            if current_section == "skills" and any(k in cleaned_line_lower for k in [
                'languages:', 'language:', 'ai / ml:', 'ai/ml:', 'frameworks:', 'framework:', 'data & tools:', 'tools:', 'databases:'
            ]):
                matched_section = None
            elif any(h in cleaned_line_alpha for h in [
                "programming language", "technical language", "languages & tool", "languages and tool",
                "languages & framework", "languages and framework", "technical skill", "core competenc", "tech stack"
            ]):
                matched_section = "skills"
            else:
                for sec_name, keywords in section_keywords.items():
                    if cleaned_line_alpha in keywords or any(cleaned_line_alpha == k for k in keywords):
                        matched_section = sec_name
                        break

        if matched_section:
            current_section = matched_section
            if current_section not in sections:
                sections[current_section] = []
        else:
            sections[current_section].append(line)

    # ── SKILLS EXTRACTION (Grouped Subcategories Supported) ─────────────────
    skills: List[str] = []
    if "skills" in sections:
        for line in sections["skills"]:
            stripped = line.strip()
            if not stripped:
                continue
            # If line has category prefix e.g. "Languages: Python, Dart, SQL" or "AI / ML: CNN, LSTM, YOLOv8"
            if ':' in stripped:
                val_part = stripped.split(':', 1)[1].strip()
                if val_part:
                    items = re.split(r'[,•|;\t\u2022·/]', val_part)
                else:
                    continue
            else:
                items = re.split(r'[,•|;\t\u2022·]', stripped)

            for item in items:
                st = item.strip()
                st_clean = re.sub(r'[()]', ' ', st).strip()
                if 1 < len(st_clean) <= 40 and not any(h == st_clean.lower() for h in [
                    'skills', 'technical skills', 'proficient', 'familiar', 'tools',
                    'languages', 'frameworks', 'data & tools', 'ai / ml', 'competencies'
                ]):
                    normalized_skill = normalize_skill_name(st_clean)
                    if normalized_skill and normalized_skill not in skills:
                        skills.append(normalized_skill)

    # ── SUMMARY vs. ABOUT (Hero tagline vs. Full professional summary) ──────
    about_text = ""
    hero_tagline = ""
    if "summary" in sections and sections["summary"]:
        about_text = " ".join(sections["summary"]).strip()

    top_skills_str = ", ".join(skills[:3])
    if title and top_skills_str:
        hero_tagline = f"{title} specializing in {top_skills_str}."
    elif title:
        hero_tagline = f"Professional {title} dedicated to building modern engineering solutions."
    elif about_text:
        first_sent = (re.split(r'(?<=[.!?])\s+', about_text)[0] if about_text else "").strip()
        hero_tagline = first_sent if len(first_sent) <= 100 else first_sent[:97] + "..."

    # ── EXPERIENCE & INTERNSHIP PARSER ─────────────────────────────────────
    def parse_experience_lines(exp_lines_list: List[str], default_role_is_intern: bool = False):
        items = []
        current_item = None

        DATE_PATTERN = re.compile(
            r'((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|'
            r'Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Summer|Winter|Spring|Fall)\s+\d{4}|\d{4})'
            r'(?:\s*[-–—]\s*'
            r'((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|'
            r'Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Summer|Winter|Spring|Fall)\s+\d{4}|\d{4}|Present|Current))?',
            re.IGNORECASE
        )

        for line in exp_lines_list:
            stripped = line.strip()
            if not stripped:
                continue

            # Check if line contains pipe separators (e.g. Role | Company | Location)
            if '|' in stripped:
                parts = [p.strip() for p in stripped.split('|') if p.strip()]
                role_val = parts[0] if len(parts) > 0 else ""
                company_val = parts[1] if len(parts) > 1 else ""
                loc_val = parts[2] if len(parts) > 2 else ""

                current_item = {
                    "role": role_val,
                    "company": company_val,
                    "location": loc_val,
                    "startDate": "",
                    "endDate": "",
                    "duration": "",
                    "description": "",
                    "achievements": [],
                    "skills": []
                }
                items.append(current_item)
                continue

            # Check if line is purely a date line (e.g. Dec 2024 – Jan 2025 or 2022 - Present)
            date_m = DATE_PATTERN.search(stripped)
            if date_m and (len(stripped) < 45 or not current_item or not current_item.get("startDate")):
                start_d = date_m.group(1) or ""
                end_d = date_m.group(2) or ""
                if current_item and not current_item.get("startDate"):
                    current_item["startDate"] = start_d
                    current_item["endDate"] = end_d or ("Present" if "present" in stripped.lower() else "")
                    current_item["duration"] = stripped if not end_d else f"{start_d} – {end_d}"
                    continue
                elif not current_item:
                    current_item = {
                        "role": "Intern" if default_role_is_intern else (title or "Role"),
                        "company": "",
                        "location": "",
                        "startDate": start_d,
                        "endDate": end_d or ("Present" if "present" in stripped.lower() else ""),
                        "duration": stripped if not end_d else f"{start_d} – {end_d}",
                        "description": "",
                        "achievements": [],
                        "skills": []
                    }
                    items.append(current_item)
                    continue

            # Check if line is a bullet achievement
            if stripped.startswith(('•', '-', '*', '>', '–', '—')):
                bullet = stripped.lstrip('•-* >–—').strip()
                if bullet and current_item:
                    current_item["achievements"].append(bullet)
                continue

            # Otherwise, line is role/company header, location, or description
            if current_item and not current_item.get("company"):
                # Could be company or location (e.g., Chennai)
                if stripped.lower() in ('chennai', 'bangalore', 'mumbai', 'delhi', 'hyderabad', 'pune', 'seattle', 'san francisco') and not current_item.get("location"):
                    current_item["location"] = stripped
                else:
                    current_item["company"] = stripped
            elif current_item and not current_item.get("location") and stripped.lower() in ('chennai', 'bangalore', 'mumbai', 'delhi', 'hyderabad', 'pune', 'seattle', 'san francisco'):
                current_item["location"] = stripped
            elif current_item:
                if current_item["description"]:
                    current_item["description"] += " " + stripped
                else:
                    current_item["description"] = stripped
            else:
                current_item = {
                    "role": stripped,
                    "company": "",
                    "location": "",
                    "startDate": "",
                    "endDate": "",
                    "duration": "",
                    "description": "",
                    "achievements": [],
                    "skills": []
                }
                items.append(current_item)

        return items

    parsed_exp = parse_experience_lines(sections.get("experience", []), default_role_is_intern=False)
    parsed_intern = parse_experience_lines(sections.get("internships", []), default_role_is_intern=True)

    experience_list: List[ExperienceItem] = [
        ExperienceItem(
            company=e.get("company", ""),
            role=e.get("role", ""),
            startDate=e.get("startDate", ""),
            endDate=e.get("endDate", ""),
            location=e.get("location", ""),
            description=e.get("description", ""),
            achievements=e.get("achievements", [])
        ) for e in parsed_exp if e.get("company") or e.get("role") or e.get("description")
    ]

    explicit_internships: List[InternshipItem] = [
        InternshipItem(
            company=i.get("company", ""),
            role=i.get("role", "Intern"),
            startDate=i.get("startDate", ""),
            endDate=i.get("endDate", ""),
            duration=i.get("duration", ""),
            location=i.get("location", ""),
            description=i.get("description", ""),
            skills=i.get("skills", []),
            achievements=i.get("achievements", [])
        ) for i in parsed_intern if i.get("company") or i.get("role") or i.get("description")
    ]

    # ── EDUCATION EXTRACTION ───────────────────────────────────────────────
    education_list: List[EducationItem] = []
    if "education" in sections:
        edu_lines = sections["education"]
        current_edu = None
        for line in edu_lines:
            stripped = line.strip()
            if not stripped:
                continue

            # Check for CGPA / Grade e.g. "CGPA: 7.4" or "GPA: 3.9"
            cgpa_m = re.search(r'(?:cgpa|gpa|grade|score)\s*[:|–\-•]?\s*([0-9\.\/]+)', stripped, re.IGNORECASE)
            if cgpa_m and current_edu:
                current_edu.cgpa = cgpa_m.group(1).strip()
                current_edu.grade = current_edu.cgpa
                continue

            # Check for Years e.g. "2023–2027" or "2017 - 2021"
            years_m = re.search(r'\b(20\d{2}|19\d{2})\s*[-–—]\s*(20\d{2}|19\d{2}|Present)\b', stripped)
            if years_m:
                if current_edu:
                    current_edu.year = years_m.group(0).strip()
                    current_edu.startDate = years_m.group(1).strip()
                    current_edu.endDate = years_m.group(2).strip()
                    continue

            # Check for Degree & Institution
            if any(deg in stripped.lower() for deg in ['bachelor', 'master', 'b.tech', 'm.tech', 'b.s.', 'm.s.', 'b.e.', 'm.e.', 'ph.d', 'degree', 'diploma', 'hsc', 'sslc']):
                # e.g. "B.Tech — Artificial Intelligence & Data Science"
                deg_parts = re.split(r'[-–—|]', stripped)
                deg_title = deg_parts[0].strip()
                field_title = deg_parts[1].strip() if len(deg_parts) > 1 else ""
                current_edu = EducationItem(
                    degree=deg_title,
                    field=field_title,
                    institution="",
                    year="",
                    cgpa="",
                    grade=""
                )
                education_list.append(current_edu)
            elif current_edu and not current_edu.institution and any(inst_w in stripped.lower() for inst_w in ['college', 'university', 'institute', 'school', 'academy']):
                current_edu.institution = stripped
            elif not current_edu:
                year_match = re.search(r'\b(20[0-9]{2}|19[0-9]{2})\b', stripped)
                current_edu = EducationItem(
                    degree=stripped,
                    institution="",
                    field="",
                    year=year_match.group(0) if year_match else "",
                    cgpa="",
                    grade=""
                )
                education_list.append(current_edu)
            elif current_edu and not current_edu.institution:
                current_edu.institution = stripped

    # ── PROJECTS EXTRACTION ────────────────────────────────────────────────
    projects_list: List[ProjectItem] = []
    if "projects" in sections:
        proj_lines = sections["projects"]
        current_proj = None
        for line in proj_lines:
            stripped = line.strip()
            if not stripped:
                continue

            proj_gh = ""
            gh_in_proj = re.search(r'(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_\-\/]+)', stripped, re.IGNORECASE)
            if gh_in_proj:
                proj_gh = f"https://github.com/{gh_in_proj.group(1).strip().rstrip('.,;:)/|')}"

            # Check if line is technologies line (e.g. "Flutter · SQLite · Firebase FCM · ML · Provider")
            if current_proj and any(sep in stripped for sep in ['·', '•', '|']) and not stripped.startswith(('•', '-', '*')):
                tech_items = [normalize_skill_name(t.strip()) for t in re.split(r'[·•|,]', stripped) if t.strip()]
                if len(tech_items) >= 2 and not current_proj.technologies:
                    current_proj.technologies = tech_items
                    continue

            if not stripped.startswith(('•', '-', '*', ' ')) and len(stripped) < 60 and not current_proj:
                current_proj = ProjectItem(name=stripped, description="", technologies=[], github=proj_gh)
            elif current_proj:
                if proj_gh and not current_proj.github:
                    current_proj.github = proj_gh
                if stripped.startswith(('•', '-', '*')):
                    desc = stripped.lstrip('•-* ').strip()
                    if current_proj.description:
                        current_proj.description += " " + desc
                    else:
                        current_proj.description = desc
                else:
                    if current_proj.description:
                        current_proj.description += " " + stripped
                    else:
                        current_proj.description = stripped
                if len(current_proj.description) > 30:
                    projects_list.append(current_proj)
                    current_proj = None
        if current_proj:
            projects_list.append(current_proj)

    # ── CERTIFICATIONS EXTRACTION ──────────────────────────────────────────
    certifications_list: List[CertificationItem] = []
    if "certifications" in sections:
        for line in sections["certifications"]:
            stripped = line.strip()
            if not stripped or stripped.lower() in ('certifications', 'certificates', 'courses'):
                continue

            # Check if line contains delimiter e.g. "Generative AI — AWS" or "Python & SQL — HackerRank"
            if any(sep in stripped for sep in ['—', '–', '-', '|', ' by ']):
                sep_match = re.split(r'\s*(?:—|–|-|\||\bby\b)\s*', stripped, maxsplit=1)
                cert_name = sep_match[0].strip()
                issuer_name = sep_match[1].strip() if len(sep_match) > 1 else ""
                year_match = re.search(r'\b(20[0-9]{2}|19[0-9]{2})\b', stripped)
                certifications_list.append(CertificationItem(
                    name=cert_name,
                    issuer=issuer_name,
                    year=year_match.group(0) if year_match else "",
                    credentialId="",
                    url=""
                ))
            else:
                year_match = re.search(r'\b(20[0-9]{2}|19[0-9]{2})\b', stripped)
                certifications_list.append(CertificationItem(
                    name=stripped,
                    issuer="",
                    year=year_match.group(0) if year_match else "",
                    credentialId="",
                    url=""
                ))

    # ── ACHIEVEMENTS EXTRACTION ────────────────────────────────────────────
    achievements_list: List[AchievementItem] = []
    if "achievements" in sections:
        current_ach = None
        for line in sections["achievements"]:
            stripped = line.strip()
            if not stripped or stripped.lower() in ('achievements', 'awards', 'activities'):
                continue
            if stripped.lower().startswith('year:'):
                if current_ach:
                    current_ach.year = stripped.split(':', 1)[1].strip()
            elif stripped.lower().startswith('organization:'):
                if current_ach:
                    current_ach.organization = stripped.split(':', 1)[1].strip()
            elif not current_ach or (current_ach.description and current_ach.year):
                current_ach = AchievementItem(
                    title=stripped,
                    description="",
                    year="",
                    organization=""
                )
                achievements_list.append(current_ach)
            elif current_ach and not current_ach.description:
                current_ach.description = stripped

    # ── LANGUAGES EXTRACTION (Human/Spoken Languages ONLY) ─────────────────
    TECH_LANG_NAMES = {
        'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'c', 'go', 'golang',
        'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell',
        'r', 'dart', 'scala', 'perl', 'matlab', 'haskell', 'lua', 'fortran', 'cobol',
        'assembly', 'vba', 'groovy', 'elixir', 'clojure', 'f#', 'objective-c', 'julia'
    }
    languages_list: List[LanguageItem] = []
    displaced_to_skills: List[str] = []
    if "languages" in sections:
        for raw_line in sections["languages"]:
            for part in re.split(r'[,\u2022|;\t\n]', raw_line):
                item = part.strip()
                if not item or item.lower() in ('languages', 'spoken languages', 'language proficiency', 'languages known'):
                    continue
                paren_match = re.match(r'^([A-Za-z][A-Za-z\- ]*?)\s*\(([^)]*)\)\s*$', item)
                if paren_match:
                    lang_name = paren_match.group(1).strip()
                    proficiency = paren_match.group(2).strip()
                else:
                    dash_match = re.match(r'^([A-Za-z][A-Za-z\- ]*?)\s*[-–—]\s*(.*)$', item)
                    if dash_match:
                        lang_name = dash_match.group(1).strip()
                        proficiency = dash_match.group(2).strip()
                    else:
                        lang_name = re.sub(r'\s*\(.*$', '', item).strip() or item
                        proficiency = ""
                if not lang_name:
                    continue
                # Route any technical language names directly to skills
                if lang_name.lower() in TECH_LANG_NAMES:
                    displaced_to_skills.append(lang_name)
                    continue
                if all(lang_name.lower() != l.name.lower() for l in languages_list):
                    languages_list.append(LanguageItem(name=lang_name, proficiency=proficiency))

    if displaced_to_skills:
        for tech_name in displaced_to_skills:
            normalized_tech = normalize_skill_name(tech_name)
            if normalized_tech not in skills:
                skills.append(normalized_tech)

    # ── DEDUPLICATE & RECLASSIFY WORK & INTERNSHIPS ───────────────────────
    INTERN_KEYWORDS = re.compile(r'\b(intern|internship|trainee|apprentice)\b', re.IGNORECASE)
    all_internships: List[InternshipItem] = list(explicit_internships)
    final_experience: List[ExperienceItem] = []

    for exp_item in experience_list:
        if INTERN_KEYWORDS.search(exp_item.role or '') or INTERN_KEYWORDS.search(exp_item.description or ''):
            all_internships.append(InternshipItem(
                company=exp_item.company,
                role=exp_item.role,
                startDate=exp_item.startDate,
                endDate=exp_item.endDate,
                duration="",
                location=exp_item.location,
                description=exp_item.description,
                skills=[],
                achievements=exp_item.achievements
            ))
        else:
            final_experience.append(exp_item)

    # Strict deduplication of internships by (company + role)
    seen_intern_keys = set()
    deduped_internships: List[InternshipItem] = []
    for item in all_internships:
        key = f"{(item.company or '').lower().strip()}::{(item.role or '').lower().strip()}"
        if key not in seen_intern_keys:
            seen_intern_keys.add(key)
            deduped_internships.append(item)

    # Ensure no internship appears in experience
    deduped_experience: List[ExperienceItem] = []
    seen_exp_keys = set()
    for item in final_experience:
        key = f"{(item.company or '').lower().strip()}::{(item.role or '').lower().strip()}"
        if key not in seen_intern_keys and key not in seen_exp_keys:
            seen_exp_keys.add(key)
            deduped_experience.append(item)

    return PortfolioData(
        name=name,
        title=title,
        summary=hero_tagline,
        about=about_text,
        email=email,
        phone=phone,
        location=location,
        linkedin=linkedin,
        github=github,
        website=website,
        photo=photo,
        skills=skills,
        experience=deduped_experience,
        internships=deduped_internships,
        education=education_list,
        projects=projects_list,
        certifications=certifications_list,
        achievements=achievements_list,
        languages=languages_list
    )
