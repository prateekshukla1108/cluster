import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ClusterData, NodeType } from '../types';
import { RAIL_COLORS } from '../constants';

interface Props {
  data: ClusterData;
  activeRail: number | null; // null means all
  width: number;
  height: number;
}

const LogicalGraph: React.FC<Props> = ({ data, activeRail, width, height }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Filter data based on active Rail
    const filteredLinks = activeRail 
      ? data.links.filter(l => l.railId === activeRail)
      : data.links;

    // Identify nodes involved in the filtered links
    const relevantNodeIds = new Set<string>();
    filteredLinks.forEach(l => {
      relevantNodeIds.add(l.source);
      relevantNodeIds.add(l.target);
    });

    // We must include the nodes themselves
    const filteredNodes = [
      ...data.nodes.map(n => ({ id: n.id, group: 'node', type: n.type })),
      ...data.switches.map(s => ({ id: s.id, group: 'switch', tier: s.tier, type: s.type }))
    ].filter(n => activeRail === null || relevantNodeIds.has(n.id) || n.type === NodeType.DGX_H100); 
    // ^ Always keep DGX nodes for context, or filter strict? Let's filter strict to reduce noise if rail selected.
    
    // If strict filtering:
    const strictNodes = filteredNodes.filter(n => activeRail === null ? true : relevantNodeIds.has(n.id));

    // Clear previous
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const simulation = d3.forceSimulation(strictNodes as any)
      .force("link", d3.forceLink(filteredLinks).id((d: any) => d.id).distance(50))
      .force("charge", d3.forceManyBody().strength(-100))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("y", d3.forceY().strength(0.5).y((d: any) => {
          // Tiered layout: Spines top, Leafs mid, Nodes bottom
          if (d.tier === 'Spine') return height * 0.1;
          if (d.tier === 'Leaf') return height * 0.4;
          return height * 0.8;
      }))
      .stop();
      
    // Pre-warm
    for (let i = 0; i < 300; ++i) simulation.tick();

    const g = svg.append("g");
    
    // Zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    
    svg.call(zoom as any);

    // Links
    const link = g.append("g")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(filteredLinks)
      .join("line")
      .attr("stroke", (d) => RAIL_COLORS[d.railId] || '#555')
      .attr("stroke-width", activeRail ? 2 : 0.5)
      .attr("x1", (d: any) => d.source.x)
      .attr("y1", (d: any) => d.source.y)
      .attr("x2", (d: any) => d.target.x)
      .attr("y2", (d: any) => d.target.y);

    // Nodes
    const node = g.append("g")
      .selectAll("circle")
      .data(strictNodes)
      .join("circle")
      .attr("r", (d: any) => d.group === 'switch' ? (d.tier === 'Spine' ? 12 : 8) : 5)
      .attr("fill", (d: any) => {
          if (d.group === 'switch') return d.tier === 'Spine' ? '#fff' : '#aaa';
          if (d.type === NodeType.UFM_MGMT) return '#ef4444';
          return '#76b900';
      })
      .attr("cx", (d: any) => d.x)
      .attr("cy", (d: any) => d.y);

    node.append("title").text((d: any) => d.id);

  }, [data, activeRail, width, height]);

  return (
    <svg 
      ref={svgRef} 
      width={width} 
      height={height} 
      className="bg-gray-950 border border-gray-800 rounded-lg shadow-2xl"
    />
  );
};

export default LogicalGraph;