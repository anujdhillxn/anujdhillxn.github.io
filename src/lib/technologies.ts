import { planets } from "./space/world";

/** What I work with: each kind is a planet, and its technologies are the moons. */
export const technologies = [
    { kind: "Languages", names: ["Rust", "Java", "TypeScript", "Python"] },
    { kind: "Backend", names: ["Spring", "FastAPI", "Node.js", "Django"] },
    { kind: "Databases", names: ["PostgreSQL", "MongoDB", "SQL Server"] },
    { kind: "Frontend", names: ["React", "React Native"] },
    { kind: "Cloud", names: ["AWS", "Docker", "Kubernetes"] },
    { kind: "AI", names: ["Claude", "Agents", "Local Models"] },
].map((each, i) => ({ ...each, planet: planets[i] }));
