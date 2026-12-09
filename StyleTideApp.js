const STORAGE_KEY = 'storedPalettes'; //creates a localStorage key for the user's current mood, font, and spacing
const SAVE_KEY = 'savedPalettes'; //creates a localStorage key for the list of palettes the user has saved

//creates the default palette settings. Font and Spacing are null by default because they inherit their values from Mood.
const DEFAULT_SETTINGS = { mood: 'cozy', font: null, spacing: null};

//loads palettes.json once when the page loads, and either parses the file's data or sends an error.
let palettesPromise = fetch('data/palettes.json').then(response => response.json());

//returns the current mood/font/spacing from localStorage, or the defaults if nothing is stored or it can't be read
function getPalettes() 
{
  try
  {
    const isStored = localStorage.getItem(STORAGE_KEY); //gets the stored palette settings from localStorage. If it's null, then nothing was saved yet.
    if (isStored === null) 
    {
      return { ...DEFAULT_SETTINGS }; 
    }
    return JSON.parse(isStored); 
  }
  catch { return { ...DEFAULT_SETTINGS }; } 
}

//merges the user's mood/font/spacing choices with the current palette settings and saves it to localStorage
function setPalettes(input) 
{
  const newSettings = { ...getPalettes(), ...input }; 
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings)); 
  return newSettings; 
}

//gets an array of all the palettes the user has saved, or an empty array if none were saved or they can't be read
function getSavedPalettes() 
{
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || [];} 
  catch { return [];}
}

//allows the user to save their current settings as a named palette in localStorage.
function savePalettes(name) 
{
  const list = getSavedPalettes(); 
  list.push({ name, ...getPalettes() }); 
  localStorage.setItem(SAVE_KEY, JSON.stringify(list)); 
}

//waits for palettes.json to load, and sets user's selected mood/font/spacing as CSS variables
async function applySettings() 
{
  let data = await palettesPromise; 
  const theme = getPalettes(); 

  const selectedMood = data.themes[theme.mood]; 
  const selectedFont = data.themes[theme.font] || selectedMood;
  const selectedSpacing = data.themes[theme.spacing] || selectedMood;

  const root = document.documentElement;

  root.style.setProperty('--primary', selectedMood.palette.primary);
  root.style.setProperty('--secondary', selectedMood.palette.secondary);
  root.style.setProperty('--background', selectedMood.palette.bg);
  root.style.setProperty('--accent', selectedMood.palette.accent);
  root.style.setProperty('--text', selectedMood.palette.text);
  root.style.setProperty('--font-display', selectedMood.typography.display);
  root.style.setProperty('--radius', selectedMood.radii);
  root.style.setProperty('--font-display', selectedFont.typography.display);
  root.style.setProperty('--font-body', selectedFont.typography.body);
  root.style.setProperty('--gap', selectedSpacing.gap);
}

applySettings(); //applies the user's saved settings when the page loads