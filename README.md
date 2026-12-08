# CampusAssist 🎓

**An Intelligent Campus Assistance Platform**

CampusAssist is a web-based campus assistance application designed to help college students identify the appropriate department for their problems and receive structured, actionable guidance.

## 🌐 Live Demo

**[Visit CampusAssist](https://campusassist-gamma.vercel.app/)**

## 🎯 Chosen Vertical

**Campus**

## ❗ Problem Statement

College students often struggle to identify the appropriate department for administrative and academic issues. They may not know whom to contact, which procedures to follow, or what documents are required.

This lack of accessible and organized information can make resolving routine campus-related problems unnecessarily difficult.

## 💡 Proposed Solution

CampusAssist provides a centralized assistance platform that accepts student queries, classifies their problems, recommends relevant campus departments, and provides actionable next steps.

## 👥 Target Audience

- College students
- Students seeking administrative guidance
- Students looking for campus procedures and FAQs

## ⚙️ Key Features

- **Problem Submission:** Students can describe their issues and select relevant categories.
- **Intelligent Classification:** Uses weighted keyword, phrase, synonym and context matching to identify relevant issue categories.
- **Department Recommendation:** Suggests the most relevant department and explains the recommendation.
- **Actionable Guidance:** Provides step-by-step checklists and relevant document suggestions.
- **Knowledge Base:** Searchable campus FAQs and procedures.
- **Query History:** Stores previous queries locally using browser localStorage.
- **Graceful Error Handling:** Handles ambiguous, unsupported and emergency-related queries.

## 🧠 How It Works

1. The student submits a campus-related problem.
2. The application validates and processes the input.
3. A rule-based classification system evaluates relevant keywords, phrases, synonyms and other matching signals.
4. The system identifies the most relevant issue category and department.
5. The application displays its recommendation, explanation and actionable guidance.
6. Previous queries can be accessed through locally stored history.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| JSON | Structured campus information |
| localStorage | Local query history |

## 🚀 Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/)
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/sighduck33/campusassist.git
```

Navigate into the project directory:

```bash
cd campusassist
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## 📁 Project Structure

```text
campusassist/
├── src/
│   ├── components/
│   ├── data/
│   ├── lib/
│   ├── types/
│   ├── App.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 📋 Assumptions and Limitations

- Campus directory information is illustrative demo data and is not an official institutional directory.
- Department contact details are placeholders.
- Recommendations are based on the application's locally maintained knowledge base and rule-based classification logic.
- Query history is stored locally in the user's browser.
- The application does not currently connect to an official college administration system.
- Users should independently verify important administrative procedures with their institution.
- CampusAssist does not replace official emergency services or institutional emergency procedures.

## 🔒 Security and Privacy

- No real student credentials are required for the demonstration.
- Query history is stored locally in the browser.
- No API keys or credentials should be committed to the public repository.

## 👨‍💻 Developer

**Harshit**

Developed as an individual hackathon project for the Hack2skill challenge:

**Campus & Industries | Build Smarter Ecosystems**

---

*CampusAssist aims to make campus information more accessible through structured guidance and explainable decision-making.*
