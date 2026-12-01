import resume from "@/assets/resume.asset.json";

// Single source of content, transcribed from the uploaded CV. No invented links or media.
export const portfolio = {
  name: "Jaffar Raza",
  portraitUrl: "/public/profile.jpg",
  email: "razajaffar965@gmail.com",
  phone: "+92 347 0717727",
  location: "Satellite Town, Rawalpindi, Pakistan",
  resumeUrl: '/resume.pdf',
  summary:
    "BSCS student building Android experiences with React Native, exploring Generative AI, and bringing a digital marketing mindset to every project.",
  about:
    "I’m a Computer Science student at Pir Mehr Ali Shah Arid Agriculture University, Rawalpindi. My journey brings together hands-on mobile development, MERN Stack skills, and over two years of freelance digital marketing and business development experience.",
  goal: "Currently building My Recipe Teacher and developing my AI application skills through ASPIRE Pakistan. I’m seeking a part-time role at a software house where I can contribute to real projects while completing my degree.",
  skills: [
    {
      title: "Development",
      items: ["React Native", "Android Development", "MERN Stack"],
      note: "Currently building with React Native",
    },
    {
      title: "Generative AI",
      items: [
        "Prompt Engineering",
        "Vibe Coding",
        "AI Application Development",
        "RAG Foundations",
        "Agentic AI",
        "Business Automation",
      ],
      note: "Agentic AI & business automation · currently learning",
    },
    {
      title: "Marketing & Strategy",
      items: [
        "Digital Marketing",
        "On-Page & Technical SEO",
        "Facebook & Google Ads",
        "Canva Design",
        "Video Editing",
        "Client Communication",
        "Networking",
        "Social Media Management",
      ],
      note: "Technical thinking meets business understanding",
    },
  ],
  project: {
    name: "My Recipe Teacher",
    description:
      "A recipe teaching mobile app, currently being built for Android using React Native.",
    technologies: ["React Native", "Android"],
    status: "In development",
    platform: "Android",
  },
  experience: [
    {
      title: "Business Developer (Intern)",
      organization: "DevRollin",
      duration: "6 months",
      points: [
        "Promoted the company’s brand on social media, contributing to its online growth.",
        "Handled outreach and deal-closing, successfully completing multiple deals.",
        "Developed practical experience in networking, client relations, and business communication.",
      ],
    },
    {
      title: "Digital Marketing Freelancer",
      organization: "Fiverr",
      duration: "2021 – 2023",
      points: [
        "Delivered digital marketing and design projects for national and international clients.",
        "Planned and ran Facebook and Google Ads campaigns, refining targeting and creatives based on performance.",
        "Performed on-page SEO and managed client communication, scope, and delivery timelines independently.",
      ],
    },
  ],
  education: [
    {
      title: "BS Computer Science",
      organization: "Pir Mehr Ali Shah Arid Agriculture University, Rawalpindi",
      detail: "Currently in 5th Semester · CGPA: 3.39",
    },
    { title: "FSc Pre-Medical", organization: "Superior Group of Colleges", detail: "81%" },
    {
      title: "Matriculation",
      organization: "Govt Boys High School Kala, D.G. Khan",
      detail: "91%",
    },
  ],
  training: {
    title: "Generative AI Training Program",
    organization: "ASPIRE Pakistan (Pak Angels × HEC)",
    duration: "Nov 2026 – Present",
    description:
      "A structured 6-week program covering AI foundations, prompt engineering, AI application development, RAG, agentic AI, and business automation. Includes expert sessions, quizzes, and a final hackathon.",
  },
  languages: [
    { name: "English", level: "Intermediate" },
    { name: "Urdu", level: "Native" },
    { name: "Punjabi", level: "Intermediate" },
  ],
};
