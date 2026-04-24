import pptxgen from "pptxgenjs";

const pptx = new pptxgen();

// Layout and Theme Config
pptx.layout = "LAYOUT_WIDE";

const THEME = {
  TITLE_BG: "0f172a",
  CONTENT_BG: "ffffff",
  ACCENT: "0891b2",
  TEXT_MAIN: "1e293b",
  TEXT_SUB: "475569",
  WHITE: "ffffff",
};

// Define Master Slide for Content
pptx.defineSlideMaster({
  title: "CONTENT_MASTER",
  background: { color: THEME.CONTENT_BG },
  objects: [
    { rect: { x: 0, y: 0, w: "100%", h: 0.7, fill: { color: THEME.TITLE_BG } } },
    {
      text: {
        text: "MEDIVAULT | ACADEMIC PROJECT PRESENTATION",
        options: { x: 0.5, y: 0.15, color: THEME.WHITE, fontSize: 18, bold: true, align: "left" },
      },
    },
    { line: { x: 0.5, y: 0.7, w: 12.3, h: 0, line: { color: THEME.ACCENT, width: 2 } } },
    {
        text: {
            text: "Software Engineering Project",
            options: { x: 9.3, y: 0.15, w: 4, align: 'right', color: THEME.WHITE, fontSize: 12 }
        }
    }
  ],
  slideNumber: { x: "95%", y: "92%", color: THEME.TEXT_SUB, fontSize: 10 },
});

// --- TITLE SLIDE (COLLEGE SUBMISSION FORMAT) ---
let titleSlide = pptx.addSlide();
titleSlide.background = { color: THEME.TITLE_BG };
titleSlide.addText("MEDIVAULT", {
  x: 0, y: 1.5, w: "100%", align: "center", fontSize: 48, bold: true, color: THEME.WHITE
});
titleSlide.addText("Secure Healthcare Data Management System", {
  x: 0, y: 2.3, w: "100%", align: "center", fontSize: 24, color: THEME.ACCENT
});
titleSlide.addText("Major Academic Project Presentation", {
  x: 0, y: 3.0, w: "100%", align: "center", fontSize: 18, color: "cbd5e1"
});

// Student and Guide Info Table
titleSlide.addText("Submitted By:\n[Student Name]\n[Roll Number/ID]", {
  x: 1, y: 5.0, w: 4, fontSize: 16, color: THEME.WHITE, bold: true, align: "left"
});
titleSlide.addText("Guided By:\n[Professor/Guide Name]\n[Department Name]", {
  x: 8.3, y: 5.0, w: 4, fontSize: 16, color: THEME.WHITE, bold: true, align: "right"
});
titleSlide.addText("[College / University Name]", {
  x: 0, y: 6.5, w: "100%", align: "center", fontSize: 18, color: THEME.WHITE, bold: true
});


// --- SLIDE 1: SYSTEM MODULES (PATIENT & AUTHENTICATION) ---
let slide1 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
slide1.addText("Slide 1: Core System Modules (Patient Centric)", { x: 0.5, y: 0.8, fontSize: 28, bold: true, color: THEME.ACCENT });

slide1.addText("1. Patient / User Module", { x: 0.5, y: 1.5, fontSize: 20, bold: true, color: THEME.TITLE_BG });
slide1.addText(
  "• Dashboard: Real-time health statistics and recent medical activity overview.\n" +
  "• Record Management: Secure upload, categorization, and archiving of digital health records (PDFs/Images).\n" +
  "• Health Reminders: Automated scheduling and tracking for medications and checkups.",
  { x: 0.5, y: 2.0, w: 12, fontSize: 16, color: THEME.TEXT_MAIN, lineSpacing: 24 }
);

slide1.addText("2. Authentication & Security Module", { x: 0.5, y: 3.5, fontSize: 20, bold: true, color: THEME.TITLE_BG });
slide1.addText(
  "• Secure Access: Role-Based Access Control (RBAC) differentiating Patients, Doctors, and Admins.\n" +
  "• Data Integrity: Robust cloud-based encryption of medical files and secure metadata storage.\n" +
  "• Protected Routing: Ensuring sensitive medical data is only accessible to strictly authorized profiles.",
  { x: 0.5, y: 4.0, w: 12, fontSize: 16, color: THEME.TEXT_MAIN, lineSpacing: 24 }
);

// --- SLIDE 2: SYSTEM MODULES (DOCTOR & ADMIN) ---
let slide2 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
slide2.addText("Slide 2: Core System Modules (Management)", { x: 0.5, y: 0.8, fontSize: 28, bold: true, color: THEME.ACCENT });

slide2.addText("3. Medical Professional Module (Doctor Portal)", { x: 0.5, y: 1.5, fontSize: 20, bold: true, color: THEME.TITLE_BG });
slide2.addText(
  "• Record Evaluation: Specialized interface for analyzing assigned patient medical histories.\n" +
  "• Formal Consultation: System for providing expert medical insights and structured diagnosis reports.\n" +
  "• Patient Queue: Streamlined prioritization and management of pending medical assessments.",
  { x: 0.5, y: 2.0, w: 12, fontSize: 16, color: THEME.TEXT_MAIN, lineSpacing: 24 }
);

slide2.addText("4. Administrative Governance Module", { x: 0.5, y: 3.5, fontSize: 20, bold: true, color: THEME.TITLE_BG });
slide2.addText(
  "• User Governance: Global oversight of user roles, access permissions, and system compliance.\n" +
  "• Record Assignment: Strategic logic for distributing health records to relevant medical specialists.\n" +
  "• Workflow Monitoring: Real-time oversight of record statuses (e.g., Pending, Reviewed, Emergency).",
  { x: 0.5, y: 4.0, w: 12, fontSize: 16, color: THEME.TEXT_MAIN, lineSpacing: 24 }
);

// --- SLIDE 3: CLASS DIAGRAM ---
let slide3 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
slide3.addText("Slide 3: System Architecture - Class Diagram", { x: 0.5, y: 0.8, fontSize: 28, bold: true, color: THEME.ACCENT });
slide3.addText("Defines the static structure of the Medivault system including persistent entities like User, HealthRecord, and Consultation.", { x: 0.5, y: 1.3, w: 12, fontSize: 14, color: THEME.TEXT_SUB });
slide3.addImage({
  path: "C:/Users/dell/.gemini/antigravity/brain/ed7b2ca2-b151-44f1-bbbe-6de6181cc019/medivault_class_diagram_1775624163288.png",
  x: 1, y: 1.7, w: 11.3, h: 5.2,
});

// --- SLIDE 4: USE CASE DIAGRAM ---
let slide4 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
slide4.addText("Slide 4: Functional Requirements - Use Case Diagram", { x: 0.5, y: 0.8, fontSize: 28, bold: true, color: THEME.ACCENT });
slide4.addText("Illustrates the interactions between external actors (Patient, Doctor, Admin) and the system functionality.", { x: 0.5, y: 1.3, w: 12, fontSize: 14, color: THEME.TEXT_SUB });
slide4.addImage({
  path: "C:/Users/dell/.gemini/antigravity/brain/ed7b2ca2-b151-44f1-bbbe-6de6181cc019/medivault_use_case_diagram_1775624202585.png",
  x: 2, y: 1.7, w: 9.3, h: 5.2,
});

// --- SLIDE 5: ACTIVITY DIAGRAM ---
let slide5 = pptx.addSlide({ masterName: "CONTENT_MASTER" });
slide5.addText("Slide 5: Operational Workflow - Activity Diagram", { x: 0.5, y: 0.8, fontSize: 28, bold: true, color: THEME.ACCENT });
slide5.addText("Demonstrates the dynamic control flow during a crucial business process: The Patient Consultation Pipeline.", { x: 0.5, y: 1.3, w: 12, fontSize: 14, color: THEME.TEXT_SUB });
slide5.addImage({
  path: "C:/Users/dell/.gemini/antigravity/brain/ed7b2ca2-b151-44f1-bbbe-6de6181cc019/medivault_activity_diagram_1775624226367.png",
  x: 1.5, y: 1.7, w: 10.3, h: 5.2,
});

// Generate File
pptx.writeFile({ fileName: "Medivault_College_Presentation.pptx" }).then((f) => {
  console.log(`College Professional PPT generated: ${f}`);
});

