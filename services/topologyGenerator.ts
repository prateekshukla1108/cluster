import { ClusterData, DGXNode, NodeType, Switch, Link, CableType, PortMap } from '../types';
import { PORT_MAPPING_TEMPLATE, NODES_PER_SU, SU_COUNT, LEAFS_PER_SU, SPINES_PER_RAIL } from '../constants';

export const generateClusterData = (): ClusterData => {
  const nodes: DGXNode[] = [];
  const switches: Switch[] = [];
  const links: Link[] = [];

  // 1. Generate Spine Switches (Global)
  // 8 Rails * 2 Switches = 16 Spine Switches
  for (let r = 1; r <= 8; r++) {
    for (let s = 1; s <= SPINES_PER_RAIL; s++) {
      switches.push({
        id: `SPINE-R${r}-${s}`,
        type: NodeType.SWITCH_SPINE,
        railId: r,
        tier: 'Spine'
      });
    }
  }

  // 2. Generate SUs (Scalable Units)
  let globalNodeIndex = 0;

  for (let su = 0; su < SU_COUNT; su++) {
    
    // A. Generate Leaf Switches for this SU
    // 8 Rails * 1 Switch = 8 Leaf Switches per SU
    for (let r = 1; r <= 8; r++) {
      const leafId = `LEAF-SU${su}-R${r}`;
      switches.push({
        id: leafId,
        type: NodeType.SWITCH_LEAF,
        railId: r,
        suId: su,
        tier: 'Leaf'
      });

      // B. Connect Leaf to Spines (Inter-SU Fabric)
      // Connect this Leaf (Rail X) to all Spines belonging to Rail X
      const railSpines = switches.filter(s => s.type === NodeType.SWITCH_SPINE && s.railId === r);
      railSpines.forEach(spine => {
        links.push({
          source: leafId,
          target: spine.id,
          railId: r,
          type: CableType.AOC
        });
      });
    }

    // C. Generate Compute Nodes
    for (let n = 0; n < NODES_PER_SU; n++) {
      const isManagementSlot = su === 0 && n === 0; // First slot of first SU is UFM
      
      if (isManagementSlot) {
        // Placeholder for UFM, no compute rails connected in this viz scope usually, 
        // but for completeness we add the node object without rails or customized.
        nodes.push({
          id: `UFM-MGMT`,
          suId: su,
          rackId: Math.floor(n / 4), // 4 nodes per rack
          uPosition: 0,
          type: NodeType.UFM_MGMT,
          ports: []
        });
        globalNodeIndex++;
        continue;
      }

      const nodeId = `DGX-${globalNodeIndex}`;
      const rackId = (su * 8) + Math.floor(n / 4); // 8 racks per SU approx

      // Map ports for this node based on template
      const nodePorts: PortMap[] = PORT_MAPPING_TEMPLATE.map(t => ({
        portLabel: t.label,
        gpuId: t.gpu,
        railId: t.rail,
        connectedSwitchId: `LEAF-SU${su}-R${t.rail}`
      }));

      nodes.push({
        id: nodeId,
        suId: su,
        rackId: rackId,
        uPosition: n % 4, // Simplification for visualization
        type: NodeType.DGX_H100,
        ports: nodePorts
      });

      // D. Connect Node to Leafs (Intra-SU Fabric)
      nodePorts.forEach(port => {
        if (port.connectedSwitchId) {
          links.push({
            source: nodeId,
            target: port.connectedSwitchId,
            railId: port.railId,
            type: CableType.DAC // Within SU (usually DAC if close, but assuming DAC for visualization)
          });
        }
      });

      globalNodeIndex++;
    }
  }

  return { nodes, switches, links };
};