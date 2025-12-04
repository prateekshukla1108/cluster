import React from 'react';
import { DGXNode } from '../types';
import { RAIL_COLORS } from '../constants';

interface Props {
  node: DGXNode;
  highlightRail?: number | null;
}

const DGXChassis: React.FC<Props> = ({ node, highlightRail }) => {
  if (node.type === 'UFM_MGMT') {
    return (
      <div className="w-full h-32 bg-gray-800 border-2 border-dashed border-gray-600 rounded flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-gray-400 font-mono text-sm">UFM / MGMT NODES</h3>
          <p className="text-xs text-gray-500">Occupies Slot 1</p>
        </div>
      </div>
    );
  }

  // Helper to get port color based on rail
  const getPortStyle = (portIndex: number) => {
    // Determine which port from the node.ports array matches this physical location visually
    // Layout: 4 Modules horizontally.
    // Mod 1 (Left): OSFP 1, OSFP 2
    // Mod 0 (Right): OSFP 3, OSFP 4
    // Wait, visual layout is usually: [Mod1-C1][Mod1-C2] [Mod0-C1][Mod0-C2]
    // Let's map standard 0-3 index to the relevant port objects for display
    
    // We map the physical layout left-to-right (Rear View)
    // Cages: [OSFP 1] [OSFP 2] [OSFP 3] [OSFP 4]
    // Ports: Each has P1 (Top/Right) and P2 (Bottom/Left) usually, but for simple blocks:
    
    // Let's match based on Label text to find the rail
    const cageLabels = ['OSFP 1', 'OSFP 2', 'OSFP 3', 'OSFP 4'];
    const cage = cageLabels[portIndex];
    
    const portsInCage = node.ports.filter(p => p.portLabel.startsWith(cage));
    
    return (
      <div className="flex flex-col gap-1 bg-gray-900 p-1 rounded border border-gray-700">
        <span className="text-[8px] text-gray-500 text-center uppercase tracking-tighter">{cage}</span>
        <div className="flex gap-1">
            {portsInCage.map(p => {
                const isDimmed = highlightRail && highlightRail !== p.railId;
                return (
                    <div 
                        key={p.portLabel} 
                        className={`w-3 h-6 rounded-sm transition-all duration-300 ${isDimmed ? 'opacity-20 grayscale' : 'opacity-100'}`}
                        style={{ backgroundColor: RAIL_COLORS[p.railId], boxShadow: isDimmed ? 'none' : `0 0 8px ${RAIL_COLORS[p.railId]}` }}
                        title={`${p.portLabel} -> Rail ${p.railId} (GPU ${p.gpuId})`}
                    />
                )
            })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full bg-gray-900 rounded-md border border-gray-700 overflow-hidden group hover:border-nvidia transition-colors">
      {/* Chassis Header */}
      <div className="bg-gray-800 px-2 py-1 flex justify-between items-center border-b border-gray-700">
        <span className="text-xs font-mono font-bold text-gray-300">{node.id}</span>
        <span className="text-[10px] text-nvidia tracking-wider">DGX H100</span>
      </div>

      {/* Rear Panel Simulation */}
      <div className="p-2 grid grid-cols-[3fr_1fr] gap-4 h-24">
        
        {/* Compute Tray (Left/Center) - Cedar-7 Modules */}
        <div className="bg-gray-950 rounded border border-gray-800 p-1 flex flex-col justify-center">
             <div className="text-[8px] text-gray-600 mb-1 text-center">COMPUTE FABRIC (NVLINK SWITCH / CEDAR-7)</div>
             <div className="flex justify-center gap-2">
                {[0, 1, 2, 3].map(i => (
                    <div key={i}>{getPortStyle(i)}</div>
                ))}
             </div>
        </div>

        {/* IO Tray (Right) - PCIe */}
        <div className="bg-gray-950 rounded border border-gray-800 p-1 flex flex-col items-center justify-around">
            <div className="text-[8px] text-gray-600 text-center">STORAGE/MGMT</div>
            <div className="w-full h-3 bg-purple-900/50 rounded border border-purple-500/30"></div>
            <div className="w-full h-3 bg-purple-900/50 rounded border border-purple-500/30"></div>
            <div className="w-full h-3 bg-blue-900/50 rounded border border-blue-500/30 mt-2"></div>
        </div>

      </div>
      
      {/* PSU Indicators */}
      <div className="absolute bottom-0 w-full flex justify-between px-4 pb-1">
          <div className="flex gap-1">
            {[1,2,3,4,5,6].map(i => <div key={i} className="w-2 h-1 bg-green-500 rounded-full animate-pulse"></div>)}
          </div>
      </div>
    </div>
  );
};

export default DGXChassis;