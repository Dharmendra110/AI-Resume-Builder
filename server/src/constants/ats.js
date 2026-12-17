export const ATS_ENGINE_VERSION = "1.2.0";

export const ATS_WEIGHTS = Object.freeze({
  completeness: 20,
  keywords: 25,
  skills: 20,
  experience: 15,
  formatting: 10,
  content: 10,
});

export const ATS_CATEGORY_LABELS = {
  completeness: "Resume Completeness",
  keywords: "Keyword Matching",
  skills: "Skills Relevance",
  experience: "Experience Evidence",
  formatting: "Formatting Compatibility",
  content: "Content Quality",
};

export const ATS_LIMITS = Object.freeze({
  jobDescription: 15000,
  maxKeywords: 100,
  maxHistoryPageSize: 50,
  maxRecommendations: 30,
});

export const ATS_SKILL_ALIASES = {
  JavaScript: ["javascript", "js", "ecmascript"],

  TypeScript: ["typescript", "ts"],

  React: ["react", "react.js", "reactjs"],

  "React Native": ["react native", "react-native"],

  "Node.js": ["node.js", "nodejs", "node js"],

  "Express.js": ["express", "express.js", "expressjs", "express js"],

  Redux: ["redux"],

  "Redux Toolkit": ["redux toolkit", "rtk"],

  "Context API": ["context api", "react context"],

  Mongoose: ["mongoose", "mongoose odm"],

  MongoDB: ["mongodb", "mongo db"],

  PostgreSQL: ["postgresql", "postgres"],

  "Next.js": ["next.js", "nextjs", "next js"],

  "REST API": [
    "rest api",
    "rest apis",
    "restful api",
    "restful apis",
    "restful web services",
  ],

  "Socket.IO": ["socket.io", "socket io", "socketio"],

  WebSocket: ["websocket", "websockets", "web socket"],

  Jest: ["jest"],

  Vitest: ["vitest"],

  Playwright: ["playwright"],

  Supertest: ["supertest"],

  Zod: ["zod"],

  "GitHub Actions": ["github actions"],

  Vite: ["vite"],

  OAuth: ["oauth", "oauth2", "oauth 2.0"],

  Linux: ["linux"],

  Postman: ["postman"],

  GraphQL: ["graphql"],

  "Tailwind CSS": ["tailwind css", "tailwindcss"],

  Git: ["git"],

  GitHub: ["github"],

  HTML: ["html", "html5"],

  CSS: ["css", "css3"],

  SQL: ["sql"],

  MySQL: ["mysql"],

  Redis: ["redis"],

  Docker: ["docker"],

  Kubernetes: ["kubernetes", "k8s"],

  AWS: ["aws", "amazon web services"],

  Python: ["python"],

  Java: ["java"],

  "C++": ["c++"],

  "C#": ["c#"],

  ".NET": [".net", "dotnet"],

  JWT: ["jwt", "json web token", "json web tokens"],

  "CI/CD": ["ci/cd", "continuous integration", "continuous delivery"],

  "Unit Testing": ["unit testing", "unit tests"],

  Agile: ["agile"],

  Communication: ["communication", "communication skills"],

  Teamwork: ["teamwork", "team collaboration"],

  "Problem Solving": ["problem solving", "problem-solving"],
};

export const ACTION_VERBS = [
  "developed",
  "built",
  "created",
  "implemented",
  "designed",
  "integrated",
  "optimized",
  "managed",
  "improved",
  "maintained",
  "collaborated",
  "tested",
  "deployed",
  "automated",
  "resolved",
  "configured",
  "refactored",
  "analyzed",
  "supported",
  "documented",
];

export const ATS_TEMPLATE_PROFILES = {
  classic: { readingOrderRisk: false },
  modern: { readingOrderRisk: true },
  minimal: { readingOrderRisk: false },
  developer: { readingOrderRisk: false },
  fresher: { readingOrderRisk: false },
  executive: { readingOrderRisk: false },
};
