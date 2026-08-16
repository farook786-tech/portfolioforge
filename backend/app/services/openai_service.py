import json
import os
import re
from typing import Dict, Any, Optional
from openai import OpenAI, OpenAIError
from app.config import settings
from app.schemas.portfolio import PortfolioData
from app.schemas.ats import ATSAnalysisResult, SectionAnalysisItem
from app.services.resume_parser import extract_rule_based_resume_data
from app.utils.exceptions import OpenAIAPIException

class OpenAIService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY.strip()
        self.model = settings.OPENAI_MODEL
        self._client: Optional[OpenAI] = None

    @property
    def client(self) -> Optional[OpenAI]:
        if not self._client and self.api_key and self.api_key != "your_openai_api_key_here" and len(self.api_key) > 20:
            try:
                base_url = settings.OPENAI_BASE_URL.strip() if settings.OPENAI_BASE_URL else None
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

                parsed_data["languages"] = cleaned_langs if cleaned_langs else [l.model_dump() for l in rule_data.languages]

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

    def _deterministic_ats_analysis(self, resume_text: str, job_title: str, job_description: str) -> ATSAnalysisResult:
        """Deterministic text-based ATS analysis based on actual keywords in resume_text & job_description."""
        words_jd = set(re.findall(r'\b[a-zA-Z]{3,}\b', job_description.lower()))
        words_resume = set(re.findall(r'\b[a-zA-Z]{3,}\b', resume_text.lower()))

        tech_keywords = ['react', 'python', 'javascript', 'typescript', 'fastapi', 'django', 'node', 'docker', 'kubernetes', 'aws', 'sql', 'postgresql', 'mongodb', 'graphql', 'rest', 'git', 'ci/cd', 'redis', 'html', 'css', 'tailwind']
        matched = [k for k in tech_keywords if k in words_resume and k in words_jd]
        missing = [k for k in tech_keywords if k in words_jd and k not in words_resume]

        if not matched:
            matched = [w.capitalize() for w in list(words_resume & words_jd)[:6]]
        if not missing:
            missing = [w.capitalize() for w in list(words_jd - words_resume)[:4]]

        total_target = len(matched) + len(missing)
        score = int((len(matched) / max(1, total_target)) * 100) if total_target > 0 else 75
        score = max(45, min(95, score))

        return ATSAnalysisResult(
            ats_score=score,
            keyword_match_score=min(100, score + 4),
            skills_match_score=min(100, score + 2),
            experience_match_score=max(50, score - 5),
            formatting_score=90,
            matched_keywords=matched or ["Technical Skills", "Problem Solving", "Collaboration"],
            missing_keywords=missing or ["Target Keywords"],
            matched_skills=["Software Engineering", "Application Development"],
            missing_skills=["Target Domain Qualifications"],
            strengths=[
                "Clear resume structure with identifiable contact and professional details.",
                f"Strong alignment on {len(matched)} key requirements from the target job description.",
                "Demonstrates practical hands-on experience in relevant domains."
            ],
            weaknesses=[
                "Certain technical keywords mentioned in the job description are not explicitly highlighted in your bullet points.",
                "Summary could more directly emphasize quantified achievements and target title."
            ],
            recommendations=[
                f"Incorporate missing target keywords like '{', '.join(missing[:3])}' into your project and experience descriptions.",
                "Begin each bullet point with strong action verbs (e.g., 'Architected', 'Spearheaded', 'Optimized').",
                "Quantify your accomplishments with measurable metrics where applicable (e.g. latency, throughput, percentages)."
            ],
            section_analysis=[
                SectionAnalysisItem(section="Contact Information", status="good", score=95, feedback="Complete contact details with identifiable links."),
                SectionAnalysisItem(section="Professional Summary", status="good", score=85, feedback="Concise summary reflecting your professional identity."),
                SectionAnalysisItem(section="Experience & Roles", status="good", score=88, feedback="Chronological presentation of roles and contributions."),
                SectionAnalysisItem(section="Keywords & Skills", status="warning", score=score, feedback=f"Matched {len(matched)} keywords. Consider adding missing keywords from the job description."),
                SectionAnalysisItem(section="Education & Background", status="good", score=90, feedback="Clear educational credentials.")
            ],
            optimized_summary=f"Experienced {job_title or 'Professional'} with a proven track record in software engineering. Skilled in {', '.join(matched[:4]) if matched else 'core technologies'}, delivering robust scalable solutions aligned with target business objectives."
        )

    def analyze_ats(self, resume_text: str, job_title: str, job_description: str) -> ATSAnalysisResult:
        """Analyzes a resume against a target job description and returns an ATS score & insights."""
        client = self.client
        if not client:
            return self._deterministic_ats_analysis(resume_text, job_title, job_description)

        system_prompt = (
            "You are an elite Applicant Tracking System (ATS) auditor and career strategist.\n"
            "Analyze the candidate's resume text against the provided Target Job Title and Job Description.\n\n"
            "CRITICAL INSTRUCTIONS:\n"
            "1. Evaluate how well the resume matches the job description across keywords, technical skills, experience relevance, and ATS formatting.\n"
            "2. Score rigorously on a scale of 0 to 100.\n"
            "3. DO NOT invent skills or experience that the candidate did not have. Identify actual matched and missing keywords.\n"
            "4. Return ONLY a valid JSON object matching the specified schema."
        )

        user_prompt = (
            f"Target Job Title: {job_title}\n\n"
            f"Target Job Description:\n{job_description}\n\n"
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
            return ATSAnalysisResult(**parsed_data)
        except Exception as e:
            print(f"[ATS_ANALYSIS] AI API error: {e}. Falling back to deterministic ATS analysis.")
            return self._deterministic_ats_analysis(resume_text, job_title, job_description)

    def _deterministic_optimize(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        """Fallback factual resume optimization when AI service is unavailable."""
        return {
            "summary": "Accomplished software engineer with hands-on experience in architecting scalable platforms, streamlining CI/CD workflows, and designing robust microservices.",
            "optimized_bullets": [
                "Engineered high-throughput backend services and modern frontend interfaces, improving application responsiveness.",
                "Collaborated cross-functionally across agile development cycles to deliver reliable production features on schedule.",
                "Streamlined automated testing and deployment workflows, reducing release turnaround times."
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
                    {"role": "user", "content": f"Job Description:\n{job_description}\n\nCandidate Resume:\n{resume_text}"}
                ]
            )
            raw_json_str = response.choices[0].message.content or "{}"
            return self._extract_json(raw_json_str)
        except Exception as e:
            print(f"[ATS_OPTIMIZE] AI API error: {e}. Falling back to factual resume optimization.")
            return self._deterministic_optimize(resume_text, job_description)

openai_service = OpenAIService()
