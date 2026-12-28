# LAFIA: Mini Clinical Data Platform

Dumroo Hackathon 2026, Problem 3. LAFIA turns four raw CSV files into one clean, private MySQL database that
researchers can query. The interface is in French.

**Answer to the research question: 66 patients.**

Demo (90 seconds): [watch the video](https://cdn.jsdelivr.net/gh/EllaDev2026/lafia@d99b741/docs/LAFIA_Demo.mp4). Online version (saved totals only): [lafia-jet.vercel.app](https://lafia-jet.vercel.app). Design, limits and AI log: [DESIGN.md](DESIGN.md).

## Requirements

- Node.js 22 or later
- MySQL 8. LAFIA finds `mysqld` in the PATH or in MAMP and starts its own private local database on port 3307,
  so there is nothing to configure. To use another MySQL server, copy `backend/.env.example` to `backend/.env`.

Tested on macOS with Node 26 and MySQL 8.0. Not tested on Windows or Linux, nor with Docker.

No MySQL on your computer? With Docker, start one and put these three lines in `backend/.env`:

```bash
docker run -d --name lafia-mysql -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -p 127.0.0.1:3308:3306 mysql:8.0
```

```
DB_HOST=127.0.0.1
DB_PORT=3308
DB_USER=root
```

## Run

```bash
npm run setup                                  # once: installs packages and builds the interface
npm run pipeline -- --data /path/to/folder     # loads, cleans, anonymizes, answers the question
npm start                                      # opens the application on http://localhost:3001
```

The folder must contain `patients.csv`, `conditions.csv`, `medications.csv` and `observations.csv`. The full data
set (1.9 million rows) takes about one minute. Files can also be added from the application itself.

```bash
npm run bad-inputs     # shows how the pipeline responds to 11 rejected rows, 2 corrected rows and 2 unsafe queries
npm test               # 15 automated tests
```

The login page is a demonstration: it accepts any well-formed email and phone number and protects nothing.
The server only accepts connections from the same computer.

## Organisation

| Folder | Role |
|---|---|
| `backend/src/pipeline.js` | Reads the files, applies the rules, fills the database |
| `backend/src/clean.js`, `rules.js` | Cleaning rules and their explanations |
| `backend/src/labs.js`, `drugs.js`, `dates.js` | Units, generic names, dates |
| `backend/src/privacy.js` | Stable made-up IDs and date shifting |
| `backend/src/cohorts.js` | Counts patients and refuses unsafe answers |
| `backend/src/app.js` | Query API |
| `backend/tests/` | Tests and bad inputs |
| `frontend/src/` | React interface |
| `api/` | Online version (Vercel): saved totals only, no patient data, answers only the research question |

Every rejected row is recorded with its file, line, rule and reason in the `rejections` table and in
`backend/output/lignes-rejetees.csv`, without any patient ID.

## Query API

| Route | Answer |
|---|---|
| `GET /api/research/hackathon-question` | The answer to the research question |
| `POST /api/research/query` | A count by diagnosis, drug and/or lab value |
| `GET /api/cleaning` | Rows affected by each rule |
| `GET /api/catalog` | Codes shared by at least 10 patients |

```json
{ "diagnosis": { "code": "44054006" },
  "medication": { "code": "metformin", "minAge": 18 },
  "lab": { "code": "4548-4", "operator": "gt", "value": 5.7, "unit": "%", "afterMedication": true } }
```

Data source: Coherent Data Set, MITRE, CC BY 4.0. The data is not included in this repository.
