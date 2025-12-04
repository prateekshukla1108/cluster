import React from 'react';
import { DGXNode } from '../types';
import DGXChassis from './DGXChassis';

interface Props {
  rackId: number;
  nodes: DGXNode[];
  activeRail: number | null;
}

const PhysicalRack: React.FC<Props> = ({ rackId, nodes, activeRail }) => {
  // Sort nodes by U position descending (Top to Bottom)
  const sortedNodes = [...nodes].sort((a, b) => b.uPosition - a.uPosition);

  return (
    <div className="w-72 flex-shrink-0 flex flex-col bg-gray-900 border-x border-t border-gray-800 rounded-t-lg mx-2">
      <div className="bg-gray-800 text-gray-400 text-xs font-mono py-2 text-center border-b border-gray-700 uppercase tracking-widest shadow-md z-10 sticky top-0">
        Rack {rackId < 10 ? `0${rackId}` : rackId}
      </div>
      <div className="p-2 space-y-4 flex-grow bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        {sortedNodes.map(node => (
          <DGXChassis key={node.id} node={node} highlightRail={activeRail} />
        ))}
        {sortedNodes.length < 4 && (
            <div className="h-32 border border-gray-800/50 rounded flex items-center justify-center">
                <span className="text-gray-700 text-xs rotate-45">Empty / Network Patching</span>
            </div>
        )}
      </div>
      <div className="h-4 bg-gray-800 border-t border-gray-700 rounded-b-lg"></div>
    </div>
  );
};

export default PhysicalRack;