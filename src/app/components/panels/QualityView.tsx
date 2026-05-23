import { useDocument } from '../../contexts/DocumentContext';
import { CheckCircle2, AlertTriangle, TrendingUp, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import RadialQualityChart from '../charts/RadialQualityChart';
import CircularProgress from '../charts/CircularProgress';

export default function QualityView() {
  const { document } = useDocument();

  const qualityMetrics = [
    {
      name: 'Completeness',
      score: document.qualityScore.completeness,
      color: 'from-slate-500 to-slate-600',
      icon: CheckCircle2,
      suggestions: [
        'Add supporting data for key claims',
        'Include more specific examples',
        'Add a conclusion section',
      ]
    },
    {
      name: 'Clarity',
      score: document.qualityScore.clarity,
      color: 'from-slate-600 to-slate-700',
      icon: TrendingUp,
      suggestions: [
        'Simplify technical jargon in paragraph 2',
        'Break down complex sentences',
        'Add visual aids for complex concepts',
      ]
    },
    {
      name: 'Accuracy',
      score: document.qualityScore.accuracy,
      color: 'from-slate-700 to-slate-800',
      icon: AlertTriangle,
      suggestions: [
        'Verify metric sources',
        'Update Q3 statistics',
        'Cross-reference with latest data',
      ]
    },
  ];

  const overallScore = (
    (document.qualityScore.completeness + 
     document.qualityScore.clarity + 
     document.qualityScore.accuracy) / 3
  );

  // Data for radial chart
  const radialMetrics = [
    { name: 'Completeness', score: document.qualityScore.completeness, color: '#64748b' },
    { name: 'Clarity', score: document.qualityScore.clarity, color: '#475569' },
    { name: 'Accuracy', score: document.qualityScore.accuracy, color: '#334155' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Overall quality score with radial chart */}
      <div className="bg-gradient-to-br from-slate-500 to-slate-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Overall Quality</h3>
          <Badge className="bg-white/20 text-white border-white/30">
            Real-time
          </Badge>
        </div>
        <div className="flex items-center justify-center">
          <CircularProgress 
            value={overallScore} 
            size={140} 
            strokeWidth={14}
            color="#ffffff"
          />
        </div>
        <p className="text-sm text-white/80 mt-4 text-center">
          {overallScore >= 0.9 ? 'Excellent' : overallScore >= 0.8 ? 'Good' : overallScore >= 0.7 ? 'Fair' : 'Needs improvement'}
        </p>
      </div>

      {/* Radial quality visualization */}
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-sm font-semibold text-slate-700 mb-4 text-center">Quality Metrics Overview</h3>
        <RadialQualityChart metrics={radialMetrics} size={300} />
      </div>

      {/* Individual metrics with circular progress */}
      <div className="grid grid-cols-3 gap-4">
        {qualityMetrics.map((metric, idx) => (
          <motion.div
            key={metric.name}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col items-center">
              <CircularProgress 
                value={metric.score} 
                size={100} 
                strokeWidth={10}
                color={metric.color.split(' ')[0].replace('from-', '#').replace('blue-500', '3b82f6').replace('purple-500', '8b5cf6').replace('green-500', '10b981')}
              />
              <h4 className="font-semibold text-slate-800 mt-3 text-sm">{metric.name}</h4>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Individual metrics details */}
      <div className="space-y-4">
        {qualityMetrics.map((metric, idx) => (
          <motion.div
            key={metric.name}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${metric.color} flex items-center justify-center`}>
                  <metric.icon className="w-5 h-5 text-white" />
                </div>
                <h4 className="font-semibold text-slate-800">{metric.name}</h4>
              </div>
              <span className="text-2xl font-bold text-slate-700">
                {Math.round(metric.score * 100)}%
              </span>
            </div>
            
            <Progress value={metric.score * 100} className="mb-3" />
            
            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Lightbulb className="w-3 h-3" />
                <span>Suggestions</span>
              </div>
              {metric.suggestions.map((suggestion, sidx) => (
                <div
                  key={sidx}
                  className="text-xs text-slate-600 pl-5 py-1 hover:text-slate-700 cursor-pointer transition-colors"
                >
                  • {suggestion}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Real-time improvements */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200">
        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-slate-600" />
          Recent Improvements
        </h3>
        <div className="space-y-2">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-sm"
          >
            <div className="w-2 h-2 bg-indigo-500 rounded-full" />
            <span className="text-slate-700">Clarity improved by 8% after AI edit</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-2 text-sm"
          >
            <div className="w-2 h-2 bg-indigo-500 rounded-full" />
            <span className="text-slate-700">Added 3 new source citations</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 text-sm"
          >
            <div className="w-2 h-2 bg-indigo-500 rounded-full" />
            <span className="text-slate-700">Completeness score increased</span>
          </motion.div>
        </div>
      </div>

      {/* Calibration metrics */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Calibration Metrics</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-600 mb-1">Reading Level</p>
            <p className="text-lg font-semibold text-slate-800">Grade 12</p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-600 mb-1">Word Count</p>
            <p className="text-lg font-semibold text-slate-800">1,247</p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-600 mb-1">Avg. Sentence</p>
            <p className="text-lg font-semibold text-slate-800">18 words</p>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-600 mb-1">Sources</p>
            <p className="text-lg font-semibold text-slate-800">12 cited</p>
          </div>
        </div>
      </div>
    </div>
  );
}