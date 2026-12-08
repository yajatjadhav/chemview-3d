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
    desc: "Natural alkaloid stimulant that acts as a competitive antagonist at adenosine receptors."
  },
  {
    name: "Aspirin",
    cid: "2244",
    formula: "C9H8O4",
    mass: "180.16 g/mol",
    groups: "Carboxylic Acid, Ester, Aromatic Ring",
    desc: "Analgesic and anti-inflammatory agent synthesized via acetylation of salicylic acid."
  },
  {
    name: "D-Glucose",
    cid: "5793",
    formula: "C6H12O6",
    mass: "180.16 g/mol",
    groups: "Aldehyde (open-chain), Multiple Hydroxyl (-OH) groups",
    desc: "Primary monosaccharide energy substrate for cellular glycolysis and respiration."
  },
  {
    name: "Benzene",
    cid: "241",
    formula: "C6H6",
    mass: "78.11 g/mol",
    groups: "Conjugated Aromatic Ring (sp2 hybridized)",
    desc: "Planar cyclic hydrocarbon with delocalized pi-electrons; archetype of aromaticity."
  },
  {
    name: "L-Alanine",
    cid: "5950",
    formula: "C3H7NO2",
    mass: "89.09 g/mol",
    groups: "Primary Amine (-NH2), Carboxylic Acid (-COOH), Chiral alpha-Carbon",
    desc: "Non-polar aliphatic alpha-amino acid incorporated into polypeptide chains."
  },
  {
    name: "Dopamine",
    cid: "681",
    formula: "C8H11NO2",
    mass: "153.18 g/mol",
    groups: "Catechol (2 Phenolic -OH), Primary Amine",
    desc: "Catecholamine neurotransmitter modulating reward pathways and motor control."
  },
  {
    name: "Cholesterol",
    cid: "5997",
    formula: "C27H46O",
    mass: "386.65 g/mol",
    groups: "Steroid Tetracyclic Core, Secondary Alcohol, Alkene",
    desc: "Amphipathic sterol regulating eukaryotic membrane fluidity and steroidogenesis."
  },
  {
    name: "Capsaicin",
    cid: "1548943",
    formula: "C18H27NO3",
    mass: "305.41 g/mol",
    groups: "Vanillyl Phenol, Ether, Amide, Alkene",
    desc: "Selective agonist of TRPV1 ion channels on mammalian nociceptive neurons."
  }
];

let viewer = null;
let currentStyle = "ballstick";
let isSpinning = false;
let showLabels = false;
let currentName = "Caffeine";

function formatFormula(rawFormula) {
  return rawFormula.replace(/(\d+)/g, "<sub>$1</sub>");
}

window.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("viewer-container");
  viewer = $3Dmol.createViewer(container, { backgroundColor: "#000000" });

  renderMoleculeButtons();
  setupControls();
  setupHeaderActions();
  setupSearch();
  loadMolecule(MOLECULES[0]);
});

function setupHeaderActions() {
  const themeBtn = document.getElementById("theme-btn");
  themeBtn.onclick = () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  };

  const exportBtn = document.getElementById("export-btn");
  exportBtn.onclick = () => {
    if (!viewer) return;
    const pngData = viewer.pngURI();
    const link = document.createElement("a");
    link.href = pngData;
    link.download = `${currentName.toLowerCase().replace(/\s+/g, "-")}-3d.png`;
    link.click();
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
  currentName = mol.name;
  const status = document.getElementById("search-status");
  document.getElementById("mol-name").textContent = mol.name;
  document.getElementById("mol-formula").innerHTML = formatFormula(mol.formula);
  document.getElementById("mol-mass").textContent = mol.mass;
  document.getElementById("mol-cid").textContent = `#${mol.cid}`;
  document.getElementById("mol-groups").textContent = mol.groups;
  document.getElementById("mol-desc").textContent = mol.desc;
  document.getElementById("atom-banner").textContent = "Loading structure...";

  try {
    const { sdf, is3D } = await fetchPubChemSDF(mol.cid);
    viewer.clear();
    viewer.removeAllLabels();
    viewer.setBackgroundColor("#000000");
    viewer.addModel(sdf, "sdf");
    applyStyle(currentStyle);
    if (showLabels) renderAtomLabels();
    enableAtomClick();
    viewer.zoomTo();
    viewer.render();
    document.getElementById("atom-banner").textContent = is3D
      ? "Select any atom in the viewport to inspect element & 3D coordinates"
      : "Loaded 2D structure (3D conformer unavailable) • Click any atom to inspect";
  } catch (err) {
    document.getElementById("atom-banner").textContent = "Could not load 3D model for this compound.";
    if (status) status.textContent = "Structure unavailable on PubChem.";
  }
}

function renderAtomLabels() {
  viewer.removeAllLabels();
  const atoms = viewer.getModel().selectedAtoms({});
  atoms.forEach(atom => {
    if (atom.elem !== "H") {
      viewer.addLabel(atom.elem, {
        position: { x: atom.x, y: atom.y, z: atom.z },
        backgroundColor: "rgba(0,0,0,0.65)",
        fontColor: "#ffffff",
        fontSize: 11,
        borderThickness: 0,
        inFront: true
      });
    }
  });
}

function enableAtomClick() {
  viewer.setClickable({}, true, (atom) => {
    const fullName = ELEMENT_NAMES[atom.elem] || atom.elem;
    const banner = document.getElementById("atom-banner");
    banner.textContent = `Atom: ${fullName} • Symbol: ${atom.elem} • Index #${atom.serial} • XYZ: (${atom.x.toFixed(2)}, ${atom.y.toFixed(2)}, ${atom.z.toFixed(2)})`;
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

  const labelsBtn = document.getElementById("labels-btn");
  labelsBtn.onclick = () => {
    showLabels = !showLabels;
    if (showLabels) {
      renderAtomLabels();
    } else {
      viewer.removeAllLabels();
    }
    viewer.render();
    labelsBtn.textContent = `Atom Labels: ${showLabels ? "ON" : "OFF"}`;
  };

  const spinBtn = document.getElementById("spin-btn");
  spinBtn.onclick = () => {
    isSpinning = !isSpinning;
    viewer.spin(isSpinning ? "y" : false, 0.8);
    spinBtn.textContent = `Auto-Spin: ${isSpinning ? "ON" : "OFF"}`;
  };

  const resetBtn = document.getElementById("reset-btn");
  resetBtn.onclick = () => {
    viewer.zoomTo();
    viewer.render();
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

    status.textContent = "Querying PubChem...";
    try {
      const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(query)}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Compound not found");

      const data = await res.json();
      const props = data.PropertyTable.Properties[0];

      document.querySelectorAll(".mol-btn").forEach(b => b.classList.remove("active"));
      status.textContent = `Retrieved CID #${props.CID}`;

      await loadMolecule({
        name: query.charAt(0).toUpperCase() + query.slice(1),
        cid: props.CID,
        formula: props.MolecularFormula,
        mass: `${props.MolecularWeight} g/mol`,
        groups: props.IUPACName || "PubChem Indexed Compound",
        desc: `3D structural conformer and physicochemical metadata retrieved dynamically from NCBI PubChem (CID #${props.CID}).`
      });
    } catch (err) {
      status.textContent = "Compound not found. Try a standard English name.";
    }
  };
}
