export enum NodeType {
  DGX_H100 = 'DGX_H100',
  UFM_MGMT = 'UFM_MGMT',
  SWITCH_LEAF = 'SWITCH_LEAF',
  SWITCH_SPINE = 'SWITCH_SPINE'
}

export enum CableType {
  DAC = 'DAC', // Copper (Intra-rack)
  AOC = 'AOC'  // Optical (Inter-rack)
}

export interface PortMap {
  portLabel: string; // e.g., "OSFP 4 / P2"
  gpuId: number;     // e.g., 0
  railId: number;    // 1-8
  connectedSwitchId?: string;
}

export interface DGXNode {
  id: string;
  suId: number; // Scalable Unit ID (0-3)
  rackId: number;
  uPosition: number; // Vertical position in rack
  type: NodeType;
  ports: PortMap[];
}

export interface Switch {
  id: string;
  type: NodeType.SWITCH_LEAF | NodeType.SWITCH_SPINE;
  railId: number; // 1-8
  suId?: number;  // Only for Leaf
  tier: 'Leaf' | 'Spine';
}

export interface Link {
  source: string;
  target: string;
  railId: number;
  type: CableType;
}

export interface ClusterData {
  nodes: DGXNode[];
  switches: Switch[];
  links: Link[];
}