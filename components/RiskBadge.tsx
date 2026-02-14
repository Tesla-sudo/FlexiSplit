
import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
  score: number;
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score }) => {
  const getColors = () => {
    switch (level) {
      case RiskLevel.LOW:
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case RiskLevel.MEDIUM:
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case RiskLevel.HIGH:
        return 'bg-rose-100 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${getColors()}`}>
      <span>{level} RISK</span>
      <span className="opacity-60">|</span>
      <span>Score: {score}</span>
    </div>
  );
};

export default RiskBadge;
