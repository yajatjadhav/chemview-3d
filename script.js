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
    note: "Notice the fused purine ring system: nitrogen lone pairs delocalize into the adjacent carbonyls, keeping the bicyclic core nearly planar."
  },
  {
    name: "Aspirin",
    cid: "2244",
    formula: "C9H8O4",
    mass: "180.16 g/mol",
    groups: "Carboxylic Acid, Ester, Aromatic Ring",
    note: "Ortho-substituted benzene ring: the bulky ester and carboxylic acid groups sit on adjacent carbons, twisting slightly out of the ring plane to reduce steric clash."
  },
  {
    name: "D-Glucose",
    cid: "5793",
    formula: "C6H12O6",
    mass: "180.16 g/mol",
    groups: "Aldehyde (open-chain), Multiple Hydroxyl (-OH) groups",
    note: "Four chiral centers along the carbon backbone give D-glucose its exact stereochemistry—flipping even one -OH group turns it into galactose or mannose."
  },
  {
    name: "Benzene",
    cid: "241",
    formula: "C6H6",
    mass: "78.11 g/mol",
    groups: "Conjugated Aromatic Ring (sp2 hybridized)",
    note: "Try Measure Bond on any two adjacent carbons: every C-C bond is identical (~1.40 A), halfway between a single bond (1.54 A) and double bond (1.34 A)."
  },
  {
    name: "L-Alanine",
    cid: "5950",
    formula: "C3H7NO2",
    mass: "89.09 g/mol",
    groups: "Primary Amine (-NH2), Carboxylic Acid (-COOH), Chiral alpha-Carbon",
    note: "Classic tetrahedral sp3 alpha-carbon bonded to four distinct groups (-H, -CH3, -NH2, -COOH), making it the simplest chiral proteinogenic amino acid."
  },
  {
    name: "Dopamine",
    cid: "681",
    formula: "C8H11NO2",
    mass: "153.18 g/mol",
    groups: "Catechol (2 Phenolic -OH), Primary Amine",
    note: "The flexible two-carbon ethylamine chain lets the terminal -NH2 group rotate freely to dock inside dopamine receptor pockets."
  },
  {
    name: "Cholesterol",
    cid: "5997",
    formula: "C27H46O",
    mass: "386.65 g/mol",
    groups: "Steroid Tetracyclic Core, Secondary Alcohol, Alkene",
    note: "Switch to Space-Filling view to see how rigid and flat the four fused steroid rings are—this lets cholesterol pack tightly between phospholipid tails."
  },
  {
    name: "Capsaicin",
    cid: "1548943",
    formula: "C18H27NO3",
    mass: "305.41 g/mol",
    groups: "Vanillyl Phenol, Ether, Amide, Alkene",
    note: "Combines a polar aromatic head with a long hydrophobic hydrocarbon tail, allowing it to slip into the transmembrane pocket of TRPV1 heat channels."
  }
];

let viewer = null;
let currentStyle = "ballstick";
let isSpinning = false;
let showLabels = false;
let measureMode = false;
let firstAtom = null;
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
  setupKeyboardShortcuts();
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
    const link = document.createElement("a");
    link.href = viewer.pngURI();
    link.download = `${currentName.toLowerCase().replace(/\s+/g, "-")}-3d.png`;
    link.click();
  };

  const modal = document.getElementById("about-modal");
  document.getElementById("about-btn").onclick = () => modal.classList.remove("hidden");
  document.getElementById("close-modal").onclick = () => modal.classList.add("hidden");
  modal.onclick = (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  };
}

function setupKeyboardShortcuts() {
  window.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT") return;

    if (e.key >= "1" && e.key <= "8") {
      const idx = parseInt(e.key, 10) - 1;
      if (MOLECULES[idx]) {
        const buttons = document.querySelectorAll(".mol-btn");
        buttons.forEach(b => b.classList.remove("active"));
        if (buttons[idx]) buttons[idx].classList.add("active");
        loadMolecule(MOLECULES[idx]);
      }
    } else if (e.code === "Space") {
      e.preventDefault();
      document.getElementById("spin-btn").click();
    } else if (e.key.toLowerCase() === "l") {
      document.getElementById("labels-btn").click();
    }
  });
}

function renderMoleculeButtons() {
  const list = document.getElementById("molecule-list");
  MOLECULES.forEach((mol, index) => {
    const btn = document.createElement("button");
    btn.className = "mol-btn" + (index === 0 ? " active" : "");
    btn.innerHTML = `<span>${mol.name}</span><span class="key-hint">[${index + 1}]</span>`;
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
  if (res3d.ok) return { sdf: await res3d.text(), is3D: true };

  const url2d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cid}/SDF`;
  const res2d = await fetch(url2d);
  if (res2d.ok) return { sdf: await res2d.text(), is3D: false };

  throw new Error("Structure file unavailable");
}

async function loadMolecule(mol) {
  currentName = mol.name;
  firstAtom = null;
  const status = document.getElementById("search-status");
  document.getElementById("mol-name").textContent = mol.name;
  document.getElementById("mol-formula").innerHTML = formatFormula(mol.formula);
  document.getElementById("mol-mass").textContent = mol.mass;
  document.getElementById("mol-cid").textContent = `#${mol.cid}`;
  document.getElementById("mol-groups").textContent = mol.groups;
  document.getElementById("mol-note").textContent = mol.note;
  document.getElementById("atom-banner").textContent = "Loading structure...";

  try {
    const { sdf, is3D } = await fetchPubChemSDF(mol.cid);
    viewer.clear();
    viewer.removeAllLabels();
    viewer.removeAllShapes();
    viewer.setBackgroundColor("#000000");
    viewer.addModel(sdf, "sdf");
    applyStyle(currentStyle);
    if (showLabels) renderAtomLabels();
    enableAtomClick();
    viewer.zoomTo();
    viewer.render();
    document.getElementById("atom-banner").textContent = is3D
      ? (measureMode ? "Measure Mode: Click the FIRST atom" : "Click any atom to inspect element & coordinates — or toggle Measure Bond")
      : "Loaded 2D conformer (3D unavailable on PubChem) • Click any atom to inspect";
  } catch (err) {
    document.getElementById("atom-banner").textContent = "Could not load model for this compound.";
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
        backgroundColor: "rgba(0,0,0,0.7)",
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
    const banner = document.getElementById("atom-banner");

    if (measureMode) {
      if (!firstAtom) {
        firstAtom = atom;
        viewer.removeAllShapes();
        viewer.render();
        banner.textContent = `First atom: ${atom.elem}#${atom.serial} — now click a SECOND atom to measure distance`;
      } else {
        const dx = atom.x - firstAtom.x;
        const dy = atom.y - firstAtom.y;
        const dz = atom.z - firstAtom.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz).toFixed(2);

        viewer.addCylinder({
          start: { x: firstAtom.x, y: firstAtom.y, z: firstAtom.z },
          end: { x: atom.x, y: atom.y, z: atom.z },
          radius: 0.06,
          dashed: true,
          color: "#facc15"
        });
        viewer.render();

        banner.textContent = `Distance (${firstAtom.elem}#${firstAtom.serial} ↔ ${atom.elem}#${atom.serial}): ${dist} Å (Angstroms)`;
        firstAtom = null;
      }
      return;
    }

    const fullName = ELEMENT_NAMES[atom.elem] || atom.elem;
    banner.textContent = `Atom: ${fullName} • Symbol: ${atom.elem} • #${atom.serial} • XYZ: (${atom.x.toFixed(2)}, ${atom.y.toFixed(2)}, ${atom.z.toFixed(2)})`;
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

  const measureBtn = document.getElementById("measure-btn");
  measureBtn.onclick = () => {
    measureMode = !measureMode;
    firstAtom = null;
    viewer.removeAllShapes();
    viewer.render();
    measureBtn.classList.toggle("measure-active", measureMode);
    measureBtn.textContent = `Measure Bond: ${measureMode ? "ON" : "OFF"}`;
    document.getElementById("atom-banner").textContent = measureMode
      ? "Measure Mode ON: Click any first atom, then a second atom to measure distance in Å"
      : "Click any atom to inspect element & coordinates";
  };

  const labelsBtn = document.getElementById("labels-btn");
  labelsBtn.onclick = () => {
    showLabels = !showLabels;
    if (showLabels) {
      renderAtomLabels();
    } else {
      viewer.removeAllLabels();
    }
    viewer.render();
    labelsBtn.textContent = `Labels [L]: ${showLabels ? "ON" : "OFF"}`;
  };

  const spinBtn = document.getElementById("spin-btn");
  spinBtn.onclick = () => {
    isSpinning = !isSpinning;
    viewer.spin(isSpinning ? "y" : false, 0.8);
    spinBtn.textContent = `Spin [Space]: ${isSpinning ? "ON" : "OFF"}`;
  };

  document.getElementById("reset-btn").onclick = () => {
    viewer.removeAllShapes();
    firstAtom = null;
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
        note: `Fetched live from NCBI PubChem (CID #${props.CID}). Toggle Measure Bond to check interatomic distances across this conformer.`
      });
    } catch (err) {
      status.textContent = "Compound not found. Try a standard English name.";
    }
  };
}
