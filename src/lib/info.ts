import {
    IconCodechef,
    IconCodeforces,
    IconGithub,
    IconInstagram,
    IconLeetcode,
    IconLinkedin,
} from "./icons";
import work from "./work.json";

/** Where a job or project shows: on both, unless it says. */
type Shown = { showOn?: string[] };

export type Project = Shown & {
    id: string;
    title: string;
    tagline: string;
    links: string[];
    technologies: string[];
    points: string[];
};

export type Experience = Shown & {
    id: string;
    employer: string;
    /** What the resume calls the employer, if not the same. */
    fullName?: string;
    role: string;
    from: string;
    to: string;
    place: string;
    linkedin?: string;
    technologies: string[];
    points: string[];
};

const onSite = ({ showOn }: Shown) => !showOn || showOn.includes("site");
const projects = (work.projects as Project[]).filter(onSite);
const experiences = (work.experiences as Experience[]).filter(onSite);

const links = [
    {
        url: "https://www.instagram.com/anujdhillxn/",
        icon: IconInstagram,
    },
    {
        url: "https://www.linkedin.com/in/anujdhillxn/",
        icon: IconLinkedin,
    },
    {
        url: "https://github.com/anujdhillxn",
        icon: IconGithub,
    },
    {
        url: "https://codeforces.com/profile/anujdhillxn",
        icon: IconCodeforces,
    },
    {
        url: "https://www.codechef.com/users/anujdhillxn",
        icon: IconCodechef,
    },
    {
        url: "https://leetcode.com/anujdhillxn/",
        icon: IconLeetcode,
    },
];

export const info = {
    cvLink: "/Anuj%20Dhillon%20Resume.pdf",
    email: "anuj.dhillon.14@gmail.com",
    links,
    projects,
    experiences,
};
