import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, CheckCircle } from 'lucide-react';

export default function LiveUpdateIndicator() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    // Simulate periodic data refresh
    const interval = setInterval(() => {
      setIsUpdating(true);
      
      setTimeout(() => {
        setIsUpdating(false);
        setShowSuccess(true);
        
        setTimeout(() => {
          setShowSuccess(false);
        }, 2000);
      }, 1500);
    }, 15000); // Every 15 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {(isUpdating || showSuccess) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-5 py-3 flex items-center gap-3 backdrop-blur-md">
            {isUpdating ? (
              <>
                <div className="w-8 h-8 rounded-full bg-slate-500 flex items-center justify-center shadow-sm">
                  <RefreshCw className="w-4 h-4 text-white animate-spin" />
                </div>
                <span className="text-sm font-medium text-slate-700">Syncing live data...</span>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-full bg-slate-500 flex items-center justify-center shadow-sm">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-medium text-slate-700">Content updated</span>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}