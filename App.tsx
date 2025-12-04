import React, { useState, useMemo } from 'react';
import { generateClusterData } from './services/topologyGenerator';
import LogicalGraph from './components/LogicalGraph';
import PhysicalRack from './components/PhysicalRack';
import { RAIL_COLORS, RAIL_NAMES, SU_COUNT } from './constants';
import { LayoutGrid, Network, Cpu, Info } from 'lucide-react';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'PHYSICAL' | 'LOGICAL'>('PHYSICAL');
  const [activeRail, setActiveRail] = useState<number | null>(null);
  
  // Generate data once
  const data = useMemo(() => generateClusterData(), []);

  // Group nodes by SU and Rack for Physical View
  const racks = useMemo(() => {
    const rackMap = new Map<number, typeof data.nodes>();
    data.nodes.forEach(node => {
      if (!rackMap.has(node.rackId)) {
        rackMap.set(node.rackId, []);
      }
      rackMap.get(node.rackId)?.push(node);
    });
    return Array.from(rackMap.entries()).sort((a, b) => a[0] - b[0]);
  }, [data]);

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-200 font-sans overflow-hidden">
      
      {/* Header */}
      <header className="h-16 border-b border-gray-800 bg-gray-900/50 backdrop-blur flex items-center px-6 justify-between flex-shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-nvidia rounded flex items-center justify-center shadow-[0_0_15px_rgba(118,185,0,0.4)]">
            <Cpu className="text-black w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white">DGX <span className="text-nvidia">H100</span> SuperPOD</h1>
            <p className="text-[10px] text-gray-400 font-mono tracking-wider">127 NODES | RAIL-OPTIMIZED TOPOLOGY</p>
          </div>
        </div>

        <div className="flex bg-gray-900 p-1 rounded-lg border border-gray-800">
          <button 
            onClick={() => setViewMode('PHYSICAL')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm transition-all ${viewMode === 'PHYSICAL' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <LayoutGrid size={14} /> Physical
          </button>
          <button 
            onClick={() => setViewMode('LOGICAL')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm transition-all ${viewMode === 'LOGICAL' ? 'bg-gray-800 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Network size={14} /> Logical
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex relative overflow-hidden">
        
        {/* Sidebar - Controls */}
        <aside className="w-64 bg-gray-900 border-r border-gray-800 p-4 flex flex-col gap-6 overflow-y-auto flex-shrink-0 z-40">
          
          {/* Rail Selector */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Compute Fabric Rails</h3>
            <div className="space-y-1">
              <button 
                onClick={() => setActiveRail(null)}
                className={`w-full text-left px-3 py-2 rounded text-xs font-mono transition-colors border ${activeRail === null ? 'bg-gray-800 border-gray-600 text-white' : 'border-transparent text-gray-400 hover:bg-gray-800/50'}`}
              >
                ALL RAILS (OVERVIEW)
              </button>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(rail => (
                <button
                  key={rail}
                  onClick={() => setActiveRail(rail)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-mono transition-all border ${activeRail === rail ? 'bg-gray-800 border-gray-600' : 'border-transparent hover:bg-gray-800/50'}`}
                >
                  <span style={{ color: activeRail === rail ? 'white' : '#9ca3af' }}>{RAIL_NAMES[rail]}</span>
                  <div 
                    className="w-2 h-2 rounded-full shadow-[0_0_8px]"
                    style={{ backgroundColor: RAIL_COLORS[rail], boxShadow: `0 0 5px ${RAIL_COLORS[rail]}` }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Stats / Info */}
          <div className="bg-gray-950/50 rounded p-3 border border-gray-800 text-xs space-y-2">
            <h4 className="text-gray-400 font-semibold mb-2 flex items-center gap-2"><Info size={12}/> Specifications</h4>
            <div className="flex justify-between">
              <span className="text-gray-500">Nodes</span>
              <span className="text-gray-300">127</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">GPUs</span>
              <span className="text-gray-300">{127 * 8} x H100</span>
            </div>
             <div className="flex justify-between">
              <span className="text-gray-500">Leaf Switches</span>
              <span className="text-gray-300">{SU_COUNT * 8}</span>
            </div>
             <div className="flex justify-between">
              <span className="text-gray-500">Spine Switches</span>
              <span className="text-gray-300">16</span>
            </div>
            <div className="mt-3 pt-2 border-t border-gray-800">
               <span className="text-gray-500 block mb-1">Total Bandwidth</span>
               <span className="text-nvidia font-mono text-sm">57.6 TB/s (Bisection)</span>
            </div>
          </div>

        </aside>

        {/* Visualization Stage */}
        <div className="flex-grow bg-[#050a14] relative overflow-hidden">
          {viewMode === 'PHYSICAL' && (
            <div className="absolute inset-0 overflow-x-auto overflow-y-hidden p-8 flex items-start">
               <div className="flex gap-4">
                  {/* Group Racks by SU usually, but just render strictly linearly for now */}
                  {Array.from({length: SU_COUNT}).map((_, suIndex) => {
                      // Filter racks belonging to this SU
                      const suRacks = racks.filter(([id]) => Math.floor(id / 8) === suIndex); // Approx 8 racks per SU
                      
                      return (
                        <div key={suIndex} className="flex gap-4 p-4 border border-dashed border-gray-800 rounded-xl bg-gray-900/20 mr-8">
                             <div className="w-8 flex items-center justify-center">
                                 <span className="-rotate-90 whitespace-nowrap text-2xl font-bold text-gray-800 tracking-widest">SCALABLE UNIT {suIndex + 1}</span>
                             </div>
                             {suRacks.map(([rackId, nodes]) => (
                                <PhysicalRack key={rackId} rackId={rackId} nodes={nodes} activeRail={activeRail} />
                             ))}
                             {/* Network Rack Placeholder per SU */}
                             <div className="w-72 bg-gray-900/50 border border-gray-800 rounded-lg flex flex-col items-center justify-center opacity-60">
                                <Network className="text-gray-700 mb-2" size={48} />
                                <span className="text-gray-500 font-mono text-xs">NETWORK RACK</span>
                                <span className="text-gray-600 text-[10px] mt-1">8x Leaf Switches</span>
                             </div>
                        </div>
                      )
                  })}
               </div>
            </div>
          )}

          {viewMode === 'LOGICAL' && (
            <div className="w-full h-full flex items-center justify-center">
                <LogicalGraph 
                  data={data} 
                  activeRail={activeRail} 
                  width={window.innerWidth - 256} // subtract sidebar
                  height={window.innerHeight - 64} // subtract header
                />
            </div>
          )}
          
          {/* Legend Overlay */}
          {activeRail && (
             <div className="absolute top-6 right-6 bg-black/80 backdrop-blur border border-gray-700 p-4 rounded-lg max-w-sm pointer-events-none">
                <h4 className="text-nvidia font-bold mb-1">{RAIL_NAMES[activeRail]} ISOLATION</h4>
                <p className="text-xs text-gray-300">
                    Visualizing exclusively the traffic path for GPU {(activeRail - 1)}. 
                    In this mode, all other rails are dimmed. Notice the independent fat-tree structure formed by the {activeRail === 1 ? 'Red' : 'Active'} links connecting specific Cedar-7 ports to their dedicated Leaf and Spine switches.
                </p>
             </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default App;