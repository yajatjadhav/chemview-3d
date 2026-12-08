# ChemView 3D — Molecular Structure & Bond-Distance Bench

**Live Web App:** [https://yajatjadhav.github.io/chemview-3d/](https://yajatjadhav.github.io/chemview-3d/)

ChemView 3D is an interactive, browser-based molecular visualization and stereochemistry bench built to explore 3D chemical structures, functional groups, and interatomic distances without installing desktop software.

### Key Features
- **Live NCBI PubChem Search:** Dynamically queries the PubChem PUG REST API to fetch 3D SDF conformers, molecular formulas, molar mass, and IUPAC nomenclature for any indexed compound.
- **Interactive Bond-Distance Ruler:** Click any two atoms in the 3D viewport to draw a vector line and calculate exact interatomic distances in Ångströms ($\text{\AA}$).
- **Multiple WebGL Render Modes:** Toggle between Ball-and-Stick, Space-Filling (van der Waals), and Stick representations with optional atom element labels, auto-spin, and PNG snapshot export.
- **Curated Chemistry Bench Notes:** Includes 8 organic and biological molecules (Caffeine, Aspirin, D-Glucose, Benzene, L-Alanine, Dopamine, Cholesterol, Capsaicin) with stereochemical and structural commentary.

### Tech Stack
- **Frontend:** HTML5, CSS3 (Responsive Swiss-Grid UI with Light & Dark themes), Vanilla JavaScript (ES6+)
- **3D Rendering & Data:** `3Dmol.js` (WebGL), NCBI PubChem REST API
