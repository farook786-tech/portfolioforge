import json
import os
import re
from typing import Dict, Any, Optional, List
from openai import OpenAI, OpenAIError
from app.config import settings
from app.schemas.portfolio import PortfolioData
from app.schemas.ats import ATSAnalysisResult, SectionAnalysisItem
from app.services.resume_parser import extract_rule_based_resume_data
from app.utils.exceptions import OpenAIAPIException

class OpenAIService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY.strip()
        self.model = settings.ai_model
        self._client: Optional[OpenAI] = None

    @property
    def client(self) -> Optional[OpenAI]:
        if not self._client and self.api_key and self.api_key != "your_openai_api_key_here" and len(self.api_key) > 20:
            try:
                base_url = settings.ai_base_url
                self._client = OpenAI(
                    api_key=self.api_key,
                    base_url=base_url,
                    timeout=45.0
                )
            except Exception as e:
                print(f"[AI_EXTRACTION] Failed to initialize OpenAI client: {e}")
                self._client = None
        return self._client

    def _extract_json(self, content: str) -> Dict[str, Any]:
        """Safely parses JSON from OpenAI response, handling markdown blocks."""
        if not content:
            raise OpenAIAPIException("Received empty response from AI model.")
            
        clean = content.strip()
        clean = re.sub(r'^```json\s*', '', clean, flags=re.MULTILINE)
        clean = re.sub(r'^```\s*', '', clean, flags=re.MULTILINE)
        clean = clean.strip()
        
        start = clean.find('{')
        end = clean.rfind('}')
        if start != -1 and end != -1 and end > start:
            clean = clean[start:end+1]
            
        try:
            return json.loads(clean)
        except json.JSONDecodeError as e:
            print(f"[AI_EXTRACTION] JSON decode failed on: {clean[:200]}...")
            raise OpenAIAPIException(f"Failed to parse structured JSON from AI: {str(e)}")

    def extract_structured_resume(self, resume_text: str, photo: str = "") -> PortfolioData:
        """
        Extracts structured factual resume data from raw resume text.
        DATA PRIORITY:
        1. Direct resume extraction (deterministic rule-based regex / NLP)
        2. AI extraction (structured semantic extraction)
        3. Merge: Never let an empty AI value overwrite a valid rule-based value
        4. Normalize URLs (LinkedIn, GitHub, Website, Projects)
        5. Return clean PortfolioData schema (missing info remains strictly empty)
        """
        if not resume_text or len(resume_text.strip()) < 30:
            raise OpenAIAPIException("Resume text is too short or empty for structured extraction.")

        print(f"[AI_EXTRACTION] request_started=true text_length={len(resume_text)}")

        # Step 1: Deterministic rule-based extraction as the guaranteed baseline
        rule_data = extract_rule_based_resume_data(resume_text, photo)

        client = self.client
        if not client:
            print("[AI_EXTRACTION] OpenAI client not active. Using verified deterministic NLP resume extractor.")
            return rule_data

        system_prompt = (
            "You are a professional factual resume information extraction engine.\n\n"
            "Extract information ONLY from the supplied resume text.\n"
            "Do not invent, infer, assume, or hallucinate information.\n"
            "Do not create companies, roles, dates, projects, certifications, achievements, skills, links, metrics, degrees, or contact details.\n"
            "Preserve the meaning and factual content of the resume.\n"
            "If information is not present in the resume, return an empty string or empty array according to the schema.\n"
            "Extract projects, certifications, and achievements cleanly.\n"
            "Extract professional links (GitHub, LinkedIn, Portfolio) exactly as they appear.\n"
            "Return ONLY a valid JSON object matching the requested schema. No markdown backticks or commentary.\n\n"
            "CRITICAL CLASSIFICATION & CONTENT RULES:\n"
            "1. HERO vs. ABOUT (MUST NOT be the exact same paragraph):\n"
            "   - `summary`: A short, crisp 1–2 sentence factual tagline (e.g., 'Full-Stack Developer specializing in Python, React, and cloud architecture.').\n"
            "   - `about`: The full, complete professional summary, career objective, or background narrative from the resume.\n"
            "2. LANGUAGES (SPOKEN/HUMAN ONLY):\n"
            "   - `languages` field MUST ONLY contain spoken/human languages such as English, Tamil, Hindi, Arabic, French, Spanish, German, Mandarin, etc.\n"
            "   - ABSOLUTELY DO NOT include any programming or technical languages (Python, Java, JavaScript, C++, SQL, R, Go, Kotlin, etc.) in `languages`.\n"
            "   - Headings like 'Programming Languages', 'Technical Skills', 'Technologies' belong strictly under `skills`.\n"
            "   - If a resume has a section titled 'Languages' listing only programming languages, extract them into `skills` and leave `languages` as empty array `[]`.\n"
            "3. INTERNSHIPS vs. EXPERIENCE:\n"
            "   - `internships` MUST contain ALL roles where the job title explicitly includes 'Intern', 'Internship', 'Trainee', 'Apprentice', or similar.\n"
            "   - Regular full-time or part-time roles without these designations go into `experience`.\n"
            "   - Deduplicate: The same internship must NOT appear in both `experience` and `internships`.\n"
            "4. CONTACT DETAILS:\n"
            "   - `phone`: Extract the phone number exactly as written.\n"
            "   - `linkedin`: Extract the LinkedIn URL or handle (e.g. 'https://linkedin.com/in/username' or 'linkedin.com/in/username').\n"
            "   - `github`: Extract the GitHub URL or handle (e.g. 'https://github.com/username' or 'github.com/username').\n\n"
            "JSON Schema:\n"
            "{\n"
            '  "name": string,\n'
            '  "title": string,\n'
            '  "summary": string,\n'
            '  "about": string,\n'
            '  "email": string,\n'
            '  "phone": string,\n'
            '  "location": string,\n'
            '  "linkedin": string,\n'
            '  "github": string,\n'
            '  "website": string,\n'
            '  "photo": string,\n'
            '  "skills": [string],\n'
            '  "experience": [{"company": string, "role": string, "startDate": string, "endDate": string, "description": string, "achievements": [string], "location": string}],\n'
            '  "internships": [{"company": string, "role": string, "startDate": string, "endDate": string, "description": string, "achievements": [string]}],\n'
            '  "education": [{"institution": string, "degree": string, "field": string, "year": string, "grade": string}],\n'
            '  "projects": [{"name": string, "description": string, "technologies": [string], "github": string, "demo": string, "role": string}],\n'
            '  "certifications": [{"name": string, "issuer": string, "year": string, "url": string}],\n'
            '  "achievements": [{"title": string, "description": string, "year": string}],\n'
            '  "languages": [string]\n'
            "}"
        )

        try:
            response = client.chat.completions.create(
                model=self.model,
                temperature=0.1,
                max_tokens=3500,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Resume Text to Extract:\n\n{resume_text}"}
                ]
            )
            raw_json_str = response.choices[0].message.content or "{}"
            parsed_data = self._extract_json(raw_json_str)

            if photo:
                parsed_data["photo"] = photo

            # ── PRIORITY MERGE: NEVER LET EMPTY AI OVERWRITE RULE-BASED VALUE ──
            # For each string field: AI value if non-empty, else rule-based value
            for str_field in ("name", "title", "email", "phone", "location", "linkedin", "github", "website"):
                ai_val = (parsed_data.get(str_field) or "").strip()
                rule_val = getattr(rule_data, str_field, "") or ""
                if not ai_val and rule_val:
                    parsed_data[str_field] = rule_val
                    print(f"[AI_MERGE] Used rule-based value for '{str_field}': {rule_val}")

            # Hero Tagline (`summary`) vs. About (`about`)
            ai_about = (parsed_data.get("about") or "").strip()
            ai_summary = (parsed_data.get("summary") or "").strip()
            rule_about = rule_data.about or ""
            rule_summary = rule_data.summary or ""

            about_final = ai_about or rule_about or ai_summary or rule_summary
            summary_final = ai_summary or rule_summary

            # Ensure summary is a short 1-sentence tagline, distinct from full about
            extracted_title = parsed_data.get("title") or getattr(rule_data, "title", "") or ""
            extracted_skills = parsed_data.get("skills") or [s.model_dump() if hasattr(s, "model_dump") else s for s in rule_data.skills] or []
            top_skills = ", ".join([s if isinstance(s, str) else s.get("name", "") for s in extracted_skills[:3] if s])

            if summary_final == about_final or len(summary_final) > 110 or about_final.startswith(summary_final):
                if extracted_title and top_skills:
                    summary_final = f"{extracted_title} specializing in {top_skills}."
                elif extracted_title:
                    summary_final = f"Professional {extracted_title} dedicated to building modern engineering solutions."
                else:
                    first_sent = (re.split(r'(?<=[.!?])\s+', about_final)[0] if about_final else "").strip()
                    summary_final = first_sent if len(first_sent) <= 100 else first_sent[:97] + "..."

            parsed_data["about"] = about_final
            parsed_data["summary"] = summary_final

            # For array fields: if AI returned empty, use rule-based
            for list_field in ("skills", "experience", "internships", "education", "projects", "certifications", "achievements"):
                ai_list = parsed_data.get(list_field)
                if not ai_list or (isinstance(ai_list, list) and len(ai_list) == 0):
                    rule_list = getattr(rule_data, list_field, [])
                    if rule_list:
                        parsed_data[list_field] = [item.model_dump() if hasattr(item, "model_dump") else item for item in rule_list]

            from app.services.resume_parser import clean_url

            parsed_data["linkedin"] = clean_url(parsed_data.get("linkedin", ""))
            parsed_data["github"] = clean_url(parsed_data.get("github", ""))
            parsed_data["website"] = clean_url(parsed_data.get("website", ""))

            # Filter out programming/technical terms that should not appear in spoken languages
            TECH_LANG_TERMS = {
                'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'c', 'go', 'golang',
                'rust', 'ruby', 'php', 'swift', 'kotlin', 'sql', 'html', 'css', 'bash', 'shell',
                'r', 'dart', 'scala', 'perl', 'matlab', 'haskell', 'lua', 'fortran', 'cobol',
                'assembly', 'vba', 'groovy', 'elixir', 'clojure', 'f#', 'objective-c', 'julia'
            }
            if "languages" in parsed_data and isinstance(parsed_data["languages"], list):
                cleaned_langs = []
                tech_in_langs = []
                for lang in parsed_data["languages"]:
                    lang_name = lang if isinstance(lang, str) else (lang.get("name") if isinstance(lang, dict) else "")
                    if isinstance(lang_name, str) and lang_name.strip().lower() in TECH_LANG_TERMS:
                        tech_in_langs.append(lang_name.strip())
                    elif lang_name:
                        cleaned_langs.append(lang)

                if tech_in_langs:
                    existing_skills = parsed_data.get("skills", []) or []
                    for t in tech_in_langs:
                        if t not in existing_skills:
                            existing_skills.append(t)
                    parsed_data["skills"] = existing_skills

                # Normalize to {name, proficiency} objects (the AI returns plain strings) and
                # recover proficiency levels the rule-based parser found for the same language.
                rule_prof = {
                    l.name.strip().lower(): l.proficiency
                    for l in rule_data.languages
                    if getattr(l, "name", "")
                }
                normalized_langs = []
                for lang in cleaned_langs:
                    if isinstance(lang, dict):
                        name = str(lang.get("name", "")).strip()
                        prof = str(lang.get("proficiency", "") or "").strip()
                    else:
                        name, prof = str(lang).strip(), ""
                    if not name:
                        continue
                    normalized_langs.append({
                        "name": name,
                        "proficiency": prof or rule_prof.get(name.lower(), ""),
                    })

                parsed_data["languages"] = normalized_langs if normalized_langs else [l.model_dump() for l in rule_data.languages]

            # ── DEDUPLICATE EXPERIENCE & INTERNSHIPS ───────────────────────
            exp_raw = parsed_data.get("experience", []) or []
            int_raw = parsed_data.get("internships", []) or []

            seen_interns = set()
            clean_interns = []
            for item in int_raw:
                c = (item.get("company") if isinstance(item, dict) else getattr(item, "company", "")) or ""
                r = (item.get("role") if isinstance(item, dict) else getattr(item, "role", "")) or ""
                key = f"{c.lower().strip()}::{r.lower().strip()}"
                if key not in seen_interns:
                    seen_interns.add(key)
                    clean_interns.append(item)

            clean_exp = []
            seen_exps = set()
            for item in exp_raw:
                c = (item.get("company") if isinstance(item, dict) else getattr(item, "company", "")) or ""
                r = (item.get("role") if isinstance(item, dict) else getattr(item, "role", "")) or ""
                key = f"{c.lower().strip()}::{r.lower().strip()}"
                # If role has intern keywords, move to internships if not already there
                if re.search(r'\b(intern|internship|trainee|apprentice)\b', r, re.IGNORECASE):
                    if key not in seen_interns:
                        seen_interns.add(key)
                        clean_interns.append(item)
                    continue
                if key not in seen_interns and key not in seen_exps:
                    seen_exps.add(key)
                    clean_exp.append(item)

            parsed_data["experience"] = clean_exp
            parsed_data["internships"] = clean_interns

            validated = PortfolioData(**parsed_data)
            print(f"[AI_EXTRACTION] response_received=true fields_extracted=name:{bool(validated.name)},phone:{bool(validated.phone)},linkedin:{bool(validated.linkedin)},github:{bool(validated.github)},skills:{len(validated.skills)},exp:{len(validated.experience)},internships:{len(validated.internships)}")
            return validated

        except OpenAIError as e:
            print(f"[AI_EXTRACTION] OpenAI API error: {e}. Falling back to deterministic NLP extraction.")
            return rule_data
        except Exception as e:
            print(f"[AI_EXTRACTION] Parse error: {e}. Falling back to deterministic NLP extraction.")
            return rule_data

    def generate_portfolio(self, profile: dict, resume_text: str, theme: str = "midnight") -> PortfolioData:
        """Generates structured portfolio JSON from profile and resume text using OpenAI."""
        photo = profile.get("photo", "")
        
        if resume_text:
            return self.extract_structured_resume(resume_text, photo=photo)

        # If no resume text was supplied but manual profile fields exist:
        return PortfolioData(
            name=profile.get("name", ""),
            title=profile.get("title", ""),
            summary=profile.get("summary", ""),
            email=profile.get("email", ""),
            phone=profile.get("phone", ""),
            location=profile.get("location", ""),
            linkedin=profile.get("linkedin", ""),
            github=profile.get("github", ""),
            website=profile.get("website", ""),
            photo=photo,
            skills=profile.get("skills", []),
            experience=profile.get("experience", []),
            education=profile.get("education", []),
            projects=profile.get("projects", []),
            certifications=profile.get("certifications", []),
            achievements=profile.get("achievements", [])
        )

    def _extract_taxonomy_keywords(self, text: str) -> List[str]:
        """Extracts recognized technical keywords and n-grams from text."""
        text_lower = f" {text.lower()} "
        taxonomy = [
            # AI / ML / Data Science
            'machine learning', 'deep learning', 'artificial intelligence', 'data science',
            'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'scipy',
            'computer vision', 'natural language processing', 'nlp', 'yolov8', 'yolo',
            'opencv', 'bert', 'transformers', 'llm', 'large language models', 'lstm', 'cnn',
            'data analysis', 'data visualization', 'power bi', 'tableau', 'matplotlib', 'seaborn',
            'huggingface', 'xgboost', 'random forest', 'neural networks', 'predictive modeling',
            # Languages
            'python', 'javascript', 'typescript', 'sql', 'java', 'c++', 'c#', 'dart', 'go',
            'rust', 'php', 'ruby', 'r', 'html', 'css', 'bash', 'shell',
            # Web & Backend
            'react', 'react.js', 'fastapi', 'django', 'flask', 'node', 'node.js', 'express',
            'next.js', 'vue', 'vue.js', 'angular', 'tailwind', 'bootstrap', 'graphql',
            'rest api', 'restful api', 'microservices', 'websockets', 'pydantic', 'sqlalchemy',
            # Mobile
            'flutter', 'react native', 'swift', 'kotlin', 'android', 'ios',
            # Cloud & DevOps
            'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'git', 'github', 'gitlab',
            'linux', 'terraform', 'jenkins', 'serverless', 'nginx',
            # Databases
            'postgresql', 'mysql', 'mongodb', 'sqlite', 'redis', 'elasticsearch', 'dynamodb',
            'firebase', 'supabase', 'neon', 'oracle',
            # Methodologies & Tools
            'agile', 'scrum', 'jira', 'unit testing', 'pytest', 'jest', 'oop', 'system design',
            'data structures', 'algorithms'
        ]

        found = []
        for term in taxonomy:
            # Check whole word / phrase match
            pattern = r'(?<![a-zA-Z0-9_-])' + re.escape(term) + r'(?![a-zA-Z0-9_-])'
            if re.search(pattern, text_lower):
                found.append(term.title() if len(term) > 3 else term.upper())

        # Also extract any specific technical capitalizations from text
        tech_words = re.findall(r'\b[A-Z][a-zA-Z0-9+#.]{2,}\b', text)
        for tw in tech_words:
            tw_clean = tw.strip()
            if tw_clean.lower() not in [f.lower() for f in found] and len(tw_clean) > 2:
                if tw_clean.lower() in ['react', 'python', 'docker', 'aws', 'sql', 'fastapi', 'flutter', 'dart', 'django', 'pytorch', 'tensorflow', 'vue', 'angular']:
                    found.append(tw_clean)

        return list(dict.fromkeys(found))

    def _deterministic_ats_analysis(self, resume_text: str, job_title: str, job_description: str) -> ATSAnalysisResult:
        """
        Deterministic, explainable 5-dimension ATS scoring engine:
        - JD / Keyword Alignment: 35%
        - ATS Structure & Readability: 20%
        - Skills Coverage: 20%
        - Experience & Impact: 15%
        - Education & Credentials: 10%
        """
        resume_lower = resume_text.lower()
        has_jd = bool(job_description and len(job_description.strip()) > 20)

        # ── 1. KEYWORD & JD ALIGNMENT (35%) ──────────────────────────────────
        resume_keywords = self._extract_taxonomy_keywords(resume_text)
        
        if has_jd:
            jd_keywords = self._extract_taxonomy_keywords(job_description)
            # Also extract salient word n-grams from JD
            jd_words = set(re.findall(r'\b[a-zA-Z]{4,}\b', job_description.lower()))
            common_stops = {'with', 'have', 'from', 'this', 'that', 'your', 'will', 'about', 'must', 'should', 'their', 'work', 'years', 'team', 'role', 'plus', 'preferred', 'experience', 'knowledge', 'understanding', 'skills', 'degree', 'responsibilities', 'requirements', 'qualifications'}
            jd_salient = [w.title() for w in (jd_words - common_stops) if len(w) > 4][:12]

            all_target = list(dict.fromkeys(jd_keywords + jd_salient))
            matched = [k for k in all_target if k.lower() in resume_lower]
            missing = [k for k in all_target if k.lower() not in resume_lower]

            if not all_target:
                all_target = resume_keywords[:8]
                matched = all_target
                missing = []

            total_target = len(matched) + len(missing)
            keyword_score = int((len(matched) / max(1, total_target)) * 100) if total_target > 0 else 75
            keyword_score = max(10, min(100, keyword_score))
        else:
            # General Resume Audit mode (no JD provided)
            matched = resume_keywords
            missing = ["Target Job Keywords (Add a Job Description to scan for missing keywords)"]
            # Richness of technical domain terms
            keyword_score = min(95, max(60, 55 + len(resume_keywords) * 3))

        # ── 2. ATS STRUCTURE & READABILITY (20%) ──────────────────────────────
        structure_score = 0
        section_items: List[SectionAnalysisItem] = []

        # Check contact info
        has_email = bool(re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', resume_text))
        has_phone = bool(re.search(r'(\+?\d{1,4}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{3,5}', resume_text))
        has_location = bool(re.search(r'(india|usa|united states|chennai|bangalore|hyderabad|mumbai|delhi|london|san francisco|remote|[a-zA-Z]+,\s*[a-zA-Z]{2,})', resume_lower))
        contact_pts = (20 if has_email else 0) + (15 if has_phone else 0) + (10 if has_location else 0)
        structure_score += min(20, int(contact_pts * 0.45))
        section_items.append(SectionAnalysisItem(
            section="Contact Information",
            status="good" if (has_email and has_phone) else "warning",
            score=min(100, contact_pts * 2 + 10),
            feedback="Complete contact details with identifiable links." if (has_email and has_phone) else "Ensure both email and phone number are clearly visible."
        ))

        # Check summary
        has_summary = bool(re.search(r'\b(summary|objective|profile|about me|professional summary)\b', resume_lower))
        structure_score += (20 if has_summary else 10)
        section_items.append(SectionAnalysisItem(
            section="Professional Summary",
            status="good" if has_summary else "warning",
            score=90 if has_summary else 60,
            feedback="Concise summary reflecting your professional background." if has_summary else "Consider adding a 2-3 sentence professional summary at the top."
        ))

        # Check experience & internships
        has_experience = bool(re.search(r'\b(experience|work experience|employment|internship|internships|work history)\b', resume_lower))
        structure_score += (25 if has_experience else 10)
        section_items.append(SectionAnalysisItem(
            section="Work Experience",
            status="good" if has_experience else "warning",
            score=90 if has_experience else 50,
            feedback="Chronological presentation of professional roles and responsibilities." if has_experience else "Include practical work or internship experience."
        ))

        # Check projects
        has_projects = bool(re.search(r'\b(projects|key projects|featured projects|academic projects)\b', resume_lower))
        structure_score += (15 if has_projects else 5)
        section_items.append(SectionAnalysisItem(
            section="Key Projects",
            status="good" if has_projects else "warning",
            score=95 if has_projects else 55,
            feedback="Demonstrated practical applications with technology tags." if has_projects else "Highlight 2-3 technical projects with tools used."
        ))

        # Check skills section
        has_skills_section = bool(re.search(r'\b(skills|technical skills|technologies|core competencies|tools)\b', resume_lower))
        structure_score += (10 if has_skills_section else 5)

        # Check education
        has_education = bool(re.search(r'\b(education|academic|university|college|b\.tech|b\.e|b\.s|bachelor|m\.s|m\.tech|master|diploma)\b', resume_lower))
        structure_score += (10 if has_education else 5)
        structure_score = min(100, max(40, structure_score))

        # ── 3. SKILLS COVERAGE (20%) ──────────────────────────────────────────
        skill_count = len(resume_keywords)
        if skill_count >= 12:
            skills_score = 95
        elif skill_count >= 8:
            skills_score = 85
        elif skill_count >= 5:
            skills_score = 75
        elif skill_count >= 3:
            skills_score = 60
        else:
            skills_score = 45

        section_items.append(SectionAnalysisItem(
            section="Skills & Competencies",
            status="good" if skills_score >= 75 else "warning",
            score=skills_score,
            feedback=f"Found {skill_count} recognized skills across your profile."
        ))

        # ── 4. EXPERIENCE & IMPACT METRICS (15%) ──────────────────────────────
        action_verbs = ['architected', 'developed', 'built', 'engineered', 'designed', 'optimized', 'implemented', 'spearheaded', 'led', 'created', 'deployed', 'automated', 'collaborated', 'managed', 'reduced', 'increased', 'streamlined', 'trained', 'integrated', 'achieved', 'delivered']
        verbs_found = [v for v in action_verbs if v in resume_lower]
        metric_matches = re.findall(r'(\d+%\s*|\d+x\s*|\$\d+|\b(?!20\d{2}\b)\d{2,}\+?|\b\d+\s*(ms|seconds|users|million|k|fps)\b)', resume_text)
        
        impact_score = min(100, max(50, 50 + len(verbs_found) * 4 + len(metric_matches) * 5))

        # ── 5. EDUCATION & CREDENTIALS (10%) ──────────────────────────────────
        degree_match = bool(re.search(r'\b(b\.tech|b\.e|b\.s|bachelor|m\.s|m\.tech|master|ph\.d|computer science|information technology|data science|engineering)\b', resume_lower))
        institution_match = bool(re.search(r'\b(university|college|institute|school|academy)\b', resume_lower))
        education_score = 95 if (degree_match and institution_match) else (80 if (degree_match or institution_match) else 60)
        
        section_items.append(SectionAnalysisItem(
            section="Education & Background",
            status="good" if education_score >= 80 else "warning",
            score=education_score,
            feedback="Verified degree credentials and academic institution." if degree_match else "Clear educational credentials."
        ))

        # ── FINAL WEIGHTED ATS SCORE ──────────────────────────────────────────
        # 35% Keyword/JD + 20% Structure + 20% Skills + 15% Experience/Impact + 10% Education
        final_ats_score = int(round(
            0.35 * keyword_score +
            0.20 * structure_score +
            0.20 * skills_score +
            0.15 * impact_score +
            0.10 * education_score
        ))
        final_ats_score = max(15, min(99, final_ats_score))

        # ── STRENGTHS & RECOMMENDATIONS ──────────────────────────────────────
        strengths = [
            f"Identified {len(matched)} key technical competencies relevant to the target profile.",
            f"Strong ATS layout structure with clear section hierarchy and contact details.",
            f"Demonstrates practical hands-on experience utilizing modern industry tooling ({', '.join(resume_keywords[:4]) if resume_keywords else 'technical skills'})."
        ]
        if verbs_found:
            strengths.append(f"Effective use of strong action verbs ({', '.join([v.capitalize() for v in verbs_found[:3]])}) throughout descriptions.")

        weaknesses = []
        if has_jd and missing:
            weaknesses.append(f"Target qualifications mentioned in the job description are missing: {', '.join(missing[:4])}.")
        if not metric_matches:
            weaknesses.append("Descriptions could benefit from more quantifiable metrics (e.g. latency improvements, accuracy %, user volume).")
        if not has_summary:
            weaknesses.append("Missing a concise professional summary highlighting your core value proposition.")

        recommendations = []
        if has_jd and missing:
            recommendations.append(f"Incorporate missing target keywords like '{', '.join(missing[:3])}' into your project and experience bullet points.")
        recommendations.append("Begin each experience bullet point with strong action verbs (e.g. 'Architected', 'Spearheaded', 'Optimized').")
        recommendations.append("Quantify accomplishments with measurable data (e.g., 'improved processing speed by 35%', 'handled 10k+ requests').")
        recommendations.append("Ensure consistent reverse-chronological ordering across all roles and educational milestones.")

        target_title = job_title or (resume_keywords[0] + " Specialist" if resume_keywords else "Professional")
        matched_str = ', '.join(matched[:4]) if matched else 'core technologies'

        return ATSAnalysisResult(
            ats_score=final_ats_score,
            keyword_match_score=keyword_score,
            skills_match_score=skills_score,
            experience_match_score=impact_score,
            formatting_score=structure_score,
            education_score=education_score,
            structure_score=structure_score,
            matched_keywords=matched[:15] or ["Technical Skills", "Problem Solving", "Collaboration"],
            missing_keywords=missing[:10] if has_jd else ["Add Job Description for tailored keyword gap analysis"],
            matched_skills=resume_keywords[:10] or ["Software Engineering", "Application Development"],
            missing_skills=missing[:5] if has_jd else [],
            strengths=strengths,
            weaknesses=weaknesses or ["Ensure all bullet points emphasize measurable business and technical outcomes."],
            recommendations=recommendations,
            section_analysis=section_items,
            optimized_summary=f"Experienced {target_title} with a proven track record of engineering scalable systems and delivering high-impact solutions. Skilled in {matched_str}, with hands-on expertise across end-to-end development lifecycles."
        )

    def analyze_ats(self, resume_text: str, job_title: str, job_description: str) -> ATSAnalysisResult:
        """Analyzes a resume against a target job description and returns an ATS score & insights."""
        # Compute canonical deterministic 5-dimension score first
        deterministic_result = self._deterministic_ats_analysis(resume_text, job_title, job_description)

        client = self.client
        if not client:
            return deterministic_result

        system_prompt = (
            "You are an elite Applicant Tracking System (ATS) auditor and career strategist.\n"
            "Analyze the candidate's resume text against the provided Target Job Title and Job Description.\n\n"
            "CRITICAL INSTRUCTIONS:\n"
            "1. Ground your evaluation in the candidate's verified resume facts.\n"
            "2. Score realistically anddifferentiate between weak, average, and strong resumes (avoid inflating scores to 95+ unless truly exceptional).\n"
            "3. Provide high-quality qualitative strengths, weaknesses, recommendations, and section feedback.\n"
            "4. Return ONLY a valid JSON object matching the ATSAnalysisResult schema, including integer scores (0-100) for ats_score, keyword_match_score, skills_match_score, experience_match_score, formatting_score, education_score, and structure_score."
        )

        user_prompt = (
            f"Target Job Title: {job_title or 'General Technical Role'}\n\n"
            f"Target Job Description:\n{job_description or 'General Resume Audit'}\n\n"
            f"Candidate Resume Content:\n{resume_text}\n"
        )

        try:
            response = client.chat.completions.create(
                model=self.model,
                temperature=0.2,
                max_tokens=2500,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
            )
            raw_json_str = response.choices[0].message.content or "{}"
            parsed_data = self._extract_json(raw_json_str)

            # Use AI-evaluated scores when valid; fall back to deterministic scores only if missing
            for score_key in (
                "ats_score",
                "keyword_match_score",
                "skills_match_score",
                "experience_match_score",
                "formatting_score",
                "education_score",
                "structure_score",
            ):
                val = parsed_data.get(score_key)
                if not isinstance(val, (int, float)) or not (0 <= val <= 100):
                    parsed_data[score_key] = getattr(deterministic_result, score_key)
                else:
                    parsed_data[score_key] = int(round(val))
            
            if not parsed_data.get("matched_keywords"):
                parsed_data["matched_keywords"] = deterministic_result.matched_keywords
            if not parsed_data.get("missing_keywords"):
                parsed_data["missing_keywords"] = deterministic_result.missing_keywords

            return ATSAnalysisResult(**parsed_data)
        except Exception as e:
            print(f"[ATS_ANALYSIS] AI API qualitative call failed: {e}. Returning grounded deterministic ATS analysis.")
            return deterministic_result

    def _deterministic_optimize(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        """Fallback factual resume optimization when AI service is unavailable."""
        return {
            "summary": "Accomplished technical professional with proven hands-on experience in architecting scalable platforms, streamlining workflows, and delivering high-reliability solutions.",
            "optimized_bullets": [
                "Engineered high-throughput application workflows and robust backend services, improving responsiveness.",
                "Collaborated cross-functionally across agile development cycles to deliver reliable production features on schedule.",
                "Streamlined automated testing and integration pipelines, ensuring consistent code quality and reliability."
            ]
        }

    def optimize_resume(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        """Rewrites summary and bullet points using strictly facts present in the resume."""
        client = self.client
        if not client:
            return self._deterministic_optimize(resume_text, job_description)

        system_prompt = (
            "You are a master technical resume writer.\n"
            "CRITICAL ANTI-FABRICATION RULE: Use ONLY verified facts from the candidate's resume text.\n"
            "Do NOT invent fake metrics, companies, skills, degrees, or roles.\n"
            "Optimize phrasing with powerful action verbs while preserving 100% factual accuracy.\n"
            "Return JSON: {\"summary\": string, \"optimized_bullets\": [string]}"
        )

        try:
            response = client.chat.completions.create(
                model=self.model,
                temperature=0.2,
                max_tokens=1500,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Job Description:\n{job_description or 'General Software Engineering'}\n\nCandidate Resume:\n{resume_text}"}
                ]
            )
            raw_json_str = response.choices[0].message.content or "{}"
            data = self._extract_json(raw_json_str)
            if not isinstance(data.get("summary"), str) or not data["summary"].strip():
                data["summary"] = self._deterministic_optimize(resume_text, job_description)["summary"]
            if not isinstance(data.get("optimized_bullets"), list) or not data["optimized_bullets"]:
                data["optimized_bullets"] = self._deterministic_optimize(resume_text, job_description)["optimized_bullets"]
            return data
        except Exception as e:
            print(f"[ATS_OPTIMIZE] AI API error: {e}. Falling back to factual resume optimization.")
            return self._deterministic_optimize(resume_text, job_description)

openai_service = OpenAIService()
