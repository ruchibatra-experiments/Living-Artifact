import { useDocument } from '../../contexts/DocumentContext';
import { TrendingUp, Users, Eye, Clock, BarChart3, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from '../ui/badge';
import InteractiveChart from '../charts/InteractiveChart';
import CircularProgress from '../charts/CircularProgress';
import { useRef, useEffect, useState } from 'react';

export default function AnalyticsView() {
  const { document } = useDocument();
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(500);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth - 48; // subtract padding
        setChartWidth(width);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Sample analytics data
  const engagementData = [
    { label: 'Mon', value: 34 },
    { label: 'Tue', value: 45 },
    { label: 'Wed', value: 38 },
    { label: 'Thu', value: 52 },
    { label: 'Fri', value: 48 },
    { label: 'Sat', value: 25 },
    { label: 'Sun', value: 18 },
  ];

  const editDistribution = [
    { label: 'Collaborator A', value: 42 },
    { label: 'Collaborator B', value: 28 },
    { label: 'Collaborator C', value: 18 },
    { label: 'AI Assistant', value: 12 },
  ];

  const qualityTrend = [
    { label: 'Week 1', value: 65 },
    { label: 'Week 2', value: 72 },
    { label: 'Week 3', value: 78 },
    { label: 'Week 4', value: 85 },
    { label: 'Week 5', value: 88 },
  ];

  const sectionPerformance = [
    { label: 'Introduction', value: 92 },
    { label: 'Methodology', value: 78 },
    { label: 'Results', value: 85 },
    { label: 'Discussion', value: 88 },
    { label: 'Conclusion', value: 81 },
  ];

  return (
    <div className="p-6 space-y-6" ref={containerRef}>
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-slate-500 to-slate-600 rounded-xl p-4 text-white shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <Eye className="w-5 h-5 opacity-80" />
            <Badge className="bg-white/20 text-white text-xs">+12%</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">1,247</div>
          <div className="text-sm opacity-90">Total Views</div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-slate-600 to-slate-700 rounded-xl p-4 text-white shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <Users className="w-5 h-5 opacity-80" />
            <Badge className="bg-white/20 text-white text-xs">+5</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{document.collaborators.length}</div>
          <div className="text-sm opacity-90">Contributors</div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-4 text-white shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-5 h-5 opacity-80" />
            <Badge className="bg-white/20 text-white text-xs">Live</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{document.versions.length}</div>
          <div className="text-sm opacity-90">Revisions</div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-slate-400 to-slate-500 rounded-xl p-4 text-white shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5 opacity-80" />
            <Badge className="bg-white/20 text-white text-xs">-8m</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">2.4h</div>
          <div className="text-sm opacity-90">Avg. Read Time</div>
        </motion.div>
      </div>

      {/* Engagement Trends */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-slate-600" />
              Weekly Engagement
            </h3>
            <p className="text-sm text-slate-600 mt-1">Number of views per day</p>
          </div>
          <Badge variant="outline">Last 7 days</Badge>
        </div>
        <InteractiveChart 
          type="area"
          data={engagementData}
          width={chartWidth}
          height={250}
          color="#64748b"
        />
      </div>

      {/* Edit Distribution & Quality Trend */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-slate-600" />
              Edit Distribution
            </h3>
            <p className="text-sm text-slate-600 mt-1">Contribution by collaborator</p>
          </div>
          <div className="flex justify-center">
            <InteractiveChart 
              type="pie"
              data={editDistribution}
              width={Math.min(chartWidth, 400)}
              height={350}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-slate-600" />
              Quality Evolution
            </h3>
            <p className="text-sm text-slate-600 mt-1">Overall quality score over time</p>
          </div>
          <InteractiveChart 
            type="line"
            data={qualityTrend}
            width={chartWidth}
            height={250}
            color="#475569"
          />
        </div>
      </div>

      {/* Section Performance */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Activity className="w-5 h-5 text-slate-600" />
            Section Performance
          </h3>
          <p className="text-sm text-slate-600 mt-1">Quality scores by document section</p>
        </div>
        <InteractiveChart 
          type="bar"
          data={sectionPerformance}
          width={chartWidth}
          height={250}
          color="#64748b"
        />
      </div>

      {/* Real-time Activity */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-slate-600" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {[
            { user: 'Sarah Chen', action: 'edited Quality Metrics section', time: '2 minutes ago', color: 'bg-slate-500' },
            { user: 'AI Assistant', action: 'suggested improvements to Introduction', time: '15 minutes ago', color: 'bg-slate-600' },
            { user: 'Michael Roberts', action: 'added new chart visualization', time: '1 hour ago', color: 'bg-slate-700' },
            { user: 'Emily Davis', action: 'reviewed and approved changes', time: '3 hours ago', color: 'bg-slate-400' },
          ].map((activity, idx) => (
            <motion.div
              key={idx}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200"
            >
              <div className={`w-2 h-2 ${activity.color} rounded-full`} />
              <div className="flex-1">
                <p className="text-sm text-slate-800">
                  <span className="font-semibold">{activity.user}</span> {activity.action}
                </p>
                <p className="text-xs text-slate-500">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Engagement Score */}
      <div className="bg-gradient-to-br from-slate-600 to-slate-800 rounded-xl p-6 text-white shadow-lg">
        <h3 className="text-lg font-semibold mb-4">Overall Engagement Score</h3>
        <div className="flex items-center justify-center">
          <CircularProgress 
            value={0.86}
            size={160}
            strokeWidth={16}
            color="#ffffff"
          />
        </div>
        <p className="text-sm text-white/80 mt-4 text-center">
          Your document is performing excellently with high engagement and quality scores!
        </p>
      </div>
    </div>
  );
}