import io
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from typing import Dict, Any

def create_resume_docx(resume_data: Dict[str, Any]) -> io.BytesIO:
    """Creates a clean, ATS-compliant Microsoft Word document from resume data."""
    doc = docx.Document()

    # Set 0.75-inch standard margins
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # Name Header
    name = resume_data.get("name", "Your Name")
    name_p = doc.add_paragraph()
    name_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    name_run = name_p.add_run(name)
    name_run.font.name = "Calibri"
    name_run.font.size = Pt(20)
    name_run.font.bold = True
    name_run.font.color.rgb = RGBColor(20, 20, 20)

    # Title Subtitle
    title = resume_data.get("title", "")
    if title:
        title_p = doc.add_paragraph()
        title_p.paragraph_format.space_after = Pt(2)
        title_run = title_p.add_run(title)
        title_run.font.name = "Calibri"
        title_run.font.size = Pt(12)
        title_run.font.color.rgb = RGBColor(80, 80, 80)

    # Contact Info Bar
    contact_parts = [
        resume_data.get("email"),
        resume_data.get("phone"),
        resume_data.get("location"),
        resume_data.get("linkedin"),
        resume_data.get("website")
    ]
    contact_str = " | ".join([str(p) for p in contact_parts if p])
    if contact_str:
        contact_p = doc.add_paragraph()
        contact_p.paragraph_format.space_after = Pt(12)
        contact_run = contact_p.add_run(contact_str)
        contact_run.font.name = "Calibri"
        contact_run.font.size = Pt(9.5)
        contact_run.font.color.rgb = RGBColor(100, 100, 100)

    def add_section_header(title_text: str):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
        run = p.add_run(title_text.upper())
        run.font.name = "Calibri"
        run.font.size = Pt(11)
        run.font.bold = True
        run.font.color.rgb = RGBColor(30, 41, 59)

    # Professional Summary
    summary = resume_data.get("summary", "")
    if summary:
        add_section_header("Professional Summary")
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(8)
        run = p.add_run(summary)
        run.font.name = "Calibri"
        run.font.size = Pt(10.5)

    # Experience
    experience = resume_data.get("experience", [])
    if experience:
        add_section_header("Work Experience")
        for exp in experience:
            exp_p = doc.add_paragraph()
            exp_p.paragraph_format.space_before = Pt(4)
            exp_p.paragraph_format.space_after = Pt(1)
            
            role_run = exp_p.add_run(exp.get("role", "Role"))
            role_run.font.name = "Calibri"
            role_run.font.bold = True
            role_run.font.size = Pt(11)

            dates = f" ({exp.get('startDate', '')} - {exp.get('endDate', '')})" if exp.get("startDate") else ""
            comp_run = exp_p.add_run(f" | {exp.get('company', 'Company')}{dates}")
            comp_run.font.name = "Calibri"
            comp_run.font.italic = True
            comp_run.font.size = Pt(10.5)

            desc = exp.get("description", "")
            if desc:
                desc_p = doc.add_paragraph()
                desc_p.paragraph_format.space_after = Pt(4)
                desc_run = desc_p.add_run(desc)
                desc_run.font.name = "Calibri"
                desc_run.font.size = Pt(10)

    # Education
    education = resume_data.get("education", [])
    if education:
        add_section_header("Education")
        for edu in education:
            edu_p = doc.add_paragraph()
            edu_p.paragraph_format.space_after = Pt(3)
            
            deg_run = edu_p.add_run(edu.get("degree", "Degree"))
            deg_run.font.name = "Calibri"
            deg_run.font.bold = True
            deg_run.font.size = Pt(10.5)

            inst_run = edu_p.add_run(f" — {edu.get('institution', edu.get('school', 'Institution'))} ({edu.get('year', '')})")
            inst_run.font.name = "Calibri"
            inst_run.font.size = Pt(10)

    # Skills
    skills = resume_data.get("skills", [])
    if skills:
        add_section_header("Technical Skills")
        skills_str = ", ".join(skills) if isinstance(skills, list) else str(skills)
        sk_p = doc.add_paragraph()
        sk_p.paragraph_format.space_after = Pt(8)
        sk_run = sk_p.add_run(skills_str)
        sk_run.font.name = "Calibri"
        sk_run.font.size = Pt(10)

    # Projects
    projects = resume_data.get("projects", [])
    if projects:
        add_section_header("Key Projects")
        for proj in projects:
            p_proj = doc.add_paragraph()
            p_proj.paragraph_format.space_after = Pt(2)
            
            p_name = p_proj.add_run(proj.get("name", "Project"))
            p_name.font.name = "Calibri"
            p_name.font.bold = True
            p_name.font.size = Pt(10.5)

            techs = proj.get("technologies", "")
            if techs:
                tech_str = ", ".join(techs) if isinstance(techs, list) else str(techs)
                p_tech = p_proj.add_run(f" [{tech_str}]")
                p_tech.font.name = "Calibri"
                p_tech.font.italic = True
                p_tech.font.size = Pt(9.5)

            p_desc = doc.add_paragraph()
            p_desc.paragraph_format.space_after = Pt(4)
            p_desc_run = p_desc.add_run(proj.get("description", ""))
            p_desc_run.font.name = "Calibri"
            p_desc_run.font.size = Pt(10)

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer
