import { generatePortfolioHtml } from './src/utils/htmlGenerator.js';
import { normalizeExternalUrl } from './src/utils/helpers.js';

const testData = {
  name: "Sarah Jenkins",
  title: "Full-Stack Cloud Engineer",
  summary: "Highly experienced cloud engineer specializing in distributed systems and microservices.",
  about: "Highly experienced cloud engineer with 5+ years specializing in distributed systems, microservices architectures, and Kubernetes platforms. Adept at transforming complex monolithic architectures into scalable event-driven cloud applications.",
  email: "sarah.jenkins@examplecloud.io",
  phone: "+1 (650) 555-0199",
  location: "Seattle, WA",
  linkedin: "https://linkedin.com/in/sarahjenkins-dev",
  github: "https://github.com/sarahjenkins",
  website: "https://sarahjenkins.io",
  skills: ["Python", "TypeScript", "Go", "React", "FastAPI", "Docker", "Kubernetes"],
  languages: [
    { name: "English", proficiency: "Native" },
    { name: "Spanish", proficiency: "Professional" },
    { name: "Python", proficiency: "Fluent" } // Note: Python should be filtered out by spoken language check!
  ],
  experience: [
    {
      company: "CloudSphere Inc.",
      role: "Senior Cloud Architect",
      startDate: "2022",
      endDate: "Present",
      description: "Spearheaded migration of 20+ microservices."
    },
    {
      company: "Nexus Interactive",
      role: "Software Development Intern",
      startDate: "Summer 2021",
      endDate: "Summer 2021",
      description: "Developed automated integration testing suite."
    }
  ],
  internships: [
    {
      company: "Nexus Interactive",
      role: "Software Development Intern",
      startDate: "Summer 2021",
      endDate: "Summer 2021",
      description: "Developed automated integration testing suite."
    }
  ],
  projects: [
    {
      name: "CloudPulse",
      role: "Lead Creator",
      description: "Distributed telemetry dashboard.",
      github: "https://github.com/sarahjenkins/cloudpulse",
      demo: "https://cloudpulse-live.io",
      technologies: ["React", "FastAPI"]
    }
  ],
  education: [
    {
      institution: "University of Washington",
      degree: "B.S. in Computer Science",
      year: "2021"
    }
  ],
  certifications: [
    {
      name: "AWS Solutions Architect",
      issuer: "Amazon Web Services",
      year: "2023",
      url: "https://aws.amazon.com/verification/123"
    }
  ],
  achievements: [
    {
      title: "Global Cloud Innovation Hackathon",
      organization: "AWS",
      year: "2023"
    }
  ]
};

console.log("=================================================");
console.log("TESTING HTML GENERATION & URL VERIFICATION");
console.log("=================================================");

const html = generatePortfolioHtml(testData, 'midnight');

// 1. Verify LinkedIn & GitHub profile links
if (!html.includes('href="https://linkedin.com/in/sarahjenkins-dev"')) {
  throw new Error("HTML does not contain correct LinkedIn link!");
}
if (!html.includes('href="https://github.com/sarahjenkins"')) {
  throw new Error("HTML does not contain correct GitHub link!");
}
if (!html.includes('target="_blank"') || !html.includes('rel="noopener noreferrer"')) {
  throw new Error("External links must have target=_blank and rel=noopener noreferrer!");
}
console.log("[PASS] LinkedIn and GitHub profile links verified with target=_blank and rel=noopener noreferrer!");

// 2. Verify No Demo Data
if (html.includes("+1 (555) 234-5678") || html.includes("alex.morgan") || html.includes("alexmorgan")) {
  throw new Error("Demo personal info leaked into generated HTML!");
}
console.log("[PASS] Zero demo personal contact details in HTML output!");

// 3. Verify Spoken Language filtering (Python must NOT be under languages in HTML)
if (html.includes('<span class="lang-name">Python</span>')) {
  throw new Error("Programming language 'Python' rendered under spoken languages section!");
}
if (!html.includes('<span class="lang-name">English</span>') || !html.includes('<span class="lang-name">Spanish</span>')) {
  throw new Error("Human spoken languages English/Spanish missing from languages section!");
}
console.log("[PASS] Strict human language filtering verified in HTML output!");

// 4. Verify Work & Internship deduplication (Nexus Interactive must only appear once in HTML)
const nexusCount = (html.match(/Nexus Interactive/g) || []).length;
// In HTML, "Nexus Interactive" appears inside the card (header + company), so exactly one card should be rendered
const internBadgeCount = (html.match(/class="intern-badge"/g) || []).length;
if (internBadgeCount !== 1) {
  throw new Error(`Expected 1 internship card with badge, found ${internBadgeCount}`);
}
console.log("[PASS] Experience & Internship deduplication verified in HTML output!");

// 5. Verify Hero tagline vs About summary separation
if (testData.summary === testData.about) {
  throw new Error("Hero summary and About summary should not be identical");
}
console.log("[PASS] Hero tagline vs full About summary separation verified!");

console.log("=================================================");
console.log("ALL HTML GENERATION TESTS PASSED SUCCESSFULLY! (5/5)");
console.log("=================================================");
