export function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const THEMES = {
  agricultural: {
    name: 'Agrícola',
    origins: [
      'Granja El Horizonte',
      'Cultivos del Valle',
      'Finca La Esperanza',
      'Producción Verde',
      'Cosecha Dorada'
    ],
    destinations: [
      'Mercado Central',
      'Centro de Distribución Norte',
      'Almacén Sur',
      'Terminal de Carga',
      'Mercado Regional'
    ],
    description: 'Transporte de productos agrícolas'
  },
  industrial: {
    name: 'Industrial',
    origins: [
      'Fábrica A - Plantas',
      'Fábrica B - Metales',
      'Planta de Producción C',
      'Centro Manufacturero D',
      'Taller de Confección'
    ],
    destinations: [
      'Almacén Zona Centro',
      'Depósito Zona Norte',
      'Centro Logístico Este',
      'Bodega Zona Oeste',
      'Terminal Portuaria'
    ],
    description: 'Distribución de productos manufacturados'
  },
  healthcare: {
    name: 'Sanitario',
    origins: [
      'Farmacéutica San Vicente',
      'Laboratorio Regional',
      'Centro de Producción Médica',
      'Planta Farmacéutica Norte',
      'Distribuidora Farmacéutica'
    ],
    destinations: [
      'Hospital Central',
      'Clínica Regional Este',
      'Centro de Salud Occidente',
      'Farmacia de Medicamentos',
      'Almacén de Emergencia'
    ],
    description: 'Distribución de medicamentos y suministros médicos'
  },
  distribution: {
    name: 'Distribución',
    origins: [
      'Bodega Principal',
      'Almacén Secundario',
      'Centro de Acopio',
      'Depósito Metropolitano',
      'Almacén Logístico'
    ],
    destinations: [
      'Tienda Centro Comercial A',
      'Sucursal Zona Norte',
      'Local Zona Sur',
      'Punto de Venta Occidente',
      'Outlet Metropolitano'
    ],
    description: 'Distribución de productos minoristas'
  }
};

function selectTheme() {
  const themes = Object.keys(THEMES);
  return THEMES[themes[getRandomInt(0, themes.length - 1)]];
}

export function generateOriginNames(theme, count) {
  const names = [];
  for (let i = 0; i < count; i++) {
    names.push(theme.origins[i % theme.origins.length]);
  }
  return names;
}

export function generateDestinationNames(theme, count) {
  const names = [];
  for (let i = 0; i < count; i++) {
    names.push(theme.destinations[i % theme.destinations.length]);
  }
  return names;
}

function generateProblemStatement(exercise, theme, originNames, destinationNames) {
  const balanceInfo = exercise.isBalanced 
    ? 'Los recursos están perfectamente balanceados.'
    : `Nota: La oferta (${exercise.totalSupply}) no coincide con la demanda (${exercise.totalDemand}). El sistema aplicará una variable ficticia para balancear el problema.`;

  const statement = `
PROBLEMA DE TRANSPORTE - MÉTODO DE LA ESQUINA NOROESTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Contexto: ${theme.description}

Descripción:
Una empresa necesita optimizar el transporte de mercancía desde varios centros de producción 
hacia múltiples puntos de distribución. Se requiere determinar la cantidad de unidades a 
enviar desde cada origen a cada destino, minimizando el costo total de transporte.

Puntos de Origen (Oferta disponible):
${originNames.map((name, i) => `  • ${name}: ${exercise.supply[i]} unidades`).join('\n')}

Puntos de Destino (Demanda requerida):
${destinationNames.map((name, i) => `  • ${name}: ${exercise.demand[i]} unidades`).join('\n')}

Costos de Transporte:
Los valores en la matriz representan el costo unitario de transportar una unidad de mercancía 
desde cada origen hacia cada destino.

${balanceInfo}

Objetivo:
Aplicando el Método de la Esquina Noroeste, encuentre la solución básica factible inicial 
que asigne todas las unidades disponibles satisfaciendo la demanda con el menor costo posible.
  `.trim();

  return statement;
}

export function generateExercise(id, forceBalanced = false) {
  const rows = getRandomInt(3, 5); // Orígenes
  const cols = getRandomInt(3, 5); // Destinos
  const theme = selectTheme();

  const costs = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      row.push(getRandomInt(1, 30));
    }
    costs.push(row);
  }

  const supply = [];
  let totalSupply = 0;
  for (let i = 0; i < rows; i++) {
    const s = getRandomInt(10, 100);
    supply.push(s);
    totalSupply += s;
  }

  const demand = [];
  let totalDemand = 0;
  for (let i = 0; i < cols - 1; i++) {
    const d = getRandomInt(10, 80);
    demand.push(d);
    totalDemand += d;
  }

  const isBalanced = forceBalanced || Math.random() > 0.5;

  if (isBalanced) {
    let remainingDemand = totalSupply - totalDemand;
    if (remainingDemand <= 0) {
        remainingDemand = getRandomInt(10, 50);
        supply[rows-1] += (totalDemand + remainingDemand) - totalSupply; 
        totalSupply = totalDemand + remainingDemand;
    }
    demand.push(remainingDemand);
    totalDemand += remainingDemand;
  } else {
    demand.push(getRandomInt(10, 100));
    totalDemand = demand.reduce((a, b) => a + b, 0);
  }

  const originNames = generateOriginNames(theme, rows);
  const destinationNames = generateDestinationNames(theme, cols);
  const statement = generateProblemStatement({ 
    isBalanced: totalSupply === totalDemand,
    totalSupply,
    totalDemand,
    supply,
    demand
  }, theme, originNames, destinationNames);

  return {
    id,
    name: `Ejercicio ${id}`,
    rows,
    cols,
    costs,
    supply,
    demand,
    totalSupply,
    totalDemand,
    isBalanced: totalSupply === totalDemand,
    theme: theme.name,
    statement,
    originNames,
    destinationNames
  };
}

export function generateBatch(count = 5) {
  const batch = [];
  batch.push(generateExercise(1, true));
  batch.push(generateExercise(2, false));
  for (let i = 3; i <= count; i++) {
    batch.push(generateExercise(i));
  }
  return batch;
}
