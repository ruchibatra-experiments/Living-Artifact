import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { motion } from 'motion/react';

interface QualityMetric {
  name: string;
  score: number;
  color: string;
}

interface RadialQualityChartProps {
  metrics: QualityMetric[];
  size?: number;
}

export default function RadialQualityChart({ metrics, size = 300 }: RadialQualityChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const radius = size / 2 - 40;
    const centerX = size / 2;
    const centerY = size / 2;

    const g = svg.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // Create radial scale
    const angleScale = d3.scaleLinear()
      .domain([0, metrics.length])
      .range([0, 2 * Math.PI]);

    // Create radial grid
    const gridLevels = [0.25, 0.5, 0.75, 1];
    
    // Add grid circles
    gridLevels.forEach((level) => {
      g.append('circle')
        .attr('r', radius * level)
        .attr('fill', 'none')
        .attr('stroke', '#e2e8f0')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,2');
    });

    // Add axis lines
    metrics.forEach((_, i) => {
      const angle = angleScale(i) - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      g.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', x)
        .attr('y2', y)
        .attr('stroke', '#cbd5e1')
        .attr('stroke-width', 1);
    });

    // Create the area path
    const lineGenerator = d3.lineRadial<QualityMetric>()
      .angle((_, i) => angleScale(i) - Math.PI / 2)
      .radius(d => d.score * radius)
      .curve(d3.curveCardinalClosed);

    const areaPath = g.append('path')
      .datum(metrics)
      .attr('d', lineGenerator)
      .attr('fill', 'url(#radialGradient)')
      .attr('fill-opacity', 0.6)
      .attr('stroke', '#8b5cf6') // Changed to vibrant purple
      .attr('stroke-width', 3)
      .attr('stroke-linejoin', 'round')
      .style('filter', 'drop-shadow(0 4px 12px rgba(139, 92, 246, 0.4)) drop-shadow(0 0 20px rgba(99, 102, 241, 0.3))');

    // Add gradient
    const gradient = svg.append('defs')
      .append('radialGradient')
      .attr('id', 'radialGradient');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#a855f7') // Vibrant purple
      .attr('stop-opacity', 0.9);

    gradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', '#6366f1') // Indigo
      .attr('stop-opacity', 0.6);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#3b82f6') // Blue
      .attr('stop-opacity', 0.3);

    // Animate the path
    const totalLength = areaPath.node()?.getTotalLength() || 0;
    areaPath
      .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(1500)
      .ease(d3.easeCubicInOut)
      .attr('stroke-dashoffset', 0);

    // Add data points
    const points = g.selectAll('.data-point')
      .data(metrics)
      .enter().append('g')
      .attr('class', 'data-point')
      .attr('transform', (d, i) => {
        const angle = angleScale(i) - Math.PI / 2;
        const x = Math.cos(angle) * d.score * radius;
        const y = Math.sin(angle) * d.score * radius;
        return `translate(${x}, ${y})`;
      });

    points.append('circle')
      .attr('r', 0)
      .attr('fill', '#8b5cf6') // Changed to vibrant purple
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('filter', 'drop-shadow(0 2px 8px rgba(139, 92, 246, 0.5))')
      .transition()
      .delay((_, i) => i * 200 + 500)
      .duration(400)
      .attr('r', 6);

    // Add interactive tooltips
    points.append('circle')
      .attr('r', 12)
      .attr('fill', 'transparent')
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this.previousSibling as SVGCircleElement)
          .transition()
          .duration(200)
          .attr('r', 8);

        // Show tooltip
        const tooltip = g.append('g')
          .attr('class', 'tooltip')
          .attr('transform', d3.select(this.parentNode as SVGGElement).attr('transform'));

        tooltip.append('rect')
          .attr('x', -40)
          .attr('y', -35)
          .attr('width', 80)
          .attr('height', 25)
          .attr('fill', '#1e293b')
          .attr('rx', 4)
          .attr('opacity', 0.9);

        tooltip.append('text')
          .attr('text-anchor', 'middle')
          .attr('y', -20)
          .attr('fill', '#fff')
          .attr('font-size', '12px')
          .text(`${Math.round(d.score * 100)}%`);
      })
      .on('mouseout', function() {
        d3.select(this.previousSibling as SVGCircleElement)
          .transition()
          .duration(200)
          .attr('r', 6);

        g.selectAll('.tooltip').remove();
      });

    // Add labels
    metrics.forEach((metric, i) => {
      const angle = angleScale(i) - Math.PI / 2;
      const labelRadius = radius + 30;
      const x = Math.cos(angle) * labelRadius;
      const y = Math.sin(angle) * labelRadius;

      g.append('text')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', '#475569')
        .attr('font-size', '12px')
        .attr('font-weight', '600')
        .style('opacity', 0)
        .text(metric.name)
        .transition()
        .delay(i * 200 + 1000)
        .duration(400)
        .style('opacity', 1);
    });

  }, [metrics, size]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-center"
    >
      <svg
        ref={svgRef}
        width={size}
        height={size}
        className="overflow-visible"
      />
    </motion.div>
  );
}