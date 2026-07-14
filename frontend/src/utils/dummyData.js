export const dummyData = {
  personalInfo: {
    fullName: "Alex Johnson",
    email: "alex.johnson@example.com",
    phone: "+1 234-567-8900",
    location: "San Francisco, CA",
    githubURL: "github.com/alexj",
    linkedinURL: "linkedin.com/in/alexj",
    summary:
      "Passionate Software Engineer with 5+ years of experience in building scalable web applications. Proficient in React, Node.js, and cloud technologies. Strong problem-solving skills and a proven track record of delivering high-quality software solutions.",
  },
  education: [
    {
      school: "University of California, Berkeley",
      degree: "B.S. in Computer Science",
      percentage: "90",
      startDate: "2018-08",
      endDate: "2022-05",
      cgpa: "3.8",
    },
  ],
  experience: [
    {
      company: "Tech Solutions Inc.",
      designation: "Frontend Developer",
      isCurrentCompany: true,
      startDate: "2022-06",
      endDate: "",
      desc: "Developed and maintained responsive web applications using React.js. Collaborated with UX designers to implement polished user interfaces. Reduced load times by 40% through code splitting and lazy loading.",
    },
    {
      company: "WebDev Agency",
      designation: "Junior Developer",
      isCurrentCompany: false,
      startDate: "2020-05",
      endDate: "2022-05",
      desc: "Assisted in building client websites using HTML, CSS, and basic JavaScript. Wrote comprehensive unit tests yielding 85% code coverage.",
    },
  ],
  projects: [
    {
      title: "E-Commerce Platform",
      technologies: ["React", "Node.js", "MongoDB"],
      githubURL: "github.com/alexj/ecommerce",
      deployLink: "ecommerce-demo.com",
      desc: "Built a full-stack e-commerce platform with stripe integration. Handled complete authentication flows and real-time inventory updates via WebSockets.",
    },
    {
      title: "Task Management API",
      technologies: ["Express", "PostgreSQL", "Prisma"],
      githubURL: "github.com/alexj/task-api",
      deployLink: "api-docs.alexj.com",
      desc: "Designed a RESTful API with automated CI/CD deployment. Achieved 99.9% uptime over a 12-month period.",
    },
  ],
  skills: {
    technical: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Node.js",
      "Python",
      "SQL",
    ],
    soft: ["Team Leadership", "Agile Methodology", "Communication"],
    tools: ["Git", "Docker", "AWS", "Figma", "VS Code"],
  },
};
