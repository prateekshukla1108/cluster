// Rail Color Coding based on standard structured cabling aesthetics
export const RAIL_COLORS: Record<number, string> = {
  1: '#ef4444', // Red
  2: '#f97316', // Orange
  3: '#eab308', // Yellow
  4: '#84cc16', // Lime
  5: '#06b6d4', // Cyan
  6: '#3b82f6', // Blue
  7: '#a855f7', // Purple
  8: '#ec4899', // Pink
};

export const RAIL_NAMES: Record<number, string> = {
  1: 'Rail 1 (GPU 0)',
  2: 'Rail 2 (GPU 1)',
  3: 'Rail 3 (GPU 2)',
  4: 'Rail 4 (GPU 3)',
  5: 'Rail 5 (GPU 4)',
  6: 'Rail 6 (GPU 5)',
  7: 'Rail 7 (GPU 6)',
  8: 'Rail 8 (GPU 7)',
};

// Physical Constants
export const NODES_PER_SU = 32;
export const SU_COUNT = 4;
export const TOTAL_NODES = 127; // 128 slots, 1 displaced for UFM
export const LEAFS_PER_SU = 8; // 1 per Rail
export const SPINES_PER_RAIL = 2;

// Port Mapping (Table 1 from specs)
export const PORT_MAPPING_TEMPLATE = [
  { label: 'OSFP 4 / P2', cx: 'CX1', mod: 0, gpu: 0, rail: 1 },
  { label: 'OSFP 3 / P2', cx: 'CX3', mod: 0, gpu: 1, rail: 2 },
  { label: 'OSFP 3 / P1', cx: 'CX2', mod: 0, gpu: 2, rail: 3 },
  { label: 'OSFP 4 / P1', cx: 'CX0', mod: 0, gpu: 3, rail: 4 },
  { label: 'OSFP 1 / P2', cx: 'CX1', mod: 1, gpu: 4, rail: 5 },
  { label: 'OSFP 2 / P2', cx: 'CX3', mod: 1, gpu: 5, rail: 6 },
  { label: 'OSFP 2 / P1', cx: 'CX2', mod: 1, gpu: 6, rail: 7 },
  { label: 'OSFP 1 / P1', cx: 'CX0', mod: 1, gpu: 7, rail: 8 },
];