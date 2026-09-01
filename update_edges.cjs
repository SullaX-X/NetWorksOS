const fs = require('fs');

let map = fs.readFileSync('src/components/NetworkMap.tsx', 'utf8');

// Update active colors based on theme
map = map.replace(
    "strokeColor = '#f59e0b'; // amber-500",
    "strokeColor = isDark ? '#f59e0b' : '#d97706'; // amber-500 / amber-600"
);

map = map.replace(
    "strokeColor = '#3b82f6'; // blue-500",
    "strokeColor = isDark ? '#3b82f6' : '#2563eb'; // blue-500 / blue-600"
);

map = map.replace(
    "strokeColor = '#8b5cf6'; // purple-500",
    "strokeColor = isDark ? '#8b5cf6' : '#7c3aed'; // purple-500 / purple-600"
);

map = map.replace(
    "strokeColor = '#10b981'; // emerald-500",
    "strokeColor = isDark ? '#10b981' : '#059669'; // emerald-500 / emerald-600"
);

// Fix dependency array
map = map.replace(
    "}, [cables, devices]);",
    "}, [cables, devices, theme]);"
);

fs.writeFileSync('src/components/NetworkMap.tsx', map);

