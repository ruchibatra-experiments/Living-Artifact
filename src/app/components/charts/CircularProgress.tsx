import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { motion } from 'motion/react';

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  icon?: React.ReactNode;
}

export default function CircularProgress({
  value,
  size = 120,
  strokeWidth = 12,
  color = 'url(#vibrantGradient)', // Changed to gradient
  label,
  icon
}: CircularProgressProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const radius = (size - strokeWidth) / 2;
    const centerX = size / 2;
    const centerY = size / 2;

    // Add vibrant gradient definitions
    const defs = svg.append('defs');
    
    // Main vibrant gradient
    const vibrantGradient = defs.append('linearGradient')
      .attr('id', 'vibrantGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    
    vibrantGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#a855f7'); // Purple
    
    vibrantGradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#6366f1'); // Indigo
    
    vibrantGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#3b82f6'); // Blue

    const g = svg.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // Create arc generator
    const arc = d3.arc()
      .innerRadius(radius - strokeWidth / 2)
      .outerRadius(radius + strokeWidth / 2)
      .startAngle(0)
      .cornerRadius(strokeWidth / 2);

    // Background circle with subtle gradient
    g.append('path')
      .datum({ endAngle: 2 * Math.PI })
      .attr('d', arc as any)
      .attr('fill', '#f1f5f9')
      .attr('opacity', 0.5);

    // Progress arc with vibrant gradient
    const progressArc = g.append('path')
      .datum({ endAngle: 0 })
      .attr('d', arc as any)
      .attr('fill', typeof color === 'string' && color.startsWith('#') ? color : 'url(#vibrantGradient)')
      .style('filter', 'drop-shadow(0 4px 12px rgba(168, 85, 247, 0.4)) drop-shadow(0 0 20px rgba(99, 102, 241, 0.3))');

    // Animate progress
    progressArc
      .transition()
      .duration(1500)
      .ease(d3.easeCubicOut)
      .attrTween('d', function() {
        const interpolate = d3.interpolate(0, value * 2 * Math.PI);
        return function(t) {
          return arc({ endAngle: interpolate(t) } as any) || '';
        };
      });

    // Add percentage text with gradient
    const textGradient = defs.append('linearGradient')
      .attr('id', 'textGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%');
    
    textGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#8b5cf6');
    
    textGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#6366f1');

    const text = g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('y', label ? -10 : 0)
      .attr('fill', 'url(#textGradient)')
      .attr('font-size', `${size / 5}px`)
      .attr('font-weight', 'bold')
      .style('filter', 'drop-shadow(0 2px 4px rgba(139, 92, 246, 0.2))')
      .text('0%');

    // Animate text
    text.transition()
      .duration(1500)
      .ease(d3.easeCubicOut)
      .tween('text', function() {
        const interpolate = d3.interpolate(0, value * 100);
        return function(t) {
          d3.select(this).text(`${Math.round(interpolate(t))}%`);
        };
      });

    // Add label if provided
    if (label) {
      g.append('text')
        .attr('text-anchor', 'middle')
        .attr('y', 15)
        .attr('fill', '#64748b')
        .attr('font-size', '11px')
        .style('opacity', 0)
        .text(label)
        .transition()
        .delay(1000)
        .duration(400)
        .style('opacity', 1);
    }

  }, [value, size, strokeWidth, color, label]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
      className="relative inline-block"
    >
      {icon && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {icon}
        </div>
      )}
      <svg
        ref={svgRef}
        width={size}
        height={size}
      />
    </motion.div>
  );
}