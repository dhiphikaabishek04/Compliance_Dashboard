'use client';

import React, { useState, useMemo } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import { motion } from 'framer-motion';
import { Network, ArrowRight, Share2, HelpCircle } from 'lucide-react';

export default function NetworkGraph() {
  const { datasets, activeDatasetId } = useDashboardStore();
  const data = datasets.find(d => d.id === activeDatasetId);
  const theme: string = 'light';
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);

  const virtualBranches = data?.virtualBranches || [];

  // Group nodes and prepare layout positions
  const graphData = useMemo(() => {
    if (virtualBranches.length === 0) return { nodes: [], links: [] };

    // Get top 25 records to prevent SVG clutter and ensure high performance rendering
    const items = virtualBranches.slice(0, 25);
    const nodes: any[] = [];
    const links: any[] = [];
    const nodeMap = new Map<string, any>();

    let elements: any[] = [];
    virtualBranches.forEach((item: any, idx: number) => {
      // Angle for circular layout
      const angle = (idx / items.length) * 2 * Math.PI;
      const radius = 160;
      const x = 250 + radius * Math.cos(angle);
      const y = 200 + radius * Math.sin(angle);

      const nodeObj = {
        id: item.code,
        label: item.code,
        type: 'source',
        category: item.category,
        count: item.count,
        note: item.note,
        x,
        y
      };
      
      nodes.push(nodeObj);
      nodeMap.set(item.code, nodeObj);

      // Target node (center or mapped address)
      const targetId = item.mappedTo || 'CENTRAL';
      if (!nodeMap.has(targetId)) {
        // Target nodes placed slightly offset in the inner ring
        const targetAngle = angle + Math.PI / items.length;
        const targetRadius = 60;
        const tx = 250 + targetRadius * Math.cos(targetAngle);
        const ty = 200 + targetRadius * Math.sin(targetAngle);

        const targetNode = {
          id: targetId,
          label: targetId,
          type: 'target',
          category: 'Destination Hub',
          count: 0,
          note: `Mapped routing node`,
          x: tx,
          y: ty
        };
        nodes.push(targetNode);
        nodeMap.set(targetId, targetNode);
      }

      links.push({
        source: item.code,
        target: targetId,
        category: item.category
      });
    });

    return { nodes, links };
  }, [virtualBranches]);

  return (
    <div className={`border rounded-xl p-5 relative overflow-hidden ${
      theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5 text-emerald-500" />
            Virtual Routing Network Graph
          </h3>
          <p className="text-[10px] text-zinc-500 mt-0.5">Top mapped child-virtual routing paths</p>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-zinc-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Source Code</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Mapped Hub</span>
        </div>
      </div>

      <div className="relative flex flex-col lg:flex-row items-center gap-6">
        {/* SVG Drawing Canvas */}
        <div className="flex-1 w-full max-w-[500px] aspect-[5/4] relative border border-zinc-850/65 bg-zinc-950/20 rounded-lg overflow-hidden">
          {graphData.nodes.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-500">
              No virtual mappings to graph.
            </div>
          ) : (
            <svg viewBox="0 0 500 400" className="w-full h-full">
              {/* Link paths */}
              {graphData.links.map((link, idx) => {
                const sourceNode = graphData.nodes.find(n => n.id === link.source);
                const targetNode = graphData.nodes.find(n => n.id === link.target);
                if (!sourceNode || !targetNode) return null;

                const isHovered = hoveredNode && (hoveredNode.id === link.source || hoveredNode.id === link.target);

                return (
                  <g key={`link-${idx}`}>
                    <path
                      d={`M ${sourceNode.x} ${sourceNode.y} Q 250 200 ${targetNode.x} ${targetNode.y}`}
                      fill="none"
                      stroke={isHovered ? '#10b981' : theme === 'dark' ? '#27272a' : '#e4e4e7'}
                      strokeWidth={isHovered ? 2 : 1}
                      strokeDasharray={link.category.toLowerCase().includes('child') ? '0' : '4,4'}
                      className="transition-all duration-200"
                    />
                    {isHovered && (
                      <circle r="4" fill="#10b981">
                        <animateMotion
                          path={`M ${sourceNode.x} ${sourceNode.y} Q 250 200 ${targetNode.x} ${targetNode.y}`}
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Node handles */}
              {graphData.nodes.map((node, idx) => {
                const isSelected = hoveredNode?.id === node.id;
                const isHub = node.type === 'target';

                return (
                  <g
                    key={`node-${idx}`}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <circle
                      r={isHub ? 8 : 6}
                      fill={isHub ? '#3b82f6' : '#10b981'}
                      stroke={isSelected ? '#ffffff' : 'transparent'}
                      strokeWidth={1.5}
                      className="transition-all duration-200"
                    />
                    <text
                      y={isHub ? -12 : 12}
                      textAnchor="middle"
                      fontSize={8}
                      fontWeight={isHub ? 'bold' : 'normal'}
                      fill={theme === 'dark' ? '#a1a1aa' : '#52525b'}
                      className="pointer-events-none select-none font-mono"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Node Detail Drawer Card */}
        <div className={`w-full lg:w-[220px] p-4 rounded-xl border flex flex-col justify-between self-stretch ${
          theme === 'dark' ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
        }`}>
          {hoveredNode ? (
            <div className="space-y-3">
              <div>
                <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">Selected Node</span>
                <span className="text-sm font-bold font-mono text-zinc-100" style={{ color: theme === 'dark' ? '#f4f4f5' : '#18181b' }}>{hoveredNode.id}</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 uppercase block">Category</span>
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold mt-0.5 ${
                  hoveredNode.category.toLowerCase().includes('child')
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                    : hoveredNode.category.toLowerCase().includes('virtual')
                    ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                    : 'bg-zinc-800 text-zinc-300'
                }`}>
                  {hoveredNode.category}
                </span>
              </div>
              {hoveredNode.count > 0 && (
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase block">Total Mapped Records</span>
                  <span className="text-xs font-mono font-semibold text-zinc-200" style={{ color: theme === 'dark' ? '#e4e4e7' : '#27272a' }}>{hoveredNode.count} records</span>
                </div>
              )}
              {hoveredNode.note && (
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase block">Note</span>
                  <p className="text-[10px] text-zinc-400 leading-normal line-clamp-4">{hoveredNode.note}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full py-10">
              <HelpCircle className="w-8 h-8 text-zinc-650 mb-2 opacity-50" />
              <span className="text-xs text-zinc-400 font-medium">Hover over nodes</span>
              <p className="text-[10px] text-zinc-500 mt-1 max-w-xs">Hover nodes to view mapping relations and categories.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
