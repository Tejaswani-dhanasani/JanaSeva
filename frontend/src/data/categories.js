export const CATEGORIES = [
  { key: "farmers",    name: "Farmers",    te: "రైతులు",        icon: "🌾" },
  { key: "women",      name: "Women",      te: "మహిళలు",       icon: "👩" },
  { key: "students",   name: "Students",   te: "విద్యార్థులు",   icon: "🎓" },
  { key: "health",     name: "Health",     te: "ఆరోగ్యం",       icon: "🏥" },
  { key: "housing",    name: "Housing",    te: "గృహ నిర్మాణం",  icon: "🏠" },
  { key: "pensions",   name: "Pensions",   te: "పింఛన్లు",      icon: "👴" },
  { key: "employment", name: "Employment", te: "ఉపాధి",        icon: "💼" },
];

export const categoryByName = (name) => CATEGORIES.find((c) => c.name === name);