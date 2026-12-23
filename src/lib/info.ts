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
    technologies: string;
    links: ProjectLink[];
    title: string;
    description: string;
};

export type Experience = {
    id: string;
    employer: string;
    role: string;
    technologies: string;
    type: string;
    startMonth: string;
    endMonth: string;
    description: string;
    linkedinUrl?: string;
};

const projects: Project[] = [
    {
        id: "saambha",
        technologies: "Rust,AI Agents,GTK",
        links: [
            {
                url: "https://github.com/anujdhillxn/saambha",
                icon: IconGithub,
            },
        ],
        title: "Saambha",
        description:
            "A tiny AI agent that lives on the Linux desktop as a floating dot. Talk or type to it, and it opens apps, plays music, changes settings and learns new skills. It runs local models or plugs into Claude Code, Codex and Antigravity. Written in Rust, it takes 12 MB and sits idle at 21 MB of memory.",
    },
    {
        id: "lucive",
        technologies: "TypeScript,React Native,Java,Python,Django,PostgreSQL",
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
        technologies: "JavaScript,React,Node.js,Electron,Web Scraping",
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
        technologies: "TypeScript,AI Agents,Playwright,Node.js,Express,MongoDB",
        links: [
            {
                url: "https://github.com/anujdhillxn/igbot",
                icon: IconGithub,
            },
        ],
        title: "Instagram Bot",
        description:
            "Runs Instagram accounts with AI agents that use a real browser. On a schedule, they find posts, edit pictures and reels, and draft captions and comments. No post or comment goes out until I approve it, and the agents learn from what I turn down.",
    },
];

const experiences: Experience[] = [
    {
        id: "millennium",
        employer: "Millennium",
        role: "Software Engineer - Enterprise Risk Tech",
        technologies: "Python,Dash,React,FastAPI,AWS,Docker,Kubernetes",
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
        technologies: "Java,Spring,Git,React,JavaScript,TypeScript,C++,MS SQL Server",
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
};
