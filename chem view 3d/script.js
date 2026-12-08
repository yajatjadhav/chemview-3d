// Curated molecules connected to Semester 1 Organic Chemistry & Biology
const MOLECULES = [
  {
    name: "Caffeine",
    cid: "2519",
    formula: "C₈H₁₀N₄O₂",
    mass: "194.19 g/mol",
    groups: "Amide, Alkene, Imidazole Ring",
    desc: "Natural alkaloid stimulant that blocks adenosine receptors, preventing drowsiness."
  },
  {
    name: "Aspirin",
    cid: "2244",
    formula: "C₉H₈O₄",
    mass: "180.16 g/mol",
    groups: "Carboxylic Acid, Ester, Aromatic Ring",
    desc: "Common analgesic and anti-inflammatory drug synthesized by acetylating salicylic acid."
  },
  {
    name: "D-Glucose",
    cid: "5793",
    formula: "C₆H₁₂O₆",
    mass: "180.16 g/mol",
    groups: "Aldehyde (open-chain), Multiple Hydroxyl (-OH) groups",
    desc: "Primary cellular fuel for glycolysis and ATP production across living organisms."
  },
  {
    name: "Benzene",
    cid: "241",
    formula: "C₆H₆",
    mass: "78.11 g/mol",
    groups: "Conjugated Aromatic Ring (sp² hybridized)",
    desc: "Planar ring with delocalized π-electrons; the foundational structure of aromatic organic chemistry."
  },
  {
    name: "L-Alanine",
    cid: "5950",
    formula: "C₃H₇NO₂",
    mass: "89.09 g/mol",
    groups: "Amine (-NH₂), Carboxylic Acid (-COOH), Chiral α-Carbon",
    desc: "Non-polar α-amino acid used as a building block in protein synthesis."
  },
  {
    name: "Dopamine",
    cid: "681",
    formula: "C₈H₁₁NO₂",
    mass: "153.18 g/mol",
    groups: "Catechol (2 Phenolic -OH), Primary Amine",
    desc: "Key neurotransmitter regulating reward, motivation, and motor control in the brain."
  },
  {
    name: "Cholesterol",
    cid: "5997",
    formula: "C₂₇H₄₆O",
    mass: "386.65 g/mol",
    groups: "Steroid Tetracyclic Core, Secondary Alcohol, Alkene",
    desc: "Essential lipid maintaining eukaryotic cell membrane fluidity and precursor to steroid hormones."
  },
  {
    name: "Capsaicin",
    cid: "1548943",
    formula: "C₁₈H₂₇NO₃",
    mass: "305.41 g/mol",
    groups: "Phenol, Ether, Amide, Alkene",
    desc: "Active compound in chili peppers that binds TRPV1 heat-receptor channels on sensory neurons."
  }
];

let viewer = null;
let currentStyle = "ballstick";
let isSpinning = false;

// Initialize the 3Dmol WebGL viewer
window.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("viewer-container");
  viewer = $3Dmol.createViewer(container, { backgroundColor: "#020617" });

  renderMoleculeButtons();
  setupControls();
  loadMolecule(MOLECULES[0]); // Load Caffeine by default
});

function renderMoleculeButtons() {
  const list = document.getElementById("molecule-list");
  MOLECULES.forEach((mol, index) => {
    const btn = document.createElement("button");
    btn.className = "mol-btn" + (index === 0 ? " active" : "");
    btn.textContent = mol.name;
    btn.onclick = () => {
      document.querySelectorAll(".mol-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      loadMolecule(mol);
    };
    list.appendChild(btn);
  });
}

function loadMolecule(mol) {
  // Update right-hand info panel
  document.getElementById("mol-name").textContent = mol.name;
  document.getElementById("mol-formula").textContent = mol.formula;
  document.getElementById("mol-mass").textContent = mol.mass;
  document.getElementById("mol-groups").textContent = mol.groups;
  document.getElementById("mol-desc").textContent = mol.desc;

  // Clear old model and download 3D structure from PubChem CID
  viewer.clear();
  $3Dmol.download(`cid:${mol.cid}`, viewer, {}, () => {
    applyStyle(currentStyle);
    viewer.zoomTo();
    viewer.render();
  });
}

function applyStyle(style) {
  currentStyle = style;
  viewer.setStyle({}, {}); // Reset style

  if (style === "ballstick") {
    viewer.setStyle({}, {
      stick: { radius: 0.16, colorscheme: "Jmol" },
      sphere: { scale: 0.3, colorscheme: "Jmol" }
    });
  } else if (style === "sphere") {
    viewer.setStyle({}, {
      sphere: { colorscheme: "Jmol" }
    });
  } else if (style === "stick") {
    viewer.setStyle({}, {
      stick: { radius: 0.22, colorscheme: "Jmol" }
    });
  }
  viewer.render();
}

function setupControls() {
  document.querySelectorAll(".style-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".style-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      applyStyle(btn.dataset.style);
    };
  });

  const spinBtn = document.getElementById("spin-btn");
  spinBtn.onclick = () => {
    isSpinning = !isSpinning;
    viewer.spin(isSpinning ? "y" : false, 0.8);
    spinBtn.textContent = `Auto-Spin: ${isSpinning ? "ON" : "OFF"}`;
  };
}