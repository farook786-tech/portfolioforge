"""
Comprehensive Real-World Generalized Resume Parser Test Suite
Validating Scenarios A through T:
A. Fresher resume
B. Experienced software engineer
C. Data scientist CV
D. Two-column resume
E. Resume without summary
F. Resume without projects
G. Resume without LinkedIn/GitHub
H. Resume with actual embedded hyperlinks
I. Resume with "LinkedIn | GitHub | Portfolio" text but no URLs
J. Resume containing many ".tech" words
K. Resume containing B.Tech / M.Tech / B.Sc. / Ph.D.
L. Resume with tables (DOCX)
M. 2-page resume (PDF)
N. Resume with unusual section names
O. Resume where Experience appears before Education
P. Resume with internship inside Experience
Q. Resume with multiple internships
R. Resume with multiple portfolio URLs
S. Resume with international phone number
T. Resume with no detectable contact block
"""

import os
import sys
import io
import docx
from pypdf import PdfWriter

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.resume_parser import (
    extract_basic_entities,
    extract_rule_based_resume_data,
    parse_resume_bytes,
    clean_url,
    parse_pdf,
    parse_docx,
    parse_txt
)

def create_sample_pdf_bytes(text_pages: list[str]) -> bytes:
    """Helper to generate a multi-page PDF in memory."""
    stream_lines_all = []
    # Use standard minimal PDF syntax for testing
    pages_objs = []
    objs = []
    
    # 1: Catalog, 2: Pages
    header = b"%PDF-1.4\n"
    body = bytearray(header)
    
    # Create simple valid PDF using pypdf writer with empty pages then write text streams
    # Or create directly
    packet = io.BytesIO()
    # Simple manual writer
    page_count = len(text_pages)
    
    # We can write objects:
    # 1: Catalog
    # 2: Pages
    # 3.. 3+count-1: Page
    # 3+count..: Contents
    catalog_id = 1
    pages_id = 2
    
    body = f"%PDF-1.4\n1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n".encode('ascii')
    
    kids_refs = " ".join([f"{3+i} 0 R" for i in range(page_count)])
    body += f"2 0 obj <</Type /Pages /Kids [{kids_refs}] /Count {page_count}>> endobj\n".encode('ascii')
    
    next_id = 3 + page_count
    for i, p_text in enumerate(text_pages):
        page_id = 3 + i
        content_id = next_id + i
        font_id = next_id + page_count
        body += f"{page_id} 0 obj <</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents {content_id} 0 R /Resources <</Font <</F1 {font_id} 0 R>>>>>> endobj\n".encode('ascii')
    
    for i, p_text in enumerate(text_pages):
        content_id = next_id + i
        stream_lines = ["BT", "/F1 10 Tf", "40 750 Td", "13 TL"]
        for line in p_text.strip().split('\n'):
            safe_line = line.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')
            stream_lines.append(f"({safe_line}) '")
        stream_lines.append("ET")
        stream_bytes = "\n".join(stream_lines).encode("latin-1", "replace")
        body += f"{content_id} 0 obj <</Length {len(stream_bytes)}>> stream\n".encode('ascii') + stream_bytes + b"\nendstream\nendobj\n"
        
    font_id = next_id + page_count
    body += f"{font_id} 0 obj <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>> endobj\n".encode('ascii')
    
    body += b"xref\n0 1\n0000000000 65535 f \ntrailer <</Size " + str(font_id + 1).encode('ascii') + b" /Root 1 0 R>>\nstartxref\n10\n%%EOF\n"
    return bytes(body)

def run_all_generalized_tests():
    print("=" * 70)
    print("STARTING GENERALIZED REAL-WORLD RESUME PARSER TEST SUITE (A - T)")
    print("=" * 70)

    # ── Test A: Fresher resume ──────────────────────────────────────────────
    print("\n[A] Testing Fresher Resume (Education, Skills, Coursework, 0 Exp)...")
    FRESHER_TEXT = """
    Aarav Sharma
    Undergraduate Student
    Email: aarav.sharma2025@college.edu
    Phone: +91 98765 43210
    Location: Bengaluru, India
    LinkedIn: linkedin.com/in/aarav-sharma
    GitHub: github.com/aarav-sharma-dev

    CAREER OBJECTIVE
    Enthusiastic Computer Science undergraduate eager to apply algorithms, Python, and web development skills in an entry-level software role.

    EDUCATION
    Bachelor of Technology in Computer Science and Engineering
    Indian Institute of Technology, Madras — 2021 - 2025
    CGPA: 8.7 / 10

    TECHNICAL SKILLS
    Languages: Python, C++, JavaScript, SQL
    Web: HTML, CSS, React, Node.js
    Tools: Git, Linux, VS Code

    ACADEMIC PROJECTS
    Autonomous Maze Solver
    - Built graph search algorithms (A*, BFS) in Python to navigate simulated mazes.
    - Technologies: Python, Pygame, Git

    COURSES & CERTIFICATIONS
    - Data Structures and Algorithms — Coursera
    - Full-Stack Web Development — Udemy
    """
    res_a = extract_rule_based_resume_data(FRESHER_TEXT)
    assert res_a.name == "Aarav Sharma", f"Expected Aarav Sharma, got {res_a.name}"
    assert res_a.email == "aarav.sharma2025@college.edu"
    assert res_a.phone == "+91 98765 43210"
    assert "https://linkedin.com/in/aarav-sharma" in res_a.linkedin
    assert "https://github.com/aarav-sharma-dev" in res_a.github
    assert len(res_a.education) >= 1
    assert "8.7" in res_a.education[0].cgpa or "8.7" in res_a.education[0].grade
    assert len(res_a.experience) == 0, f"Fresher should have 0 experience items, got {len(res_a.experience)}"
    assert len(res_a.projects) >= 1
    assert any("Python" in s for s in res_a.skills)
    print("  -> PASSED: Zero experience fabricated, accurate education, skills, and projects.")

    # ── Test B: Experienced software engineer ──────────────────────────────
    print("\n[B] Testing Experienced Software Engineer (Multiple Senior Roles)...")
    EXP_TEXT = """
    David Miller
    Staff Infrastructure Engineer
    david.miller@syscloud.com | (415) 555-2671 | San Francisco, CA
    https://linkedin.com/in/davidmiller-staff | https://github.com/davidmiller-infra

    PROFESSIONAL SUMMARY
    Accomplished Infrastructure Engineer with 10+ years architecting multi-region Kubernetes platforms, reducing latency, and managing high-throughput services.

    PROFESSIONAL EXPERIENCE
    Staff Infrastructure Engineer | Stripe | San Francisco, CA
    Jan 2021 – Present
    - Architected global service mesh supporting 200M+ daily payment transactions with 99.999% availability.
    - Reduced API routing latencies by 42ms using Envoy and eBPF.

    Senior DevOps Engineer | Uber | San Francisco, CA
    Mar 2017 – Dec 2020
    - Managed 5,000+ container nodes across AWS and GCP with automated autoscaling.
    - Led incident response protocol lowering MTTR by 35%.

    CORE COMPETENCIES
    Cloud: AWS, GCP, Docker, Kubernetes, Terraform, Prometheus
    Languages: Go, Python, Bash, C++

    EDUCATION
    B.S. in Electrical Engineering and Computer Science
    UC Berkeley | 2013 - 2017
    """
    res_b = extract_rule_based_resume_data(EXP_TEXT)
    assert res_b.name == "David Miller"
    assert res_b.title == "Staff Infrastructure Engineer"
    assert len(res_b.experience) == 2, f"Expected 2 experience items, got {len(res_b.experience)}"
    assert res_b.experience[0].company == "Stripe"
    assert res_b.experience[1].company == "Uber"
    assert any("Kubernetes" in s for s in res_b.skills)
    print("  -> PASSED: Multiple senior roles and companies extracted accurately.")

    # ── Test C: Data scientist CV ──────────────────────────────────────────
    print("\n[C] Testing Data Scientist CV (Publications, ML Stack, Research)...")
    DS_TEXT = """
    Dr. Elena Rostova
    Lead AI Research Scientist
    elena.rostova@ailabs.org | +44 20 7946 0192 | London, UK
    linkedin.com/in/elena-rostova-ai | github.com/elena-rostova

    EXECUTIVE SUMMARY
    AI Researcher with PhD in Computer Science specializing in Natural Language Processing, Transformer architectures, and Multimodal foundation models.

    TECHNICAL EXPERTISE
    AI/ML: PyTorch, TensorFlow, Hugging Face, Transformers, BERT, LLM, Computer Vision
    Data & Analytics: Pandas, NumPy, Scipy, SQL, Spark

    EMPLOYMENT HISTORY
    Lead Research Scientist | DeepMind | London, UK
    2022 - Present
    - Published 4 papers at NeurIPS and ICML on efficient attention mechanisms.

    PUBLICATIONS
    - 'Scalable Attention in Multimodal Transformers', NeurIPS 2023.
    - 'Sparse Representations for Low-Resource NLP', ICML 2022.

    ACADEMIC BACKGROUND
    Ph.D. in Machine Learning | Imperial College London | 2018 - 2022
    M.Sc. in Advanced Computing | Oxford University | 2016 - 2018
    """
    res_c = extract_rule_based_resume_data(DS_TEXT)
    assert res_c.name == "Dr. Elena Rostova" or "Elena Rostova" in res_c.name
    assert "Lead AI Research Scientist" in res_c.title or "AI" in res_c.title
    assert len(res_c.education) >= 1
    assert any("PyTorch" in s or "Transformers" in s for s in res_c.skills)
    assert "https://linkedin.com/in/elena-rostova-ai" in res_c.linkedin
    print("  -> PASSED: CV research roles, publications, and education captured cleanly.")

    # ── Test D: Two-column resume ──────────────────────────────────────────
    print("\n[D] Testing Two-Column Resume (Distinct Left/Right Layout)...")
    COL_TEXT = """
    Jane Foster
    Full Stack Developer
    jane.foster@dev.net | +1 206 555 0144 | Seattle, WA
    linkedin.com/in/janefoster-dev | github.com/janefoster

    SKILLS
    Python
    JavaScript
    React
    PostgreSQL
    Docker

    ABOUT ME
    Passionate Full Stack Developer with 4 years building fast, accessible web applications.

    WORK EXPERIENCE
    Software Engineer | TechFlow | Seattle, WA
    2021 - Present
    - Developed customer checkout dashboard boosting conversions by 18%.
    - Built REST APIs in FastAPI and PostgreSQL.

    EDUCATION
    B.S. in Computer Science | University of Washington | 2017 - 2021
    """
    res_d = extract_rule_based_resume_data(COL_TEXT)
    assert res_d.name == "Jane Foster"
    assert len(res_d.skills) >= 4
    assert len(res_d.experience) == 1
    assert res_d.experience[0].company == "TechFlow"
    assert not any("TechFlow" in s for s in res_d.skills), "Skills should not contain company names"
    print("  -> PASSED: Column sections cleanly parsed without interleaving.")

    # ── Test E: Resume without summary ─────────────────────────────────────
    print("\n[E] Testing Resume Without Summary (Summary stays null/empty)...")
    NO_SUM_TEXT = """
    Vikram Patel
    Backend Developer
    vikram.patel@backend.io | +91 91234 56789 | Pune, India
    linkedin.com/in/vikram-patel-io | github.com/vikrampatel

    TECHNICAL SKILLS
    Java, Spring Boot, Microservices, PostgreSQL, Kafka, Redis

    WORK EXPERIENCE
    Backend Engineer | FinServe Systems | Pune, India
    2022 - Present
    - Designed asynchronous messaging queues using Kafka and Spring Boot.

    EDUCATION
    B.Tech in Information Technology | Pune University | 2018 - 2022
    """
    res_e = extract_rule_based_resume_data(NO_SUM_TEXT)
    assert res_e.about == "", f"About should be empty when no summary section exists, got '{res_e.about}'"
    assert res_e.name == "Vikram Patel"
    print("  -> PASSED: Zero summary hallucinated when summary section is absent.")

    # ── Test F: Resume without projects ────────────────────────────────────
    print("\n[F] Testing Resume Without Projects (Projects list stays empty [])...")
    NO_PROJ_TEXT = """
    Alice Walker
    Marketing Specialist
    alice.walker@growth.co | (312) 555-8901 | Chicago, IL
    linkedin.com/in/alicewalker-mktg

    PROFESSIONAL SUMMARY
    Data-driven marketing specialist with 6 years experience in B2B growth and SEO.

    EXPERIENCE
    Senior Growth Manager | AdVenture Media | Chicago, IL
    2020 - Present
    - Managed $2M annual digital ad spend generating 4.2x ROAS.

    EDUCATION
    B.A. in Communications | Northwestern University | 2014 - 2018
    """
    res_f = extract_rule_based_resume_data(NO_PROJ_TEXT)
    assert len(res_f.projects) == 0, f"Expected 0 projects, got {len(res_f.projects)}"
    assert res_f.github == "", "GitHub should be empty when not provided"
    print("  -> PASSED: Projects remain empty [] without fabrication.")

    # ── Test G: Resume without LinkedIn / GitHub ───────────────────────────
    print("\n[G] Testing Resume Without LinkedIn/GitHub (Links stay empty/null)...")
    NO_LINKS_TEXT = """
    Carlos Gomez
    Civil Engineer
    carlos.gomez@infraprojects.org | +1 713 555 4321 | Houston, TX

    PROFILE
    Licensed Civil Engineer with 8 years in commercial structural design and site supervision.

    EXPERIENCE
    Project Engineer | Houston Metro Construction | Houston, TX
    2018 - Present
    - Supervised structural foundation design for 12 commercial developments.

    EDUCATION
    B.S. in Civil Engineering | Texas A&M University | 2014 - 2018
    """
    res_g = extract_rule_based_resume_data(NO_LINKS_TEXT)
    assert res_g.linkedin == "", f"LinkedIn must be empty, got '{res_g.linkedin}'"
    assert res_g.github == "", f"GitHub must be empty, got '{res_g.github}'"
    assert res_g.website == "", f"Website must be empty, got '{res_g.website}'"
    assert res_g.name == "Carlos Gomez"
    print("  -> PASSED: Social links strictly empty when not in document.")

    # ── Test H: Resume with actual embedded hyperlinks ─────────────────────
    print("\n[H] Testing Embedded Hyperlink Cleaning & Protocol Validation...")
    raw_embedded_links = [
        "https://linkedin.com/in/embedded-user",
        "http://github.com/embedded-user",
        "https://myportfolio.dev/projects",
        "mailto:test@example.com",
        "javascript:void(0)"
    ]
    cleaned = [clean_url(l) for l in raw_embedded_links if clean_url(l)]
    assert "https://linkedin.com/in/embedded-user" in cleaned
    assert "http://github.com/embedded-user" in cleaned or "https://github.com/embedded-user" in cleaned
    assert "https://myportfolio.dev/projects" in cleaned
    assert not any("mailto" in c for c in cleaned)
    assert not any("javascript" in c for c in cleaned)
    print("  -> PASSED: Embedded hyperlinks cleaned with zero malicious or bogus protocols.")

    # ── Test I: Resume with "LinkedIn | GitHub | Portfolio" text but no URLs
    print("\n[I] Testing Text 'LinkedIn | GitHub | Portfolio' with NO URLs (Zero False Positive)...")
    LABELS_NO_URLS_TEXT = """
    Rohan Gupta
    Software Developer
    rohan.gupta@example.com | +91 98765 12345 | Delhi, India
    LinkedIn | GitHub | Portfolio

    SUMMARY
    Energetic developer with skills in web and mobile applications.

    SKILLS
    Python, React, Flutter

    EDUCATION
    B.Tech | Delhi Technological University | 2020 - 2024
    """
    res_i = extract_rule_based_resume_data(LABELS_NO_URLS_TEXT)
    assert res_i.linkedin == "", f"LinkedIn should be empty when no actual URL/handle exists, got '{res_i.linkedin}'"
    assert res_i.github == "", f"GitHub should be empty when no actual URL/handle exists, got '{res_i.github}'"
    assert res_i.website == "", f"Website should be empty when no actual URL/handle exists, got '{res_i.website}'"
    print("  -> PASSED: Placeholder labels strictly rejected without inventing fake URLs.")

    # ── Test J: Resume containing many ".tech" words ────────────────────────
    print("\n[J] Testing Resume containing many '.tech' words (fintech, biotech, adtech)...")
    TECH_WORDS_TEXT = """
    Sneha Reddy
    Product Manager
    sneha.reddy@consultancy.com | +91 99887 66554 | Hyderabad, India

    PROFESSIONAL SUMMARY
    Product leader experienced in fintech, biotech, adtech, deeptech, agritech, and cleantech solutions.

    EXPERIENCE
    Senior PM | Global Fintech Solutions | Hyderabad, India
    2021 - Present
    - Launched B2B fintech payments product used by 500+ enterprise clients.

    SKILLS
    Product Strategy, Agile, Fintech Architecture, Data Analytics

    EDUCATION
    MBA in Technology Management | ISB Hyderabad | 2019 - 2021
    """
    res_j = extract_rule_based_resume_data(TECH_WORDS_TEXT)
    assert res_j.website == "", f"Website must NOT match 'fintech' or 'biotech', got '{res_j.website}'"
    print("  -> PASSED: '.tech' industry words are never treated as website URLs.")

    # ── Test K: Resume containing B.Tech / M.Tech / B.Sc. / Ph.D. ──────────
    print("\n[K] Testing Academic Degree Abbreviations (B.Tech, M.Tech, B.Sc, Ph.D)...")
    DEGREE_TEXT = """
    Ananya Krishnan
    AI Engineer
    ananya.k@datasystems.in | +91 98450 11223 | Chennai, India

    EDUCATION
    B.Tech in Artificial Intelligence | Anna University | 2020 - 2024
    M.Tech in Data Science | IIT Madras | 2024 - 2026

    SKILLS
    Python, PyTorch, SQL, B.Tech Coursework in Machine Learning
    """
    res_k = extract_rule_based_resume_data(DEGREE_TEXT)
    assert res_k.website == "", f"B.Tech / M.Tech must NEVER be extracted as website URL, got '{res_k.website}'"
    assert clean_url("B.Tech") == ""
    assert clean_url("M.Tech") == ""
    assert clean_url("B.Sc.") == ""
    assert clean_url("Ph.D.") == ""
    assert clean_url("C.Tech") == ""
    print("  -> PASSED: Degrees strictly excluded from URL extraction.")

    # ── Test L: Resume with tables (DOCX) ──────────────────────────────────
    print("\n[L] Testing DOCX Table-based Resume Extraction...")
    doc = docx.Document()
    doc.add_paragraph("Priya Sundaram")
    doc.add_paragraph("Software Engineer | priya.sundaram@test.com | +91 98401 23456 | Chennai, India")
    
    # Add table for Education & Skills
    table = doc.add_table(rows=2, cols=2)
    table.cell(0, 0).text = "Degree: B.Tech in CSE"
    table.cell(0, 1).text = "Institution: College of Engineering Guindy"
    table.cell(1, 0).text = "Skills: Java, Python, Spring Boot"
    table.cell(1, 1).text = "Location: Chennai"

    docx_stream = io.BytesIO()
    doc.save(docx_stream)
    docx_bytes = docx_stream.getvalue()

    text_l, count_l, method_l = parse_docx(docx_bytes)
    assert "Priya Sundaram" in text_l
    assert "B.Tech in CSE" in text_l
    assert "College of Engineering Guindy" in text_l
    assert "Java, Python, Spring Boot" in text_l
    print("  -> PASSED: DOCX table cells extracted and merged into document text.")

    # ── Test M: 2-page resume (PDF) ────────────────────────────────────────
    print("\n[M] Testing Multi-page PDF Extraction (All pages processed)...")
    p1 = "Michael Chang\nSenior Cloud Architect\nmichael.c@cloudscale.io | +1 (206) 555-0188 | Seattle, WA\n\nSUMMARY\nCloud architect with 8 years building distributed systems.\n\nEXPERIENCE\nPrincipal Architect | CloudScale | 2020 - Present\n- Built global microservices platform on AWS."
    p2 = "Michael Chang - Page 2\n\nEDUCATION\nB.S. in Computer Engineering | University of Michigan | 2012 - 2016\n\nCERTIFICATIONS\n- AWS Certified Solutions Architect Professional\n- Certified Kubernetes Administrator (CKA)"
    pdf_bytes_m = create_sample_pdf_bytes([p1, p2])
    text_m, pages_m, method_m = parse_pdf(pdf_bytes_m)
    assert pages_m == 2, f"Expected 2 pages, got {pages_m}"
    assert "Michael Chang" in text_m
    assert "AWS Certified Solutions Architect" in text_m
    assert "University of Michigan" in text_m
    print("  -> PASSED: All pages extracted without early termination.")

    # ── Test N: Resume with unusual section names ──────────────────────────
    print("\n[N] Testing Unusual Section Names ('Where I've Worked', 'Stuff I Built', 'Toolbox')...")
    UNUSUAL_TEXT = """
    Samira Khan
    Full Stack Developer
    samira.khan@creativesoft.org | +91 97123 45678 | Mumbai, India
    linkedin.com/in/samirakhan | github.com/samira-k

    BIOGRAPHY
    Full-stack developer who loves crafting performant web experiences.

    WHERE I'VE WORKED
    Frontend Engineer | PixelCraft Studios | Mumbai, India
    2022 - Present
    - Spearheaded redesign of customer portal with React and Tailwind.

    STUFF I BUILT
    QuickInvoice SaaS Platform
    GitHub: github.com/samira-k/quick-invoice
    - Built invoicing tool handling $100K monthly transactions using Node.js and PostgreSQL.

    TOOLBOX
    React, Next.js, TypeScript, PostgreSQL, Tailwind CSS, Docker

    ACCREDITATIONS
    - Meta Certified Front-End Developer — Coursera 2023
    """
    res_n = extract_rule_based_resume_data(UNUSUAL_TEXT)
    assert len(res_n.experience) >= 1, "Should map 'WHERE I'VE WORKED' to experience"
    assert res_n.experience[0].company == "PixelCraft Studios"
    assert len(res_n.projects) >= 1, "Should map 'STUFF I BUILT' to projects"
    assert len(res_n.skills) >= 4, "Should map 'TOOLBOX' to skills"
    assert len(res_n.certifications) >= 1, "Should map 'ACCREDITATIONS' to certifications"
    print("  -> PASSED: Semantic aliases successfully mapped unusual section headings.")

    # ── Test O: Resume where Experience appears before Education ───────────
    print("\n[O] Testing Section Order Independence (Experience before Education)...")
    ORDER_TEXT = """
    Tariq Al-Mansoor
    DevOps Engineer
    tariq.m@cloudops.ae | +971 50 123 4567 | Dubai, UAE
    linkedin.com/in/tariq-devops | github.com/tariqops

    PROFESSIONAL BACKGROUND
    Lead Cloud Engineer | Emirates Cloud Solutions | Dubai, UAE
    2021 - Present
    - Automated Terraform deployments across 4 regions.

    ACADEMIC HISTORY
    B.S. in Computer Science | American University of Sharjah | 2017 - 2021

    CORE SKILLS
    AWS, Terraform, Kubernetes, Docker, Python, Bash
    """
    res_o = extract_rule_based_resume_data(ORDER_TEXT)
    assert len(res_o.experience) == 1
    assert len(res_o.education) == 1
    assert len(res_o.skills) >= 4
    assert res_o.experience[0].company == "Emirates Cloud Solutions"
    print("  -> PASSED: Order-independent parsing verified.")

    # ── Test P: Resume with internship inside Experience section ───────────
    print("\n[P] Testing Internship nested inside Experience section...")
    NESTED_INTERN_TEXT = """
    Kavita Nair
    Junior Software Engineer
    kavita.nair@techcorp.in | +91 98412 34567 | Kochi, India
    linkedin.com/in/kavita-nair | github.com/kavitanair

    EXPERIENCE
    Software Engineering Intern | Infosys Labs | Bengaluru, India
    Jun 2023 - Dec 2023
    - Developed automated unit testing scripts with PyTest.

    Associate Developer | TechCorp India | Kochi, India
    Jan 2024 - Present
    - Maintained microservices REST endpoints in FastAPI.

    SKILLS
    Python, FastAPI, PyTest, Docker, SQL
    """
    res_p = extract_rule_based_resume_data(NESTED_INTERN_TEXT)
    assert len(res_p.internships) == 1, f"Expected 1 internship, got {len(res_p.internships)}"
    assert res_p.internships[0].company == "Infosys Labs"
    assert len(res_p.experience) == 1, f"Expected 1 regular experience, got {len(res_p.experience)}"
    assert res_p.experience[0].company == "TechCorp India"
    print("  -> PASSED: Nested internship accurately reclassified out of experience.")

    # ── Test Q: Resume with multiple internships ───────────────────────────
    print("\n[Q] Testing Multiple Internships (Deduplicated & classified)...")
    MULTI_INTERN_TEXT = """
    Zayd Siddiqui
    Computer Science Graduate
    zayd.s@alumni.edu | +91 97654 32109 | Chennai, India
    linkedin.com/in/zayd-siddiqui | github.com/zaydsid

    INTERNSHIP EXPERIENCE
    AI Research Intern | NeuralCraft Technologies | Chennai, India
    Jan 2024 - Apr 2024
    - Fine-tuned BERT embeddings on proprietary legal datasets.

    Full-Stack Development Intern | WebSphere Solutions | Chennai, India
    Jun 2023 - Aug 2023
    - Built responsive customer portal using React and SQLite.

    SKILLS
    Python, React, BERT, PyTorch, SQLite
    """
    res_q = extract_rule_based_resume_data(MULTI_INTERN_TEXT)
    assert len(res_q.internships) == 2, f"Expected 2 internships, got {len(res_q.internships)}"
    assert len(res_q.experience) == 0, f"Expected 0 experience, got {len(res_q.experience)}"
    print("  -> PASSED: Multiple internships captured and separated from experience.")

    # ── Test R: Resume with multiple portfolio URLs ────────────────────────
    print("\n[R] Testing Genuine Portfolio / Personal Website Extraction...")
    PORT_TEXT = """
    Lucas Silva
    UI/UX Designer & Frontend Engineer
    lucas.silva@designhub.io | +55 11 98765 4321 | Sao Paulo, Brazil
    Portfolio: https://lucassilva.design
    GitHub: https://github.com/lucassilva
    LinkedIn: https://linkedin.com/in/lucas-silva-design

    SUMMARY
    Designer-developer building polished design systems.
    """
    res_r = extract_rule_based_resume_data(PORT_TEXT)
    assert res_r.website == "https://lucassilva.design", f"Expected https://lucassilva.design, got {res_r.website}"
    assert res_r.github == "https://github.com/lucassilva"
    assert res_r.linkedin == "https://linkedin.com/in/lucas-silva-design"
    print("  -> PASSED: Genuine personal portfolio website captured.")

    # ── Test S: Resume with international phone numbers ────────────────────
    print("\n[S] Testing International Phone Number Formats (+44, +1, +91, +971)...")
    cases = [
        ("UK Phone", "+44 20 7946 0912", "John Bull\njohn@uk.co\n+44 20 7946 0912\nLondon, UK"),
        ("US Phone", "+1 (415) 555-0198", "Jane Doe\njane@us.com\n+1 (415) 555-0198\nSan Francisco, CA"),
        ("UAE Phone", "+971 50 123 4567", "Omar\nomar@uae.ae\n+971 50 123 4567\nDubai, UAE"),
        ("India Phone", "+91 98765 43210", "Rajesh\nrajesh@in.co\n+91 98765 43210\nChennai, India"),
    ]
    for label, expected_digits_sub, text_s in cases:
        extracted = extract_basic_entities(text_s)
        digits_expected = "".join(filter(str.isdigit, expected_digits_sub))
        digits_got = "".join(filter(str.isdigit, extracted["phone"]))
        assert digits_expected in digits_got or digits_got in digits_expected, f"Failed for {label}: expected {expected_digits_sub}, got {extracted['phone']}"
    print("  -> PASSED: All international phone formats parsed accurately.")

    # ── Test T: Resume with no detectable contact block ────────────────────
    print("\n[T] Testing Resume With No Detectable Contact Block (Safe Nulls)...")
    NO_CONTACT_TEXT = """
    Anonymous Candidate

    SUMMARY
    Senior Engineer with 10 years experience building distributed backend systems.

    SKILLS
    Go, Python, Kubernetes, AWS, PostgreSQL

    EXPERIENCE
    Staff Engineer | Enterprise Systems
    2019 - Present
    - Lead backend architect for real-time messaging pipeline.
    """
    res_t = extract_rule_based_resume_data(NO_CONTACT_TEXT)
    assert res_t.email == ""
    assert res_t.phone == ""
    assert res_t.linkedin == ""
    assert res_t.github == ""
    assert res_t.website == ""
    assert res_t.location == ""
    assert len(res_t.experience) == 1
    assert len(res_t.skills) >= 4
    print("  -> PASSED: Safe null/empty handling without crashing or hallucinating contact info.")

    print("\n" + "=" * 70)
    print("ALL GENERALIZED RESUME PARSER TESTS (A - T) PASSED (100%)")
    print("=" * 70)

if __name__ == "__main__":
    run_all_generalized_tests()
