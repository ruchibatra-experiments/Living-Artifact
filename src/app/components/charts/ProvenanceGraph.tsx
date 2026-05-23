import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';

interface DAGNode {
  id: string;
  label: string;
  layer: 'sources' | 'base' | 'morphs';
  metadata?: {
    created?: string;
    author?: string;
    quality?: number;
    isLive?: boolean;
  };
}

interface DAGLink {
  source: string;
  target: string;
}

interface ProvenanceGraphProps {
  width?: number;
  height?: number;
}

export default function ProvenanceGraph({ width = 352, height = 400 }: ProvenanceGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNode, setHoveredNode] = useState<DAGNode | null>(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear any existing content
    d3.select(svgRef.current).selectAll('*').remove();

    // DAG data showing document lineage with layers
    const nodes: DAGNode[] = [
      // Layer 1: Sources
      { id: 'source1', label: 'Salesforce Data', layer: 'sources' },
      { id: 'source2', label: 'Research PDF', layer: 'sources' },
      { id: 'source3', label: 'User Edits', layer: 'sources' },
      
      // Layer 2: Base document
      { 
        id: 'base', 
        label: 'Strategy Doc v3', 
        layer: 'base',
        metadata: {
          created: 'Feb 8, 2026',
          author: 'Sarah Chen',
          quality: 94,
          isLive: true
        }
      },
      
      // Layer 3: Morphs (outputs)
      { id: 'morph1', label: 'Board Slides', layer: 'morphs' },
      { id: 'morph2', label: 'Team Plan', layer: 'morphs' },
      { id: 'morph3', label: 'CFO Email', layer: 'morphs' },
    ];

    const links: DAGLink[] = [
      // Sources to base
      { source: 'source1', target: 'base' },
      { source: 'source2', target: 'base' },
      { source: 'source3', target: 'base' },
      
      // Base to morphs
      { source: 'base', target: 'morph1' },
      { source: 'base', target: 'morph2' },
      { source: 'base', target: 'morph3' },
    ];

    const svg = d3.select(svgRef.current);
    
    // Layout configuration - responsive to width
    const nodeWidth = Math.max(110, Math.min(150, (width - 80) / 3.2));
    const leftMargin = 15;
    const spaceBetweenLayers = (width - leftMargin * 2 - nodeWidth * 3) / 2;
    
    const layerX = {
      sources: leftMargin,
      base: leftMargin + nodeWidth + spaceBetweenLayers,
      morphs: leftMargin + (nodeWidth + spaceBetweenLayers) * 2
    };
    
    const nodeHeight = 45;
    const spacing = 15;

    // Calculate Y positions for each layer
    const getLayerNodes = (layer: string) => nodes.filter(n => n.layer === layer);
    const sourcesNodes = getLayerNodes('sources');
    const morphsNodes = getLayerNodes('morphs');
    
    const totalHeightSources = sourcesNodes.length * nodeHeight + (sourcesNodes.length - 1) * spacing;
    const totalHeightMorphs = morphsNodes.length * nodeHeight + (morphsNodes.length - 1) * spacing;
    const startYSources = (height - totalHeightSources) / 2;
    const startYMorphs = (height - totalHeightMorphs) / 2;

    // Position nodes
    const nodePositions = new Map<string, { x: number, y: number, width: number, height: number }>();
    
    sourcesNodes.forEach((node, i) => {
      nodePositions.set(node.id, {
        x: layerX.sources,
        y: startYSources + i * (nodeHeight + spacing),
        width: nodeWidth,
        height: nodeHeight
      });
    });

    nodePositions.set('base', {
      x: layerX.base,
      y: (height - 90) / 2, // Taller base node
      width: nodeWidth,
      height: 90
    });

    morphsNodes.forEach((node, i) => {
      nodePositions.set(node.id, {
        x: layerX.morphs,
        y: startYMorphs + i * (nodeHeight + spacing),
        width: nodeWidth,
        height: nodeHeight
      });
    });

    // Draw links
    const linksGroup = svg.append('g');
    
    links.forEach(link => {
      const sourcePos = nodePositions.get(link.source)!;
      const targetPos = nodePositions.get(link.target)!;
      
      const x1 = sourcePos.x + sourcePos.width;
      const y1 = sourcePos.y + sourcePos.height / 2;
      const x2 = targetPos.x;
      const y2 = targetPos.y + targetPos.height / 2;
      
      // Gradient arrow with vibrant colors
      linksGroup.append('line')
        .attr('x1', x1)
        .attr('y1', y1)
        .attr('x2', x2)
        .attr('y2', y2)
        .attr('stroke', 'url(#linkGradient)')
        .attr('stroke-width', 2)
        .attr('marker-end', 'url(#arrow)')
        .style('filter', 'drop-shadow(0 2px 4px rgba(139, 92, 246, 0.2))');
    });

    // Add gradient for links
    const linkGradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'linkGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');
    
    linkGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#a855f7'); // Purple
    
    linkGradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#6366f1'); // Indigo
    
    linkGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#3b82f6'); // Blue

    // Add arrow marker with gradient
    svg.select('defs').append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 9)
      .attr('refY', 5)
      .attr('markerWidth', 5)
      .attr('markerHeight', 5)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', '#6366f1'); // Indigo

    // Draw nodes
    const nodesGroup = svg.append('g');
    
    // Create node gradients
    const nodeGradients = svg.select('defs');
    
    // Gradient for base node
    const baseGradient = nodeGradients.append('linearGradient')
      .attr('id', 'baseNodeGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    
    baseGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#a855f7');
    
    baseGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#6366f1');
    
    // Gradient for source nodes
    const sourceGradient = nodeGradients.append('linearGradient')
      .attr('id', 'sourceNodeGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    
    sourceGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#14b8a6');
    
    sourceGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0d9488');
    
    // Gradient for morph nodes
    const morphGradient = nodeGradients.append('linearGradient')
      .attr('id', 'morphNodeGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    
    morphGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#ec4899');
    
    morphGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#db2777');
    
    nodes.forEach(node => {
      const pos = nodePositions.get(node.id)!;
      const nodeGroup = nodesGroup.append('g')
        .attr('class', 'dag-node')
        .style('cursor', 'pointer');

      // Determine fill based on node layer
      let nodeFill = '#ffffff';
      if (node.layer === 'base') {
        nodeFill = 'url(#baseNodeGradient)';
      } else if (node.layer === 'sources') {
        nodeFill = 'url(#sourceNodeGradient)';
      } else if (node.layer === 'morphs') {
        nodeFill = 'url(#morphNodeGradient)';
      }

      // Node background
      nodeGroup.append('rect')
        .attr('x', pos.x)
        .attr('y', pos.y)
        .attr('width', pos.width)
        .attr('height', pos.height)
        .attr('rx', 8)
        .attr('fill', nodeFill)
        .attr('stroke', 'rgba(255, 255, 255, 0.5)')
        .attr('stroke-width', 2)
        .style('filter', 'drop-shadow(0 4px 12px rgba(139, 92, 246, 0.3))')
        .on('mouseenter', function(event) {
          d3.select(this)
            .transition()
            .duration(200)
            .attr('stroke', 'rgba(255, 255, 255, 0.8)')
            .attr('stroke-width', 3)
            .style('filter', 'drop-shadow(0 8px 20px rgba(139, 92, 246, 0.5))');
          
          setHoveredNode(node);
          setHoverPosition({ x: event.pageX, y: event.pageY });
        })
        .on('mousemove', function(event) {
          setHoverPosition({ x: event.pageX, y: event.pageY });
        })
        .on('mouseleave', function() {
          d3.select(this)
            .transition()
            .duration(200)
            .attr('stroke', 'rgba(255, 255, 255, 0.5)')
            .attr('stroke-width', 2)
            .style('filter', 'drop-shadow(0 4px 12px rgba(139, 92, 246, 0.3))');
          
          setHoveredNode(null);
        });

      // Node label - white text for better contrast on gradients
      const labelText = nodeGroup.append('text')
        .attr('x', pos.x + pos.width / 2)
        .attr('y', pos.y + pos.height / 2)
        .attr('text-anchor', 'middle')
        .attr('dy', node.layer === 'base' ? '-15' : '0.35em')
        .attr('font-size', node.layer === 'base' ? '12px' : '11px')
        .attr('font-weight', '700')
        .attr('fill', '#ffffff')
        .attr('pointer-events', 'none')
        .style('text-shadow', '0 1px 2px rgba(0,0,0,0.3)');

      // Wrap text if needed for base node
      if (node.layer === 'base') {
        const words = node.label.split(' ');
        labelText.text('');
        
        words.forEach((word, i) => {
          labelText.append('tspan')
            .attr('x', pos.x + pos.width / 2)
            .attr('dy', i === 0 ? 0 : '1.1em')
            .text(word);
        });
      } else {
        // Single line for other nodes, truncate if too long
        const maxLength = 14;
        const displayText = node.label.length > maxLength 
          ? node.label.substring(0, maxLength - 1) + '…' 
          : node.label;
        labelText.text(displayText);
      }
    });

    // Add layer labels at the top
    const layerLabels = [
      { label: 'Layer 1: Sources', x: layerX.sources + nodeWidth / 2 },
      { label: 'Layer 2: Base', x: layerX.base + nodeWidth / 2 },
      { label: 'Layer 3: Morphs', x: layerX.morphs + nodeWidth / 2 },
    ];

    svg.append('g')
      .selectAll('text')
      .data(layerLabels)
      .enter()
      .append('text')
      .attr('x', d => d.x)
      .attr('y', 15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#64748b')
      .text(d => d.label);

  }, [width, height]);

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200"
      >
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="w-full"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </motion.div>

      {/* Hover tooltip */}
      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-3 pointer-events-none"
            style={{
              left: hoverPosition.x + 10,
              top: hoverPosition.y + 10,
              minWidth: '200px'
            }}
          >
            <div className="text-sm font-semibold text-slate-800 mb-2">
              {hoveredNode.label}
            </div>
            {hoveredNode.metadata && (
              <div className="space-y-1 text-xs text-slate-600">
                {hoveredNode.metadata.created && (
                  <div>Created: {hoveredNode.metadata.created}</div>
                )}
                {hoveredNode.metadata.author && (
                  <div>By: {hoveredNode.metadata.author}</div>
                )}
                {hoveredNode.layer === 'base' && (
                  <>
                    <div>Based on: 3 sources</div>
                    <div>Powers: 3 morphs</div>
                  </>
                )}
                <div className="text-slate-600 pt-1">Click to see details →</div>
              </div>
            )}
            {!hoveredNode.metadata && (
              <div className="text-xs text-slate-500">
                {hoveredNode.layer === 'sources' && 'Source document'}
                {hoveredNode.layer === 'morphs' && 'Generated output format'}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}