# ChemView 3D — Interactive Molecular Structure Explorer

**Live Demo:** [https://yajatjadhav.github.io/chemview-3d/](https://yajatjadhav.github.io/chemview-3d/)

An interactive browser-based 3D molecular visualization tool built to explore organic and biological structures using WebGL (`3Dmol.js`) and the NCBI PubChem REST API.

## Key Features
- **Live PubChem Search:** Query any chemical compound by name to fetch and render its 3D conformer, molecular formula, molar mass, and IUPAC nomenclature in real time.
- **Interactive Atom Inspector:** Click any atom in the 3D viewport to inspect its element name, atomic symbol, index, and 3D spatial coordinates.
- **Multiple Visualization Modes:** Toggle between Ball-and-Stick, Space-Filling (van der Waals), and Stick representations with automated Y-axis rotation.
- **Curated Organic & Biological Presets:** Instant access to foundational molecules including Caffeine, Aspirin, D-Glucose, Benzene, L-Alanine, Dopamine, Cholesterol, and Capsaicin.

## Tech Stack
- **Frontend:** HTML5, CSS3 (CSS Grid), Vanilla JavaScript (ES6+)
- **3D Rendering:** 3Dmol.js (WebGL)
- **Data Source:** NCBI PubChem PUG REST API
- **Hosting:** GitHub Pages
