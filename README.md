# Company Profile

Put your company into words. A Claude Code plugin with four guided commands that interview you about your company and product strategy, then write the answers to disk as atomic, git-tracked markdown files.

The point isn't a form to fill in — it's a thorough, slightly uncomfortable conversation that leaves you with a written, versioned source of truth for what your company actually is.

## Commands

| Command | What it does |
|---------|--------------|
| `/init-company` | Interview → `company/` strategy files (problem, north-star, vision, goal, why-us-now, assumptions) |
| `/improve-company` | Revisit one section, close its open gaps, record the added depth |
| `/init-product <name>` | Interview → `company/products/<name>/` positioning (audience, solution, USP, market-positioning, assumptions) |
| `/improve-product [name]` | Deepen one section of one product |

Everything Claude does — asking adaptive follow-ups when an answer is vague, extracting the implicit assumptions your strategy bets on, writing the files, committing them — happens in the conversation. There's no code to run; the commands are instructions Claude follows.

## Install

From Claude Code:

```
/plugin marketplace add ARC345/company-profile-skill
/plugin install company-profile
```

Then, in any project where you want the profile to live:

```
/init-company
```

## What it produces

```
company/
├── problem.md
├── north-star.md
├── vision.md
├── goal.md
├── why-us-now.md
├── assumptions.md
└── products/
    └── <product>/
        ├── target-audience.md
        ├── solution.md
        ├── usp.md
        ├── market-positioning.md
        └── assumptions.md
```

Each file carries YAML frontmatter tracking `depth` (1–3), `status`, `runs`, and open `gaps`, so re-running `/improve-*` picks up exactly where you left off. Plain markdown, so any repo in your org can read it and any tool can parse it.

## Design

Files are atomic (one concern each) and the whole thing is just markdown in git — no database, no lock-in. The strategy behind the questions and file layout lives in [`docs/superpowers/specs`](docs/superpowers/specs/).

## License

MIT
