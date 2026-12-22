import {
    IconCodechef,
    IconCodeforces,
    IconGithub,
    IconInstagram,
    IconLeetcode,
    IconLink,
    IconLinkedin,
} from "./icons";

export type ProjectLink = {
    url: string;
    icon: string;
};

export type Project = {
    id: string;
    skills: string;
    links: ProjectLink[];
    title: string;
    description: string;
};

export type Experience = {
    id: string;
    employer: string;
    role: string;
    skills: string;
    type: string;
    startMonth: string;
    endMonth: string;
    description: string;
    linkedinUrl?: string;
};

const projects: Project[] = [
    {
        id: "saambha",
        skills: "Rust,AI Agents,Claude",
        links: [
            {
                url: "https://github.com/anujdhillxn/saambha",
                icon: IconGithub,
            },
        ],
        title: "Saambha",
        description:
            "Voice assistant for the Linux desktop: speak from a hotkey, your phone or your watch, and an AI agent (Claude Code, or a local model) does it on the desktop and answers aloud. One Rust process with a small animated dot that shows what it's doing; the phone and watch double as an air mouse.",
    },
    {
        id: "ions",
        skills: "Rust",
        links: [
            {
                url: "https://github.com/anujdhillxn/ions-rs",
                icon: IconGithub,
            },
            {
                url: "https://www.npmjs.com/package/ions-rs",
                icon: IconLink,
            },
        ],
        title: "Ions.rs",
        description:
            "Charged particles that attract, repel and trail, simulated in Rust and drawn on the GPU: the background you're seeing right now, and my lock screen.",
    },
    {
        id: "lucive",
        skills: "Typescript,React Native,Java,Python,Django,PostgreSQL",
        links: [
            {
                url: "https://github.com/anujdhillxn/lucive",
                icon: IconGithub,
            },
            {
                url: "/lucive",
                icon: IconLink,
            },
        ],
        title: "Lucive",
        description:
            "Android app for a digital detox: it tracks screen time by day, hour and session, and lets you set limits with a partner, whose approval any change needs.",
    },
    {
        id: "agnocpeed",
        skills: "Javascript,ReactJS,NodeJS,ElectronJS,Web Scraping",
        links: [
            {
                url: "https://github.com/anujdhillxn/agnocpeed",
                icon: IconGithub,
            },
            {
                url: "https://codeforces.com/blog/entry/108609",
                icon: IconCodeforces,
            },
        ],
        title: "Agnocpeed",
        description:
            "Desktop app for competitive programming: read problems, run the sample tests, follow live standings and hear how submissions went, all in one window.",
    },
    {
        id: "igbot",
        skills: "Javascript,Typescript,NodeJS,ExpressJS,Web Scraping,MongoDB",
        links: [
            {
                url: "https://github.com/anujdhillxn/igbot",
                icon: IconGithub,
            },
        ],
        title: "Instagram Bot",
        description:
            "Automated bot for instagram for posting, scraping and gathering followers",
    },
];

const experiences: Experience[] = [
    {
        id: "millennium",
        employer: "Millennium",
        role: "Software Engineer - Enterprise Risk Tech",
        skills: "Python,Dash,React,FastAPI,AWS,Docker,Kubernetes",
        type: "Full-time",
        startMonth: "June 2025",
        endMonth: "Present",
        description: `Building AI-powered interfaces for risk managers and the CIO office with Python and React.`,
        linkedinUrl: 'https://www.linkedin.com/company/millennium-management/posts/?feedView=all'
    },
    {
        id: "anz",
        employer: "ANZ Bank",
        role: "Fullstack Developer - Front Office Quant Tech",
        skills: "Java,Spring,Git,ReactJS,Javascript,Typescript,C++,MS SQL Server",
        type: "Full-time",
        startMonth: "June 2022",
        endMonth: "June 2025",
        description: `Built tools for traders and quants using Spring and React.`,
        linkedinUrl: 'https://www.linkedin.com/company/anz/posts/?feedView=all'
    },
];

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
    allSkills: [
        ...new Set(
            [...projects, ...experiences]
                .map((project) => project.skills)
                .join(",")
                .split(",")
                .map((skill) => skill.trim())
        ),
    ],
};
