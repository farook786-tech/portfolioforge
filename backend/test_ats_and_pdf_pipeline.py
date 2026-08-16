"""
Comprehensive regression test suite for ATS PDF Upload, Text Extraction, and 5-Dimension Grounded Scoring.
"""
import io
import sys
from fastapi.testclient import TestClient
from app.main import app
from app.services.openai_service import openai_service
from app.services.resume_parser import parse_pdf, normalize_text
from pypdf import PdfWriter

client = TestClient(app)

SAMPLE_AI_RESUME_TEXT = """
MOHAMED FAROOK
AI & Data Science Engineer
Chennai, India | farook140506@gmail.com | +91 78458 25785 | linkedin.com/in/farook | github.com/farook786-tech | portfolioforge-liard.vercel.app

PROFESSIONAL SUMMARY
Results-driven AI & Data Science Engineer with strong hands-on expertise in Machine Learning, Deep Learning, Computer Vision, and Full-Stack Development. Experienced in building production-ready scalable web applications, real-time object detection pipelines, and predictive analytics models using Python, TensorFlow, PyTorch, YOLOv8, FastAPI, and React.js.

TECHNICAL SKILLS
Languages: Python, Dart, SQL, JavaScript, HTML, CSS, C++
Frameworks & Libraries: TensorFlow, PyTorch, YOLOv8, OpenCV, Scikit-Learn, Pandas, NumPy, FastAPI, Flask, React.js, Flutter
Databases & Cloud: PostgreSQL, SQLite, MongoDB, AWS, Docker, Git, CI/CD
Specializations: Computer Vision, Deep Learning, NLP, LSTM, CNN, Power BI, REST API

WORK EXPERIENCE
AI & Computer Vision Engineer Intern — TechVision Labs, Chennai, India (June 2024 – Present)
- Engineered an automated real-time object detection system using YOLOv8 and OpenCV, achieving 94.5% detection accuracy and reducing inference latency by 35ms.
- Architected high-throughput REST APIs using FastAPI and PostgreSQL, serving 50,000+ daily requests with 99.9% uptime.
- Deployed containerized Docker microservices on AWS EC2 with automated CI/CD pipelines.

Machine Learning Project Intern — DataCraft Analytics (Jan 2024 – May 2024)
- Built predictive time-series forecasting models using LSTM and CNN architectures, boosting sales forecast accuracy by 22%.
- Created interactive real-time business intelligence dashboards in Power BI and Streamlit for cross-functional stakeholder reporting.

KEY PROJECTS
Smart Surveillance & Weapon Detection System (Python, YOLOv8, FastAPI, OpenCV)
- Spearheaded development of an AI-driven real-time weapon and anomaly detection platform processing 30 FPS video feeds with sub-50ms latency.

PortfolioForge AI Web Platform (React.js, FastAPI, PostgreSQL, Tailwind CSS)
- Architected automated AI resume parsing and portfolio generator supporting 10,000+ active users.

EDUCATION
Bachelor of Technology (B.Tech) in Artificial Intelligence & Data Science (2022 – 2026)
BSA Crescent Institute of Science and Technology, Chennai, India — CGPA: 8.9/10

CERTIFICATIONS
- TensorFlow Developer Certificate — DeepLearning.AI
- Machine Learning Specialization — Coursera
- AWS Certified Cloud Practitioner
"""

MATCHING_AI_JD = """
Senior AI / Machine Learning Engineer
Requirements:
- Strong proficiency in Python, TensorFlow, PyTorch, YOLOv8, and OpenCV.
- Experience with Computer Vision, Deep Learning, CNN, LSTM, and real-time object detection.
- Proven experience architecting REST APIs using FastAPI or Flask with PostgreSQL.
- Hands-on experience with Docker, AWS, and CI/CD pipelines.
- Bachelor's or Master's degree in Computer Science, AI, or related technical field.
"""

UNRELATED_CHEF_JD = """
Executive Head Chef & Kitchen Manager
Requirements:
- 5+ years of culinary experience in high-volume fine dining restaurants.
- Expertise in French and Italian cuisine, menu development, and recipe formulation.
- Strong knowledge of food safety hygiene standards (HACCP), inventory control, and food cost management.
- Ability to lead a team of 15+ sous chefs and line cooks during dinner service.
"""

def create_sample_pdf(text: str) -> bytes:
    """Creates a valid PDF with text stream objects using minimal standard PDF structure."""
    stream_lines = []
    stream_lines.append("BT")
    stream_lines.append("/F1 10 Tf")
    stream_lines.append("40 750 Td")
    stream_lines.append("13 TL")
    for line in text.strip().split('\n'):
        safe_line = line.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')
        stream_lines.append(f"({safe_line}) '")
    stream_lines.append("ET")
    stream_content = "\n".join(stream_lines).encode("latin-1", "replace")
    
    obj1 = b"1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n"
    obj2 = b"2 0 obj <</Type /Pages /Kids [3 0 R] /Count 1>> endobj\n"
    obj3 = b"3 0 obj <</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources <</Font <</F1 5 0 R>>>>>> endobj\n"
    obj4 = b"4 0 obj <</Length " + str(len(stream_content)).encode('ascii') + b">> stream\n" + stream_content + b"\nendstream\nendobj\n"
    obj5 = b"5 0 obj <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>> endobj\n"

    header = b"%PDF-1.4\n"
    pos1 = len(header)
    pos2 = pos1 + len(obj1)
    pos3 = pos2 + len(obj2)
    pos4 = pos3 + len(obj3)
    pos5 = pos4 + len(obj4)
    startxref = pos5 + len(obj5)

    xref = (
        "xref\n0 6\n"
        "0000000000 65535 f \n"
        f"{pos1:010d} 00000 n \n"
        f"{pos2:010d} 00000 n \n"
        f"{pos3:010d} 00000 n \n"
        f"{pos4:010d} 00000 n \n"
        f"{pos5:010d} 00000 n \n"
    ).encode('ascii')

    trailer = b"trailer <</Size 6 /Root 1 0 R>>\nstartxref\n" + str(startxref).encode('ascii') + b"\n%%EOF\n"
    return header + obj1 + obj2 + obj3 + obj4 + obj5 + xref + trailer

def run_tests():
    print("=" * 70)
    print("STARTING ATS & PDF PIPELINE REGRESSION SUITE")
    print("=" * 70)

    # 1. Test Pasted Text Analysis with No JD (General Resume Quality Audit)
    print("\n[1] Testing Pasted Text Analysis (General Audit - No JD)...")
    res_no_jd = client.post("/api/ats/analyze", json={
        "resume_text": SAMPLE_AI_RESUME_TEXT,
        "job_title": "AI & Data Science Engineer",
        "job_description": ""
    })
    assert res_no_jd.status_code == 200, f"Failed: {res_no_jd.text}"
    data_no_jd = res_no_jd.json()["analysis"]
    print(f"  -> Score without JD: {data_no_jd['ats_score']}/100")
    print(f"  -> Category Scores: Keyword={data_no_jd['keyword_match_score']}, Skills={data_no_jd['skills_match_score']}, Experience={data_no_jd['experience_match_score']}, Structure={data_no_jd['structure_score']}, Education={data_no_jd['education_score']}")
    assert data_no_jd['ats_score'] >= 70, "General audit score should reflect strong technical resume"
    print("  -> PASSED")

    # 2. Test Pasted Text Analysis with Matching JD
    print("\n[2] Testing Pasted Text Analysis with Matching AI/ML JD...")
    res_match = client.post("/api/ats/analyze", json={
        "resume_text": SAMPLE_AI_RESUME_TEXT,
        "job_title": "Senior AI / Machine Learning Engineer",
        "job_description": MATCHING_AI_JD
    })
    assert res_match.status_code == 200, f"Failed: {res_match.text}"
    data_match = res_match.json()["analysis"]
    print(f"  -> Matching JD Score: {data_match['ats_score']}/100")
    print(f"  -> Matched Keywords: {len(data_match['matched_keywords'])} items ({', '.join(data_match['matched_keywords'][:5])})")
    assert data_match['ats_score'] >= 75, "Matching JD should produce a high score"
    print("  -> PASSED")

    # 3. Test Pasted Text Analysis with Unrelated JD
    print("\n[3] Testing Pasted Text Analysis with Unrelated Chef JD...")
    res_unrelated = client.post("/api/ats/analyze", json={
        "resume_text": SAMPLE_AI_RESUME_TEXT,
        "job_title": "Executive Head Chef",
        "job_description": UNRELATED_CHEF_JD
    })
    assert res_unrelated.status_code == 200, f"Failed: {res_unrelated.text}"
    data_unrelated = res_unrelated.json()["analysis"]
    print(f"  -> Unrelated JD Score: {data_unrelated['ats_score']}/100")
    print(f"  -> Keyword Match Score: {data_unrelated['keyword_match_score']}/100")
    
    # 4. Relative Behavior Verification (Matching JD must score substantially higher than Unrelated JD)
    print("\n[4] Verifying Relative Scoring Behavior (Matching vs Unrelated)...")
    score_diff = data_match['ats_score'] - data_unrelated['ats_score']
    print(f"  -> Score Difference: +{score_diff} points (Matching: {data_match['ats_score']} vs Unrelated: {data_unrelated['ats_score']})")
    assert score_diff >= 20, f"Matching JD should score substantially higher than unrelated JD (diff was {score_diff})"
    print("  -> PASSED")

    # 5. Stability & Determinism (Same Resume + Same JD produces identical score across runs)
    print("\n[5] Testing Determinism & Stability across 3 consecutive runs...")
    scores = []
    for i in range(3):
        r = client.post("/api/ats/analyze", json={
            "resume_text": SAMPLE_AI_RESUME_TEXT,
            "job_title": "Senior AI / Machine Learning Engineer",
            "job_description": MATCHING_AI_JD
        })
        scores.append(r.json()["analysis"]["ats_score"])
    print(f"  -> Scores across runs: {scores}")
    assert len(set(scores)) == 1, "Scores must be strictly deterministic and identical across runs"
    print("  -> PASSED")

    # 6. PDF Generation & Extraction Quality
    print("\n[6] Testing PDF File Generation & Backend Extraction...")
    pdf_bytes = create_sample_pdf(SAMPLE_AI_RESUME_TEXT)
    extracted_text, page_count, method = parse_pdf(pdf_bytes)
    print(f"  -> Extracted {len(extracted_text)} characters across {page_count} page(s) using method: {method}")
    assert len(extracted_text) >= 500, "PDF extraction produced insufficient characters"
    assert "MOHAMED FAROOK" in extracted_text.upper(), "Name was not extracted"
    assert "YOLOV8" in extracted_text.upper(), "Technical skill YOLOv8 was not extracted"
    assert "FASTAPI" in extracted_text.upper(), "Technical skill FastAPI was not extracted"
    print("  -> PASSED")

    # 7. Canonical ATS Pipeline Equivalence (Direct PDF Upload vs Pasted Text)
    print("\n[7] Testing Direct PDF Upload via /api/ats/analyze-file...")
    upload_res = client.post(
        "/api/ats/analyze-file",
        files={"file": ("mohamed_farook_resume.pdf", pdf_bytes, "application/pdf")},
        data={
            "job_title": "Senior AI / Machine Learning Engineer",
            "job_description": MATCHING_AI_JD
        }
    )
    assert upload_res.status_code == 200, f"Failed: {upload_res.text}"
    pdf_analysis = upload_res.json()["analysis"]
    print(f"  -> Direct PDF Upload Score: {pdf_analysis['ats_score']}/100")
    print(f"  -> Pasted Text Score:       {data_match['ats_score']}/100")
    # Score difference between PDF and pasted text must be minimal/identical
    diff = abs(pdf_analysis['ats_score'] - data_match['ats_score'])
    assert diff <= 3, f"PDF upload and pasted text scores diverged by {diff} points"
    print("  -> PASSED: Canonical pipeline equivalence verified!")

    # 8. Scanned / Image-Based PDF Detection
    print("\n[8] Testing Image / Scanned PDF Detection...")
    # Empty PDF with 0 characters
    empty_pdf_writer = PdfWriter()
    empty_pdf_writer.add_blank_page(width=612, height=792)
    empty_pdf_buf = io.BytesIO()
    empty_pdf_writer.write(empty_pdf_buf)
    empty_bytes = empty_pdf_buf.getvalue()

    scanned_res = client.post(
        "/api/ats/analyze-file",
        files={"file": ("scanned_photo.pdf", empty_bytes, "application/pdf")},
        data={"job_title": "Software Engineer", "job_description": MATCHING_AI_JD}
    )
    assert scanned_res.status_code == 422, f"Expected 422, got {scanned_res.status_code}"
    print(f"  -> Clean error returned: {scanned_res.json()['detail']}")
    assert "scanned or image-based" in scanned_res.json()['detail'].lower()
    print("  -> PASSED")

    print("\n" + "=" * 70)
    print("ALL ATS & PDF REGRESSION TESTS PASSED (100%)")
    print("=" * 70)

if __name__ == "__main__":
    run_tests()
