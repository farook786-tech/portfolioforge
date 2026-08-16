import { saveAs } from 'file-saver';
import { resumeService } from '../services/resumeService';

/**
 * Downloads resume as a DOCX file using either the backend generator or a fallback Blob.
 */
export async function downloadResumeDocx(resumeData) {
  try {
    const blob = await resumeService.exportDocx(resumeData);
    const filename = `${(resumeData.name || 'resume').toLowerCase().replace(/\s+/g, '-')}-resume.docx`;
    saveAs(blob, filename);
    return true;
  } catch (error) {
    console.warn('Backend DOCX endpoint failed, falling back to client-side DOC format:', error);
    // Client fallback doc export
    return clientFallbackDocx(resumeData);
  }
}

function clientFallbackDocx(data) {
  const name = data.name || 'Resume';
  const title = data.title || '';
  const contact = [data.email, data.phone, data.location, data.website, data.linkedin, data.github].filter(Boolean).join(' | ');

  const expHtml = (data.experience || []).map(e => `
    <p style="margin-top:8pt;margin-bottom:2pt"><strong>${e.role || ''}</strong> — <em>${e.company || ''}</em> (${e.startDate || ''} - ${e.endDate || ''})</p>
    <p style="margin-top:0;margin-bottom:6pt">${e.description || ''}</p>
  `).join('');

  const eduHtml = (data.education || []).map(ed => `
    <p style="margin-top:4pt;margin-bottom:2pt"><strong>${ed.degree || ''}</strong> — ${ed.institution || ed.school || ''} (${ed.year || ''})</p>
  `).join('');

  const skillsHtml = `<p>${(data.skills || []).join(', ')}</p>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${name} Resume</title></head>
    <body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4;margin:1in">
      <h1 style="font-size:20pt;margin-bottom:2pt">${name}</h1>
      <div style="font-size:12pt;color:#555;margin-bottom:4pt">${title}</div>
      <div style="font-size:10pt;color:#777;margin-bottom:14pt">${contact}</div>
      ${data.summary ? `<h2 style="font-size:12pt;text-transform:uppercase;border-bottom:1pt solid #ccc;padding-bottom:2pt;margin-top:12pt">Summary</h2><p>${data.summary}</p>` : ''}
      ${expHtml ? `<h2 style="font-size:12pt;text-transform:uppercase;border-bottom:1pt solid #ccc;padding-bottom:2pt;margin-top:12pt">Experience</h2>${expHtml}` : ''}
      ${eduHtml ? `<h2 style="font-size:12pt;text-transform:uppercase;border-bottom:1pt solid #ccc;padding-bottom:2pt;margin-top:12pt">Education</h2>${eduHtml}` : ''}
      ${data.skills?.length ? `<h2 style="font-size:12pt;text-transform:uppercase;border-bottom:1pt solid #ccc;padding-bottom:2pt;margin-top:12pt">Skills</h2>${skillsHtml}` : ''}
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
  const filename = `${name.toLowerCase().replace(/\s+/g, '-')}-resume.doc`;
  saveAs(blob, filename);
  return true;
}
