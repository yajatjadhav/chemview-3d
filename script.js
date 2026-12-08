const ELEMENT_NAMES = {
  H: "Hydrogen (White)", C: "Carbon (Grey)", N: "Nitrogen (Blue)", O: "Oxygen (Red)",
  F: "Fluorine (Green)", P: "Phosphorus (Orange)", S: "Sulfur (Yellow)", Cl: "Chlorine (Green)",
  Br: "Bromine (Dark Red)", I: "Iodine (Violet)", Na: "Sodium", Mg: "Magnesium", Fe: "Iron"
};

const MOLECULES = [
  {
    name: "Caffeine",
    cid: "2519",
    formula: "C8H10N4O2",
    mass: "194.19 g/mol",
    groups: "Amide, Alkene, Imidazole Ring",
    desc: "Natural alkaloid stimulant that blocks adenosine receptors, preventing drowsiness."
  },
  {
    name: "Aspirin",
    cid: "2244",
    formula: "C9H8O4",
    mass: "180.16 g/mol",
    groups: "Carboxylic Acid, Ester, Aromatic Ring",
    desc: "Common analgesic and anti-inflammatory drug synthesized by acetylating salicylic acid."
  },
  {
    name: "D-Glucose",
    cid: "5793",
    formula: "C6H12O6",
    mass: "180.16 g/mol",
    groups: "Aldehyde (open-chain), Multiple Hydroxyl (-OH) groups",
    desc: "Primary cellular fuel for glycolysis and ATP production across living organisms."
  },
  {
    name: "Benzene",
    cid: "241",
    formula: "C6H6",
    mass: "78.11 g/mol",
    groups: "Conjugated Aromatic Ring (sp2 hybridized)",
    desc: "Planar ring with delocalized pi-electrons; foundational structure of aromatic chemistry."
  },
  {
    name: "L-Alanine",
    cid: "5950",
    formula: "C3H7NO2",
    mass: "89.09 g/mol",
    groups: "Amine (-NH2), Carboxylic Acid (-COOH), Chiral alpha-Carbon",
    desc: "Non-polar alpha-amino acid used as a building block in protein synthesis."
  },
  {
    name: "Dopamine",
    cid: "681",
    formula: "C8H11NO2",
    mass: "153.18 g/mol",
    groups: "Catechol (2 Phenolic -OH), Primary Amine",
    desc: "Key neurotransmitter regulating reward, motivation, and motor control in the brain."
  },
  {
    name: "Cholesterol",
    cid: "5997",
    formula: "C27H46O",
    mass: "386.65 g/mol",
    groups: "Steroid Tetracyclic Core, Secondary Alcohol, Alkene",
    desc: "Essential lipid maintaining cell membrane fluidity and precursor to steroid hormones."
  },
  {
    name: "Capsaicin",
    cid: "1548943",
    formula: "C18H27NO3",
    mass: "305.41 g/mol",
    groups: "Phenol, Ether, Amide, Alkene",
    desc: "Active compound in chili peppers that binds TRPV1 heat-receptor channels."
  }
];

let viewer = null;
let currentStyle = "ballstick";
let isSpinning = false;

window.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("viewer-container");
  // Pure jet-black (#000000) background for the 3D viewer
  viewer = $3Dmol.createViewer(container, { backgroundColor: "#000000" });

  renderMoleculeButtons();
  setupControls();
  setupThemeToggle();
  setupSearch();
  loadMolecule(MOLECULES[0]);
});

function setupThemeToggle() {
  const themeBtn = document.getElementById("theme-btn");
  themeBtn.onclick = () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  };
}

function renderMoleculeButtons() {
  const list = document.getElementById("molecule-list");
  MOLECULES.forEach((mol, index) => {
    const btn = document.createElement("button");
    btn.className = "mol-btn" + (index === 0 ? " active" : "");
    btn.textContent = mol.name;
    btn.onclick = () => {
      document.querySelectorAll(".mol-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("search-status").textContent = "";
      loadMolecule(mol);
    };
    list.appendChild(btn);
  });
}

async function fetchPubChemSDF(cid) {
  const url3d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/SDF?record_type=3d`;
  const res3d = await fetch(url3d);
  if (res3d.ok) {
    return { sdf: await res3d.text(), is3D: true };
  }
  const url2d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/SDF`;
  const res2d = await fetch(url2d);
  if (res2d.ok) {
    return { sdf: await res2d.text(), is3D: false };
  }
  throw new Error("Structure file unavailable");
}

async function loadMolecule(mol) {
  const status = document.getElementById("search-status");
  document.getElementById("mol-name").textContent = mol.name;
  document.getElementById("mol-formula").textContent = mol.formula;
  document.getElementById("mol-mass").textContent = mol.mass;
  document.getElementById("mol-groups").textContent = mol.groups;
  document.getElementById("mol-desc").textContent = mol.desc;
  document.getElementById("atom-banner").textContent = "Loading structure...";

  try {
    const { sdf, is3D } = await fetchPubChemSDF(mol.cid);
    viewer.clear();
    viewer.setBackgroundColor("#000000");
    viewer.addModel(sdf, "sdf");
    applyStyle(currentStyle);
    enableAtomClick();
    viewer.zoomTo();
    viewer.render();
    document.getElementById("atom-banner").textContent = is3D
      ? "Click any atom on the 3D model to inspect element details"
      : "Loaded 2D structure (3D conformer unavailable) • Click any atom to inspect";
  } catch (err) {
    document.getElementById("atom-banner").textContent = "Could not load 3D model for this compound.";
    if (status) status.textContent = "Structure unavailable on PubChem.";
  }
}

function enableAtomClick() {
  viewer.setClickable({}, true, (atom) => {
    const fullName = ELEMENT_NAMES[atom.elem] || atom.elem;
    const banner = document.getElementById("atom-banner");
    banner.textContent = `Selected Atom: ${fullName} • Symbol: ${atom.elem} • Index #${atom.serial} • XYZ: (${atom.x.toFixed(2)}, ${atom.y.toFixed(2)}, ${atom.z.toFixed(2)})`;
  });
}

function applyStyle(style) {
  currentStyle = style;
  viewer.setStyle({}, {});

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

function setupSearch() {
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const status = document.getElementById("search-status");

  form.onsubmit = async (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;

    status.textContent = "Searching PubChem database...";
    try {
      const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(query)}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Compound not found");

      const data = await res.json();
      const props = data.PropertyTable.Properties[0];

      document.querySelectorAll(".mol-btn").forEach(b => b.classList.remove("active"));
      status.textContent = `Loaded CID ${props.CID}`;

      await loadMolecule({
        name: query.charAt(0).toUpperCase() + query.slice(1),
        cid: props.CID,
        formula: props.MolecularFormula,
        mass: `${props.MolecularWeight} g/mol`,
        groups: props.IUPACName || "PubChem Indexed Compound",
        desc: `Structure retrieved from NCBI PubChem (Compound ID: ${props.CID}).`
      });
    } catch (err) {
      status.textContent = "Not found. Try a single chemical name (e.g., Ethanol, Nicotine).";
    }
  };
}
