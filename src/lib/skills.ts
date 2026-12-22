import { info } from "./info";

export type Skill = {
    name: string;
    symbol: string;
    /** -1: used at work, 1: used in projects, 0: both. */
    charge: -1 | 0 | 1;
    usedIn: string[];
};

const symbols: Record<string, string> = {
    "AI Agents": "Ai",
    AWS: "Aw",
    "C++": "C+",
    Claude: "Cl",
    Dash: "Da",
    Django: "Dj",
    Docker: "Do",
    Electron: "El",
    Express: "Ex",
    FastAPI: "Fa",
    Git: "Gi",
    Java: "Ja",
    JavaScript: "Js",
    Kubernetes: "K8",
    MongoDB: "Mo",
    "MS SQL Server": "Ms",
    "Node.js": "No",
    PostgreSQL: "Pg",
    Python: "Py",
    React: "Re",
    "React Native": "Rn",
    Rust: "Ru",
    Spring: "Sp",
    TypeScript: "Ts",
    "Web Scraping": "Ws",
};

const has = (skills: string, name: string) =>
    skills.split(",").some((skill) => skill.trim() === name);

export const skills: Skill[] = info.allSkills.map((name) => {
    const jobs = info.experiences.filter((job) => has(job.skills, name)).map((job) => job.employer);
    const projects = info.projects
        .filter((project) => has(project.skills, name))
        .map((project) => project.title);
    return {
        name,
        symbol: symbols[name] ?? name.slice(0, 2),
        charge: jobs.length && projects.length ? 0 : jobs.length ? -1 : 1,
        usedIn: [...jobs, ...projects],
    };
});
