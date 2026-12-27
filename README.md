# JT Esports

Source for [jtesports.com](https://jtesports.com), an independent analytics publication for professional League of Legends.

## What is here

- **[Death map](https://jtesports.com)**: where professional players died in 2026, placed by kill position and labeled by kind. The labeling rules have not been checked independently.
- **[CAR Index](https://jtesports.com/index/)**: Contribution Above Replacement, a league-relative rating of individual players. [Method and limits](https://jtesports.com/what-is-car).
- **[Charts](https://jtesports.com/charts/)**: record against skill estimate, and other positioning views.
- **[Stories](https://jtesports.com/stories/)**: long-form analysis built on the index.

## Data

The player and team tables live in [CARmodel](https://github.com/JC070102/CARmodel), which the site reads at load time. Event datasets for MSI 2026 are in [`data/`](data/). Match data comes from [Oracle's Elixir](https://oracleselixir.com).

## How it is built

Static HTML, CSS and JavaScript, served from this repository at jtesports.com.
