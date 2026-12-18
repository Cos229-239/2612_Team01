const STORAGE_KEY = 'storedPalettes'; 
const SAVE_KEY = 'savedPalettes'; 

const DEFAULT_SETTINGS = { mood: 'cozy', font: null, spacing: null};

let palettesPromise = fetch(new URL('../data/palettes.json', document.currentScript.src)).then(response => response.json());

function load(key, toDefault)
{
  try 
  { 
    return JSON.parse(localStorage.getItem(key)) || toDefault; 
  } 
  catch 
  { 
    return toDefault; 
  } 
}

function getPalettes()
{
  return { ...DEFAULT_SETTINGS, ...load(STORAGE_KEY, {}) };
}

async function randomizePalettes()
{
  const data = await palettesPromise;

  if (!data)
  {
    console.error('Failed to load palettes data.');
    return;
  }

  const names = Object.keys(data.themes); 

  const mNum = Math.floor(Math.random() * names.length);
  const fNum = Math.floor(Math.random() * names.length);
  const sNum = Math.floor(Math.random() * names.length);

  const randMood = names[mNum];
  const randFont = names[fNum];
  const randSpacing = names[sNum];

  setPalettes({ mood: randMood, font: randFont, spacing: randSpacing });
  await applySettings();
}

function setPalettes(input) 
{
  const newSettings = { ...getPalettes(), ...input }; 
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings)); 
  return newSettings; 
}

function getSavedPalettes()
{
  return load(SAVE_KEY, []);
}

function savePalettes(name) 
{
  const list = getSavedPalettes(); 
  list.push({ name, ...getPalettes() }); 
  localStorage.setItem(SAVE_KEY, JSON.stringify(list)); 
}

async function applySettings() 
{
  let data = await palettesPromise; 

  if (!data)
  {
    console.error('Failed to load palettes data.');
    return;
  }

  const theme = getPalettes();

  const selectedMood = data.themes[theme.mood] || Object.values(data.themes)[0];
  const selectedFont = data.themes[theme.font] || selectedMood;
  const selectedSpacing = data.themes[theme.spacing] || selectedMood;

  const root = document.documentElement;

  root.style.setProperty('--primary', selectedMood.palette.primary);
  root.style.setProperty('--secondary', selectedMood.palette.secondary);
  root.style.setProperty('--background', selectedMood.palette.bg);
  root.style.setProperty('--accent', selectedMood.palette.accent);
  root.style.setProperty('--text', selectedMood.palette.text);
  root.style.setProperty('--radius', selectedMood.radii);
  root.style.setProperty('--font-display', selectedFont.typography.display);
  root.style.setProperty('--font-body', selectedFont.typography.body);
  root.style.setProperty('--space-sm', selectedSpacing.spacing.sm);
  root.style.setProperty('--space-md', selectedSpacing.spacing.md);
  root.style.setProperty('--space-lg', selectedSpacing.spacing.lg);
}

applySettings();