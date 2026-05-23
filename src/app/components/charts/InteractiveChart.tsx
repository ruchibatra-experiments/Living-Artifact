import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';

export type ChartType = 'line' | 'bar' | 'area' | 'pie' | 'scatter';

interface ChartData {
  label: string;
  value: number;
  group?: string;
}

interface InteractiveChartProps {
  type: ChartType;
  data: ChartData[];
  width?: number;
  height?: number;
  color?: string;
}

interface TooltipData extends ChartData {
  x: number;
  y: number;
}

export default function InteractiveChart({
  type,
  data,
  width = 600,
  height = 300,
  color = '#94a3b8' // Muted slate color
}: InteractiveChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredData, setHoveredData] = useState<TooltipData | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width, height });
  const isInitialMount = useRef(true);

  // Responsive sizing - measure container and update dimensions
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        // Only update if we have a valid width (greater than 0)
        if (containerWidth > 0) {
          // Maintain aspect ratio (2:1) with min/max constraints
          const newHeight = Math.max(200, Math.min(containerWidth / 2, height));
          setDimensions({ 
            width: containerWidth, 
            height: newHeight 
          });
        }
      }
    });

    resizeObserver.observe(containerRef.current);
    
    // Also set initial dimensions immediately
    const initialWidth = containerRef.current.offsetWidth;
    if (initialWidth > 0) {
      const newHeight = Math.max(200, Math.min(initialWidth / 2, height));
      setDimensions({ 
        width: initialWidth, 
        height: newHeight 
      });
    }
    
    return () => resizeObserver.disconnect();
  }, [height]);

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    
    // Only clear everything on initial mount or type change
    if (isInitialMount.current) {
      svg.selectAll('*').remove();
      isInitialMount.current = false;
    }

    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const innerWidth = dimensions.width - margin.left - margin.right;
    const innerHeight = dimensions.height - margin.top - margin.bottom;

    let g = svg.select<SVGGElement>('g.main-group');
    if (g.empty()) {
      g = svg.append('g')
        .attr('class', 'main-group')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);
    }

    if (type === 'pie') {
      renderPieChart(g, data, innerWidth, innerHeight);
    } else {
      updateCartesianChart(g, data, innerWidth, innerHeight, type, margin);
    }
  }, [type, data, dimensions, color]);

  const renderPieChart = (g: d3.Selection<SVGGElement, unknown, null, undefined>, data: ChartData[], width: number, height: number) => {
    const radius = Math.min(width, height) / 2;
    const centerX = width / 2;
    const centerY = height / 2;

    const pie = d3.pie<ChartData>()
      .value(d => d.value)
      .sort(null)
      .padAngle(0.02);

    const arc = d3.arc<d3.PieArcDatum<ChartData>>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius)
      .cornerRadius(4);

    const arcHover = d3.arc<d3.PieArcDatum<ChartData>>()
      .innerRadius(radius * 0.58)
      .outerRadius(radius * 1.08)
      .cornerRadius(4);

    const colorScale = d3.scaleOrdinal<string>()
      .domain(data.map(d => d.label))
      .range(['#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a']); // Muted slate/gray tones

    const pieGroup = g.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    const slices = pieGroup.selectAll('path')
      .data(pie(data))
      .enter().append('path')
      .attr('fill', d => colorScale(d.data.label))
      .attr('stroke', '#fff')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .style('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))')
      .on('mouseover', function(event, d) {
        const [x, y] = arc.centroid(d);
        d3.select(this)
          .transition()
          .duration(300)
          .ease(d3.easeCubicOut)
          .attr('d', arcHover as any)
          .style('filter', 'drop-shadow(0 8px 12px rgba(0,0,0,0.2))');
        
        setTooltipPosition({ 
          x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
          y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
        });
        setHoveredData({ ...d.data, x, y });
      })
      .on('mousemove', function(event) {
        setTooltipPosition({ 
          x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
          y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
        });
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(300)
          .ease(d3.easeCubicOut)
          .attr('d', arc as any)
          .style('filter', 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))');
        setHoveredData(null);
      });

    // Animate slices
    slices
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .ease(d3.easeCubicOut)
      .attrTween('d', function(d: any) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function(t) {
          return arc(interpolate(t)) || '';
        };
      });

    // Add percentage labels
    pieGroup.selectAll('text')
      .data(pie(data))
      .enter().append('text')
      .attr('transform', d => {
        const [x, y] = arc.centroid(d);
        return `translate(${x}, ${y})`;
      })
      .attr('text-anchor', 'middle')
      .attr('fill', '#fff')
      .attr('font-size', '13px')
      .attr('font-weight', '700')
      .style('opacity', 0)
      .style('pointer-events', 'none')
      .text(d => {
        const total = data.reduce((sum, item) => sum + item.value, 0);
        const percentage = ((d.data.value / total) * 100).toFixed(0);
        return `${percentage}%`;
      })
      .transition()
      .delay(1000)
      .duration(400)
      .style('opacity', 1);
  };

  const updateCartesianChart = (
    g: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: ChartData[],
    width: number,
    height: number,
    chartType: ChartType,
    margin: { top: number, right: number, bottom: number, left: number }
  ) => {
    // X Scale
    const xScale = d3.scaleBand()
      .domain(data.map(d => d.label))
      .range([0, width])
      .padding(0.2);

    // Y Scale - Update dynamically for live data
    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 0])
      .nice()
      .range([height, 0]);

    // Update or create axes
    let xAxisGroup = g.select<SVGGElement>('g.x-axis');
    if (xAxisGroup.empty()) {
      xAxisGroup = g.append('g')
        .attr('class', 'x-axis')
        .attr('transform', `translate(0, ${height})`);
    }
    xAxisGroup
      .transition()
      .duration(500)
      .call(d3.axisBottom(xScale) as any);
    
    xAxisGroup.selectAll('text')
      .attr('fill', '#64748b')
      .style('font-size', '10px')
      .style('font-weight', '500');

    let yAxisGroup = g.select<SVGGElement>('g.y-axis');
    if (yAxisGroup.empty()) {
      yAxisGroup = g.append('g')
        .attr('class', 'y-axis');
    }
    yAxisGroup
      .transition()
      .duration(500)
      .call(d3.axisLeft(yScale).ticks(5) as any);
    
    yAxisGroup.selectAll('text')
      .attr('fill', '#64748b')
      .style('font-size', '11px')
      .style('font-weight', '500');

    // Style axes
    g.selectAll('.domain, .tick line')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 1);

    // Update or create grid
    let gridGroup = g.select<SVGGElement>('g.grid');
    if (gridGroup.empty()) {
      gridGroup = g.append('g')
        .attr('class', 'grid');
    }
    gridGroup
      .call(d3.axisLeft(yScale)
        .ticks(5)
        .tickSize(-width)
        .tickFormat(() => '') as any)
      .selectAll('line')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-dasharray', '3,3')
      .attr('opacity', 0.5);

    gridGroup.select('.domain').remove();

    // Create or get crosshair
    let crosshair = g.select<SVGGElement>('g.crosshair');
    if (crosshair.empty()) {
      crosshair = g.append('g')
        .attr('class', 'crosshair')
        .style('opacity', 0);

      crosshair.append('line')
        .attr('class', 'vertical-line')
        .attr('stroke', '#64748b')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4')
        .attr('y1', 0)
        .attr('y2', height);

      crosshair.append('line')
        .attr('class', 'horizontal-line')
        .attr('stroke', '#64748b')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4')
        .attr('x1', 0)
        .attr('x2', width);
    }

    const verticalLine = crosshair.select('line.vertical-line');
    const horizontalLine = crosshair.select('line.horizontal-line');

    if (chartType === 'bar') {
      // Create gradient if not exists
      if (g.select('defs').empty()) {
        const gradient = g.append('defs')
          .append('linearGradient')
          .attr('id', 'barGradient')
          .attr('x1', '0%')
          .attr('y1', '0%')
          .attr('x2', '0%')
          .attr('y2', '100%');

        gradient.append('stop')
          .attr('offset', '0%')
          .attr('stop-color', color)
          .attr('stop-opacity', 1);

        gradient.append('stop')
          .attr('offset', '100%')
          .attr('stop-color', d3.color(color)?.darker(0.5)?.toString() || color)
          .attr('stop-opacity', 0.9);
      }

      // UPDATE PATTERN: Data join for bars
      const bars = g.selectAll<SVGRectElement, ChartData>('rect.bar')
        .data(data, d => d.label); // Key function for object constancy

      // EXIT: Remove old bars
      bars.exit()
        .transition()
        .duration(500)
        .attr('y', height)
        .attr('height', 0)
        .remove();

      // ENTER: Add new bars
      const barsEnter = bars.enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.label) || 0)
        .attr('width', xScale.bandwidth())
        .attr('y', height)
        .attr('height', 0)
        .attr('fill', 'url(#barGradient)')
        .attr('rx', 6)
        .style('cursor', 'pointer')
        .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');

      // UPDATE + ENTER: Merge and transition
      bars.merge(barsEnter)
        .on('mouseover', function(event, d) {
          d3.select(this)
            .transition()
            .duration(200)
            .ease(d3.easeCubicOut)
            .attr('y', yScale(d.value) - 4)
            .attr('height', height - yScale(d.value) + 4)
            .style('filter', 'drop-shadow(0 4px 8px rgba(100, 116, 139, 0.4))');
          
          const x = (xScale(d.label) || 0) + xScale.bandwidth() / 2;
          const y = yScale(d.value);
          
          crosshair
            .transition()
            .duration(200)
            .style('opacity', 0.6);
          
          verticalLine.attr('x1', x).attr('x2', x);
          horizontalLine.attr('y1', y).attr('y2', y);
          
          setTooltipPosition({ 
            x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
            y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
          });
          setHoveredData({ ...d, x, y });
        })
        .on('mousemove', function(event) {
          setTooltipPosition({ 
            x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
            y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
          });
        })
        .on('mouseout', function(_, d) {
          d3.select(this)
            .transition()
            .duration(200)
            .ease(d3.easeCubicOut)
            .attr('y', yScale(d.value))
            .attr('height', height - yScale(d.value))
            .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');
          
          crosshair
            .transition()
            .duration(200)
            .style('opacity', 0);
          
          setHoveredData(null);
        })
        .transition()
        .duration(500)
        .ease(d3.easeCubicOut)
        .attr('x', d => xScale(d.label) || 0)
        .attr('width', xScale.bandwidth())
        .attr('y', d => yScale(d.value))
        .attr('height', d => height - yScale(d.value));

    } else if (chartType === 'line' || chartType === 'area') {
      // Create line generator with smooth curves
      const line = d3.line<ChartData>()
        .x(d => (xScale(d.label) || 0) + xScale.bandwidth() / 2)
        .y(d => yScale(d.value))
        .curve(d3.curveCatmullRom.alpha(0.5));

      if (chartType === 'area') {
        // Create gradient if not exists
        if (g.select('#areaGradient').empty()) {
          const areaGradient = g.append('defs')
            .append('linearGradient')
            .attr('id', 'areaGradient')
            .attr('x1', '0%')
            .attr('y1', '0%')
            .attr('x2', '0%')
            .attr('y2', '100%');

          areaGradient.append('stop')
            .attr('offset', '0%')
            .attr('stop-color', color)
            .attr('stop-opacity', 0.7);

          areaGradient.append('stop')
            .attr('offset', '50%')
            .attr('stop-color', color)
            .attr('stop-opacity', 0.3);

          areaGradient.append('stop')
            .attr('offset', '100%')
            .attr('stop-color', color)
            .attr('stop-opacity', 0.05);
        }

        const area = d3.area<ChartData>()
          .x(d => (xScale(d.label) || 0) + xScale.bandwidth() / 2)
          .y0(height)
          .y1(d => yScale(d.value))
          .curve(d3.curveCatmullRom.alpha(0.5));

        let areaPath = g.select<SVGPathElement>('path.area-path');
        if (areaPath.empty()) {
          areaPath = g.append('path')
            .attr('class', 'area-path')
            .attr('fill', 'url(#areaGradient)');
        }

        areaPath
          .datum(data)
          .transition()
          .duration(500)
          .ease(d3.easeCubicOut)
          .attr('d', area);
      }

      // Update line path
      let linePath = g.select<SVGPathElement>('path.line-path');
      if (linePath.empty()) {
        linePath = g.append('path')
          .attr('class', 'line-path')
          .attr('fill', 'none')
          .attr('stroke', color)
          .attr('stroke-width', 3)
          .attr('stroke-linejoin', 'round')
          .attr('stroke-linecap', 'round')
          .style('filter', 'drop-shadow(0 2px 4px rgba(100, 116, 139, 0.3))');
      }

      linePath
        .datum(data)
        .transition()
        .duration(500)
        .ease(d3.easeCubicOut)
        .attr('d', line);

      // Update data points with smooth transitions
      let pointsGroup = g.select<SVGGElement>('g.points');
      if (pointsGroup.empty()) {
        pointsGroup = g.append('g').attr('class', 'points');
      }

      const points = pointsGroup.selectAll<SVGGElement, ChartData>('g.dot-group')
        .data(data, d => d.label);

      // EXIT
      points.exit()
        .transition()
        .duration(500)
        .style('opacity', 0)
        .remove();

      // ENTER
      const pointsEnter = points.enter()
        .append('g')
        .attr('class', 'dot-group');

      pointsEnter.append('circle')
        .attr('class', 'outer-ring')
        .attr('r', 8)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2)
        .attr('opacity', 0.3);

      pointsEnter.append('circle')
        .attr('class', 'inner-dot')
        .attr('r', 5)
        .attr('fill', color)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer');

      // UPDATE + ENTER
      const pointsMerged = points.merge(pointsEnter)
        .transition()
        .duration(500)
        .ease(d3.easeCubicOut)
        .attr('transform', d => {
          const x = (xScale(d.label) || 0) + xScale.bandwidth() / 2;
          const y = yScale(d.value);
          return `translate(${x}, ${y})`;
        });

      // Re-attach event handlers (they don't transition)
      pointsGroup.selectAll<SVGCircleElement, ChartData>('circle.inner-dot')
        .on('mouseover', function(event, d) {
          const parentNode = d3.select((this as SVGCircleElement).parentNode as SVGGElement);
          
          parentNode.select('circle.outer-ring')
            .transition()
            .duration(200)
            .attr('r', 12)
            .attr('opacity', 0.2);
          
          d3.select(this)
            .transition()
            .duration(200)
            .attr('r', 8)
            .style('filter', 'drop-shadow(0 2px 8px rgba(100, 116, 139, 0.6))');
          
          const x = (xScale(d.label) || 0) + xScale.bandwidth() / 2;
          const y = yScale(d.value);
          
          crosshair
            .transition()
            .duration(200)
            .style('opacity', 0.6);
          
          verticalLine.attr('x1', x).attr('x2', x);
          horizontalLine.attr('y1', y).attr('y2', y);
          
          setTooltipPosition({ 
            x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
            y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
          });
          setHoveredData({ ...d, x, y });
        })
        .on('mousemove', function(event) {
          setTooltipPosition({ 
            x: event.pageX - (containerRef.current?.getBoundingClientRect().left || 0), 
            y: event.pageY - (containerRef.current?.getBoundingClientRect().top || 0) 
          });
        })
        .on('mouseout', function() {
          const parentNode = d3.select((this as SVGCircleElement).parentNode as SVGGElement);
          
          parentNode.select('circle.outer-ring')
            .transition()
            .duration(200)
            .attr('r', 8)
            .attr('opacity', 0.3);
          
          d3.select(this)
            .transition()
            .duration(200)
            .attr('r', 5)
            .style('filter', 'none');
          
          crosshair
            .transition()
            .duration(200)
            .style('opacity', 0);
          
          setHoveredData(null);
        });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full"
      ref={containerRef}
    >
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="overflow-visible w-full" />
      
      {/* Tooltip */}
      <AnimatePresence>
        {hoveredData && (() => {
          const total = data.reduce((sum, item) => sum + item.value, 0);
          const percentage = ((hoveredData.value / total) * 100).toFixed(1);
          const dataIndex = data.findIndex(d => d.label === hoveredData.label);
          const previousValue = dataIndex > 0 ? data[dataIndex - 1].value : null;
          const change = previousValue ? hoveredData.value - previousValue : null;
          const changePercent = previousValue && previousValue !== 0 
            ? ((change! / previousValue) * 100).toFixed(1) 
            : null;
          
          return (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="absolute bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl text-sm pointer-events-none z-50 min-w-[180px]"
              style={{ 
                left: tooltipPosition.x + 10, 
                top: tooltipPosition.y - 10,
                maxWidth: '280px'
              }}
            >
              <div className="font-semibold text-white mb-2 text-base">
                {hoveredData.label}
              </div>
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-300 text-xs">Value:</span>
                  <span className="font-bold text-white">
                    {hoveredData.value.toLocaleString()}
                  </span>
                </div>
                
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-300 text-xs">Share:</span>
                  <span className="text-slate-400 font-medium">
                    {percentage}%
                  </span>
                </div>
                
                {change !== null && changePercent !== null && (
                  <>
                    <div className="border-t border-slate-700 my-1.5"></div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-300 text-xs">Change:</span>
                      <span className={`font-medium ${
                        change >= 0 ? 'text-indigo-400' : 'text-red-400'
                      }`}>
                        {change >= 0 ? '+' : ''}{change.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-300 text-xs">% Change:</span>
                      <span className={`font-medium ${
                        Number(changePercent) >= 0 ? 'text-indigo-400' : 'text-red-400'
                      }`}>
                        {Number(changePercent) >= 0 ? '+' : ''}{changePercent}%
                      </span>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </motion.div>
  );
}