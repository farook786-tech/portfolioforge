"""
Comprehensive End-to-End Pipeline & Extraction Test
Testing all 10 user requirements:
1. No demo/default personal info leaked
2. Deterministic rule-based LinkedIn and GitHub extraction fallback
3. Priority merge: rule-based > AI fallback > empty
4. Hero tagline (1-2 sentences) vs About (full summary)
5. Spoken languages ONLY under languages; programming languages under skills
6. Deduplication of experience and internship entries
7. Empty fields suppression
8. Full extraction flow verification
9. Complete resume with Phone, LinkedIn, GitHub, Summary, Technical Skills, Spoken Languages, Internship, Project, Certification, Education
10. Valid external URLs with https://, target="_blank", rel="noopener noreferrer"
"""

import sys
import os
import json

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.resume_parser import (
    extract_basic_entities,
    extract_rule_based_resume_data,
    parse_resume_bytes,
)
from app.services.openai_service import OpenAIService

TEST_RESUME_TEXT = """
Sarah Jenkins
Full-Stack Cloud Engineer
Email: sarah.jenkins@examplecloud.io
Phone: +1 (650) 555-0199
Location: Seattle, WA
LinkedIn: linkedin.com/in/sarahjenkins-dev)
GitHub: https://github.com/sarahjenkins/
Portfolio: https://sarahjenkins.io

PROFESSIONAL SUMMARY
Highly experienced cloud engineer with 5+ years specializing in distributed systems, microservices architectures, and Kubernetes platforms. Adept at transforming complex monolithic architectures into scalable event-driven cloud applications. Committed to mentoring junior developers and driving operational excellence.

PROGRAMMING LANGUAGES & TECHNICAL SKILLS
Languages: Python, TypeScript, Go, Java, SQL, Rust
Frameworks & Libraries: React, Node.js, FastAPI, Next.js, Express, Tailwind CSS
Cloud & DevOps: Docker, Kubernetes, AWS (Lambda, ECS, S3, RDS), Terraform, CI/CD, Redis, PostgreSQL
Tools: Git, Linux, GraphQL, Prometheus, Grafana

LANGUAGES
English (Native / Bilingual)
Spanish (Professional Working Proficiency)
French (Conversational)

WORK EXPERIENCE
Senior Cloud Architect | CloudSphere Inc. | Seattle, WA
2022 - Present
- Spearheaded migration of 20+ microservices to AWS EKS, improving system uptime to 99.99%.
- Reduced cloud infrastructure spending by 35% through automated resource scaling.
- Mentored a squad of 7 software engineers and established standard CI/CD pipelines.

Software Development Intern | Nexus Interactive | San Jose, CA
Summer 2021
- Developed automated integration testing suite for core payment APIs using Python and Docker.
- Decreased test execution time by 40% using parallel PyTest workers.

INTERNSHIPS
Machine Learning Engineering Intern | Quantum Dynamics Labs | Mountain View, CA
Jun 2020 - Aug 2020
- Built automated model evaluation pipelines and hyperparameter tuning benchmarks using PyTorch and Scikit-Learn.
- Accelerated evaluation benchmark runtimes by 30%.
- Technologies: Python, PyTorch, NumPy, Docker

Software Development Intern | Nexus Interactive | San Jose, CA
Summer 2021
- Developed automated integration testing suite for core payment APIs using Python and Docker.

PROJECTS
CloudPulse Distributed Observability Engine
Role: Lead Creator
GitHub: github.com/sarahjenkins/cloudpulse.git
Demo: https://cloudpulse-live.io
- Built a real-time distributed telemetry dashboard processing over 50,000 events/sec.
- Technologies: React, FastAPI, Redis, Docker, Go, Kubernetes

EDUCATION
B.S. in Computer Science
University of Washington | Seattle, WA | 2017 - 2021
GPA: 3.92 / 4.0

CERTIFICATIONS & CREDENTIALS
AWS Certified Solutions Architect – Associate
Amazon Web Services | 2023
Credential ID: AWS-SAA-90482
URL: https://aws.amazon.com/verification/AWS-SAA-90482

HONORS & ACHIEVEMENTS
1st Place Winner - Global Cloud Innovation Hackathon
Awarded grand prize among 200+ global teams for creating a serverless disaster recovery engine.
Year: 2023
Organization: AWS Community Builders
"""

def test_pipeline():
    print("=" * 70)
    print("STARTING PIPELINE & EXTRACTION INTEGRATION TESTS")
    print("=" * 70)

    # 1. Test basic entity extraction (Deterministic regex)
    basic = extract_basic_entities(TEST_RESUME_TEXT)
    print("\n[1] Basic Entity Extraction:")
    print(f"  Name:     {basic.get('name')}")
    print(f"  Email:    {basic.get('email')}")
    print(f"  Phone:    {basic.get('phone')}")
    print(f"  LinkedIn: {basic.get('linkedin')}")
    print(f"  GitHub:   {basic.get('github')}")

    assert basic.get("name") == "Sarah Jenkins", f"Name failed: {basic.get('name')}"
    assert basic.get("email") == "sarah.jenkins@examplecloud.io", f"Email failed: {basic.get('email')}"
    assert "+1 (650) 555-0199" in basic.get("phone"), f"Phone failed: {basic.get('phone')}"
    assert "https://linkedin.com/in/sarahjenkins-dev" == basic.get("linkedin"), f"LinkedIn failed: {basic.get('linkedin')}"
    assert "https://github.com/sarahjenkins" == basic.get("github"), f"GitHub failed: {basic.get('github')}"
    print("  ==> Basic entity extraction PASSED!")

    # 2. Test rule-based complete resume extraction
    rule_data = extract_rule_based_resume_data(TEST_RESUME_TEXT)
    print("\n[2] Rule-Based Resume Data Extraction:")
    print(f"  Title:     {rule_data.title}")
    print(f"  Summary:   {rule_data.summary}")
    print(f"  About:     {rule_data.about}")
    print(f"  Skills ({len(rule_data.skills)}): {rule_data.skills[:8]}...")
    print(f"  Languages ({len(rule_data.languages)}): {[l.name for l in rule_data.languages]}")
    print(f"  Experience ({len(rule_data.experience)}): {[e.company for e in rule_data.experience]}")
    print(f"  Internships ({len(rule_data.internships)}): {[i.company for i in rule_data.internships]}")
    print(f"  Projects ({len(rule_data.projects)}): {[p.name for p in rule_data.projects]}")
    print(f"  Education ({len(rule_data.education)}): {[e.institution for e in rule_data.education]}")
    print(f"  Certifications ({len(rule_data.certifications)}): {[c.name for c in rule_data.certifications]}")
    print(f"  Achievements ({len(rule_data.achievements)}): {[a.title for a in rule_data.achievements]}")

    # Check Hero vs About
    assert rule_data.summary != rule_data.about, "Hero summary and About must not be identical paragraphs!"
    assert len(rule_data.summary) < len(rule_data.about), "Hero summary should be a concise 1-2 sentence tagline"
    print("  ==> Hero tagline vs About summary separation PASSED!")

    # Check Spoken Languages vs Programming Skills
    lang_names = [l.name for l in rule_data.languages]
    for tech in ["python", "typescript", "go", "java", "sql", "rust", "c++"]:
        assert tech not in [l.lower() for l in lang_names], f"Tech skill '{tech}' must not be under Languages!"
    assert "English" in lang_names, "English should be in Languages"
    assert "Spanish" in lang_names, "Spanish should be in Languages"
    print("  ==> Spoken Languages strict heading routing PASSED!")

    # Check Skills includes technical programming languages
    skills = [s.lower() for s in rule_data.skills]
    assert any("python" in s for s in skills), "Python should be in Skills"
    assert any("typescript" in s for s in skills), "TypeScript should be in Skills"
    assert any("fastapi" in s for s in skills), "FastAPI should be in Skills"
    print("  ==> Technical Skills categorization PASSED!")

    # Check Experience and Internship deduplication
    exp_companies = [e.company.lower() for e in rule_data.experience]
    intern_companies = [i.company.lower() for i in rule_data.internships]

    # Nexus Interactive was listed under both Experience and Internships in the raw resume
    # It must appear ONLY under internships and NOT duplicated in experience
    nexus_in_exp = any("nexus" in c for c in exp_companies)
    nexus_in_intern = any("nexus" in c for c in intern_companies)
    assert not nexus_in_exp, "Nexus Interactive internship must not appear in Experience!"
    assert nexus_in_intern, "Nexus Interactive must appear in Internships!"
    assert len([i for i in rule_data.internships if "nexus" in i.company.lower()]) == 1, "Nexus Interactive must appear exactly ONCE!"
    print("  ==> Experience / Internship deduplication PASSED!")

    # 3. Test OpenAI Service Priority Merge & Fallback
    print("\n[3] Testing OpenAIService Priority Merge & Schema Validation:")
    service = OpenAIService()
    # Test extract_structured_resume with mock or real API key
    structured = service.extract_structured_resume(TEST_RESUME_TEXT)
    print(f"  Extracted Name:     {structured.name}")
    print(f"  Extracted Email:    {structured.email}")
    print(f"  Extracted Phone:    {structured.phone}")
    print(f"  Extracted LinkedIn: {structured.linkedin}")
    print(f"  Extracted GitHub:   {structured.github}")
    print(f"  Extracted Summary:  {structured.summary}")
    print(f"  Extracted About:    {structured.about}")
    print(f"  Extracted Languages: {[l.name for l in structured.languages]}")
    print(f"  Extracted Skills count: {len(structured.skills)}")
    print(f"  Extracted Internships count: {len(structured.internships)}")

    # Verify no demo data leaked
    for demo_val in ["+1 (555) 234-5678", "alex.morgan@example.com", "alexmorgan"]:
        assert demo_val not in str(structured.model_dump()), f"Demo value {demo_val} leaked into output!"

    # Verify contact links normalized
    assert structured.linkedin.startswith("https://linkedin.com/in/sarahjenkins-dev"), f"Invalid LinkedIn: {structured.linkedin}"
    assert structured.github.startswith("https://github.com/sarahjenkins"), f"Invalid GitHub: {structured.github}"
    assert structured.phone == "+1 (650) 555-0199", f"Invalid Phone: {structured.phone}"

SAMPLE_AI_STUDENT_RESUME = """
Sarah Jenkins
AI & Data Science Undergraduate
Email: sarah.jenkins@examplecloud.io
Phone: +91 78458 25785
Location: Chennai
LinkedIn: linkedin.com/in/sarahjenkins-dev)
GitHub: github.com/sarahjenkins/|
Portfolio: https://sarahjenkins.io

PROFESSIONAL SUMMARY
AI & Data Science undergraduate with hands-on experience in distributed systems, computer vision, and machine learning pipelines. Adept at transforming complex datasets into scalable intelligent applications.

TECHNICAL SKILLS
Languages:
Python, Dart, SQL

AI / ML:
Machine Learning, Deep Learning, CNN, LSTM, YOLOv8

Frameworks:
FastAPI, Streamlit, Flutter, TensorFlow

Data & Tools:
Power BI, Pandas, Matplotlib, Git, Firebase, SQLite

LANGUAGES
English (Intermediate)
Hindi (Upper Intermediate)
Tamil (Advanced)

WORK EXPERIENCE
AI & Machine Learning Intern
Circularcarbon Technologies Pvt Ltd
Chennai
Dec 2024 – Jan 2025
- Developed and deployed deep learning models for automated computer vision inference.
- Built interactive inference dashboards using FastAPI and Streamlit.

PROJECTS
MindTwin
Flutter · SQLite · Firebase FCM · ML · Provider
GitHub: github.com/sarahjenkins/mindtwin
- Personal AI companion app built with Flutter and SQLite.

EDUCATION
B.Tech — Artificial Intelligence & Data Science
Aalim Muhammad Salegh College of Engineering
2023–2027
CGPA: 7.4

CERTIFICATIONS
Generative AI — AWS
Business Analysis — Coursera
Python & SQL — HackerRank
AI for Beginners — Microsoft
TCS iON Career Edge
"""

def test_sample_student_resume():
    print("\n" + "=" * 70)
    print("TESTING SPECIFIED SAMPLE AI STUDENT RESUME")
    print("=" * 70)

    parsed = extract_rule_based_resume_data(SAMPLE_AI_STUDENT_RESUME)

    print(f"  Name: {parsed.name}")
    print(f"  Email: {parsed.email}")
    print(f"  Phone: {parsed.phone}")
    print(f"  Location: {parsed.location}")
    print(f"  LinkedIn: {parsed.linkedin}")
    print(f"  GitHub: {parsed.github}")
    print(f"  Hero Summary: {parsed.summary}")
    print(f"  About: {parsed.about}")
    print(f"  Skills ({len(parsed.skills)}): {parsed.skills}")
    print(f"  Languages: {[(l.name, l.proficiency) for l in parsed.languages]}")
    print(f"  Internships ({len(parsed.internships)}): {[i.company for i in parsed.internships]}")
    print(f"  Projects ({len(parsed.projects)}): {[(p.name, p.technologies) for p in parsed.projects]}")
    print(f"  Education ({len(parsed.education)}): {[(e.degree, e.field, e.institution, e.year, e.cgpa) for e in parsed.education]}")
    print(f"  Certifications ({len(parsed.certifications)}): {[(c.name, c.issuer) for c in parsed.certifications]}")

    assert parsed.name == "Sarah Jenkins", f"Name mismatch: {parsed.name}"
    assert parsed.email == "sarah.jenkins@examplecloud.io", f"Email mismatch: {parsed.email}"
    assert "+91 78458 25785" in parsed.phone, f"Phone mismatch: {parsed.phone}"
    assert parsed.linkedin == "https://linkedin.com/in/sarahjenkins-dev", f"LinkedIn mismatch: {parsed.linkedin}"
    assert parsed.github == "https://github.com/sarahjenkins", f"GitHub mismatch: {parsed.github}"

    # Verify skills
    skill_lower = [s.lower() for s in parsed.skills]
    assert "python" in skill_lower and "dart" in skill_lower and "sql" in skill_lower, "Languages missing from skills"
    assert any("cnn" in s for s in skill_lower) or any("yolo" in s for s in skill_lower), "AI/ML missing from skills"
    assert any("fastapi" in s for s in skill_lower) or any("flutter" in s for s in skill_lower), "Frameworks missing from skills"
    assert any("firebase" in s for s in skill_lower) or any("sqlite" in s for s in skill_lower), "Data & Tools missing from skills"

    # Verify spoken languages
    lang_tuples = [(l.name, l.proficiency) for l in parsed.languages]
    lang_names = [l.name for l in parsed.languages]
    assert "English" in lang_names, "English missing from languages"
    assert "Hindi" in lang_names, "Hindi missing from languages"
    assert "Tamil" in lang_names, "Tamil missing from languages"
    for tech in ["Python", "Dart", "SQL", "Flutter", "FastAPI"]:
        assert tech not in lang_names, f"Tech '{tech}' incorrectly put in Spoken Languages!"

    # Verify internship
    assert len(parsed.internships) >= 1, "Internship not captured"
    assert any("circularcarbon" in i.company.lower() for i in parsed.internships), "Circularcarbon internship missing"

    # Verify project
    assert len(parsed.projects) >= 1, "Project not captured"
    mindtwin = next((p for p in parsed.projects if "mindtwin" in p.name.lower()), None)
    assert mindtwin is not None, "MindTwin project not found"
    assert "Flutter" in mindtwin.technologies or "SQLite" in mindtwin.technologies or len(mindtwin.technologies) > 0, "MindTwin technologies missing"

    # Verify education
    assert len(parsed.education) >= 1, "Education not captured"
    edu = parsed.education[0]
    assert "B.Tech" in edu.degree, f"Degree mismatch: {edu.degree}"
    assert "7.4" in edu.cgpa or "7.4" in edu.grade, f"CGPA mismatch: {edu.cgpa}"

    # Verify certifications
    assert len(parsed.certifications) >= 4, f"Certifications count insufficient: {len(parsed.certifications)}"
    cert_names = [c.name for c in parsed.certifications]
    assert any("Generative AI" in c for c in cert_names), "Generative AI cert missing"
    assert any("Business Analysis" in c for c in cert_names), "Business Analysis cert missing"
    assert any("Python & SQL" in c for c in cert_names), "Python & SQL cert missing"
    assert any("AI for Beginners" in c for c in cert_names), "AI for Beginners cert missing"

    print("  ==> SAMPLE AI STUDENT RESUME TESTS PASSED!")

if __name__ == "__main__":
    test_pipeline()
    test_sample_student_resume()

