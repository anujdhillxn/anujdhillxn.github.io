// Writes experience.tex and projects.tex, which PlushCV.tex reads, from src/lib/work.json.

import { readFileSync, writeFileSync } from "node:fs";
import { marks } from "../src/lib/marks.js";

const here = (path) => new URL(path, import.meta.url);
const { experiences, projects } = JSON.parse(readFileSync(here("../src/lib/work.json"), "utf8"));

const SPECIAL = { "\\": "\\textbackslash{}", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}" };
const escaped = (text) => text.replace(/[\\~^&%$#_{}]/g, (c) => SPECIAL[c] ?? `\\${c}`).replaceAll("'", "’");
const url = (address) => address.replace(/[%#&]/g, "\\$&");

const point = (text) =>
    marks(text)
        .map(({ text, strong }) => (strong ? `\\textbf{${escaped(text)}}` : escaped(text)))
        .join("");
const items = (points) => points.map((text) => `\\item ${point(text)}`);
const onResume = ({ showOn }) => !showOn || showOn.includes("resume");

const experience = (job, i) => [
    `\\runsubsection{${escaped(job.fullName ?? job.employer)}}`,
    `\\descript{\\\\${escaped(job.role)}}`,
    `\\location{${job.from} – ${job.to} | ${escaped(job.place)}}`,
    ...(i ? [] : ["\\vspace{\\topsep} % Hacky fix for awkward extra vertical space"]),
    "\\begin{tightemize}",
    "\\sectionsep",
    ...items(job.points),
    "\\end{tightemize}",
    "\\sectionsep",
    "",
];

const project = ({ title, tagline, links, points }) => [
    `\\runsubsection{\\href{${url(links[0])}}{${escaped(title)} - ${escaped(tagline)}}}`,
    "\\vspace{\\dimexpr\\topsep-2pt\\relax} % match Experience timeline-to-bullet gap",
    "\\begin{tightemize}",
    ...items(points),
    "\\end{tightemize}",
    "\\sectionsep",
];

const write = (name, all, shown) => writeFileSync(here(name), all.filter(onResume).flatMap(shown).join("\n") + "\n");
write("experience.tex", experiences, experience);
write("projects.tex", projects, project);
