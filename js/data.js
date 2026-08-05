/**
 * VetCalc Pro — data.js
 * Base de datos de medicamentos, vacunas y función de cálculo de dosis.
 *
 * IMPORTANTE: los valores de dosis por kg y la fórmula de cálculo
 * (weight * dosisPorKg) son IDÉNTICOS a los que ya estaban en producción
 * (js/app-complete.js). No se ha alterado ningún número ni la lógica
 * de posología, solo se organiza el código.
 */
(function (VC) {
  'use strict';

  const DRUGS = {
    'pen-duo-strep': { name: 'Pen Duo Strep 250/200', description: 'Penicilina + Dihidroestreptomicina inyectable', route: 'IM/IV', frequency: 'C/12h', unit: 'mL', warnings: 'No usar en alérgicos a penicilina. Conservar en lugar fresco.', species: { perro: 0.04, gato: 0.03, oveja: 0.05, conejo: 0.02 } },
    'dexalan': { name: 'Dexalan 500 mL', description: 'Dexametasona de acción prolongada', route: 'IM', frequency: 'C/48-72h', unit: 'mL', warnings: 'No prolongar el tratamiento. Contraindicado en infecciones bacterianas sin cobertura antibiótica.', species: { perro: 0.02, gato: 0.015, oveja: 0.03, conejo: 0.01 } },
    'catosal': { name: 'Catosal 100 mL', description: 'Energizante y reconstituyente (Butafosfano + Cianocobalamina)', route: 'IM/IV', frequency: 'C/48h', unit: 'mL', warnings: 'Indicado en convalecencia y debilidad.', species: { perro: 0.01, gato: 0.005, oveja: 0.02, conejo: 0.005, aves: 0.001 } },
    'meloxisan': { name: 'Meloxisan Pets 50mL', description: 'AINE - Antiinflamatorio no esteroide (Meloxicam)', route: 'IM/IV', frequency: 'C/24h', unit: 'mL', warnings: 'Usar con cuidado en pacientes con problemas renales o gástricos. Máximo 10 días de tratamiento.', species: { perro: 0.1, gato: 0.08, oveja: 0.1, conejo: 0.06 } },
    'entomic': { name: 'Entomic 10% 100 mL', description: 'Antiparasitario de amplio espectro (Ivermectina)', route: 'SC/IM', frequency: 'C/7-14 días', unit: 'mL', warnings: 'No sobredosar. Tóxico en dosis altas.', species: { perro: 0.004, gato: 0.003, oveja: 0.01, conejo: 0.002, aves: 0.002 } },
    'biomizona': { name: 'Biomizona 100 mL', description: 'Complejo vitaminizado con oligoelementos', route: 'IM/IV', frequency: 'C/48-72h', unit: 'mL', warnings: 'Seguro en todas las especies.', species: { perro: 0.02, gato: 0.015, oveja: 0.03, conejo: 0.01, aves: 0.005 } },
    'hepatin': { name: 'Hepatin', description: 'Protector y regenerador hepático', route: 'IM/IV', frequency: 'C/24-48h', unit: 'Ampolla', warnings: 'Usar en hepatopatías. Coadyuvante en intoxicaciones.', species: { perro: 1, gato: 0.5, oveja: 1, conejo: 0.25 } },
    'bio-c': { name: 'Bio-C', description: 'Complejo de Vitamina C y oligoelementos', route: 'IM/IV', frequency: 'C/48-72h', unit: 'mL', warnings: 'Seguro en todas las especies. Indicado en estrés y post-operatorio.', species: { perro: 0.01, gato: 0.01, oveja: 0.02, conejo: 0.01, aves: 0.005 } },
    'vigantol': { name: 'Vigantol Biovalgina 250 mL', description: 'Vitamina D3 - Regulador del calcio y fósforo', route: 'IM', frequency: 'C/7-10 días', unit: 'mL', warnings: 'Contra raquitismo. No sobredosar (toxicidad).', species: { perro: 0.001, gato: 0.0005, oveja: 0.002, conejo: 0.0005, aves: 0.0002 } }
  };

  const SPECIES_LABELS = { perro: 'Perro', gato: 'Gato', oveja: 'Oveja', conejo: 'Conejo', aves: 'Aves' };
  const SPECIES_ICONS = { perro: 'dog', gato: 'cat', oveja: 'sheep', conejo: 'rabbit', aves: 'bird' };

  const VACCINES = {
    perro: [
      { id: 'parvovirus-perro', name: 'Parvovirus', interval: 365 },
      { id: 'moquillo-perro', name: 'Moquillo', interval: 365 },
      { id: 'rabia-perro', name: 'Rabia', interval: 730 }
    ],
    gato: [
      { id: 'triple-felina', name: 'Triple Felina', interval: 365 },
      { id: 'rabia-gato', name: 'Rabia', interval: 730 }
    ],
    oveja: [
      { id: 'clostridiales-oveja', name: 'Clostridiales', interval: 365 }
    ],
    conejo: [
      { id: 'mixomatosis', name: 'Mixomatosis', interval: 365 },
      { id: 'vhd', name: 'VHD', interval: 365 }
    ],
    aves: [
      { id: 'newcastle', name: 'Newcastle', interval: 365 }
    ]
  };

  function getDrug(drugId) { return DRUGS[drugId] || null; }

  function getAllDrugs() { return DRUGS; }

  function getDrugsBySpecies(species) {
    return Object.entries(DRUGS)
      .filter(([, d]) => d.species[species] !== undefined)
      .map(([id, d]) => ({ id, name: d.name }));
  }

  /**
   * Cálculo de dosis — fórmula y valores idénticos a la versión en producción.
   * totalDose = weight * dosisPorKg(especie)
   */
  function calculateDose(drugId, species, weight) {
    const drug = DRUGS[drugId];
    if (!drug || drug.species[species] === undefined) {
      return { success: false, error: 'Este medicamento no está indicado para la especie seleccionada.' };
    }
    return {
      success: true,
      drug: drug.name,
      description: drug.description,
      species,
      weight,
      totalDose: (weight * drug.species[species]).toFixed(4),
      unit: drug.unit,
      route: drug.route,
      frequency: drug.frequency,
      warnings: drug.warnings
    };
  }

  function getVaccinesBySpecies(species) { return VACCINES[species] || []; }

  function getVaccineById(species, vaccineId) {
    return (VACCINES[species] || []).find((v) => v.id === vaccineId) || null;
  }

  VC.data = {
    DRUGS,
    VACCINES,
    SPECIES_LABELS,
    SPECIES_ICONS,
    getDrug,
    getAllDrugs,
    getDrugsBySpecies,
    calculateDose,
    getVaccinesBySpecies,
    getVaccineById
  };
})(window.VC = window.VC || {});
