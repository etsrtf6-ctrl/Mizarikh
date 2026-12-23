import { useState } from 'react';
import { motion } from 'motion/react';
import { ERAS } from '../data';
import { Case } from '../types';

interface CaseCardProps {
  item: Case;
  onClick: () => void;
}

export function CaseCard({ item, onClick }: CaseCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      className="text-right bg-bg-panel hover:bg-bg-panel2 border border-border-panel hover:border-gold rounded-xl p-5 cursor-pointer transition-colors w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright"
    >
      <div className="font-ui text-gold text-[11px] font-semibold mb-2">
        {ERAS.find((e) => e.id === item.era)?.label}
      </div>
      <h4 className="font-display text-parchment text-xl font-bold mb-2.5 leading-snug">
        {item.title}
      </h4>
      <p className="text-muted-blue text-sm leading-[1.8]">
        {item.claim.slice(0, 90)}…
      </p>
      <div className="font-ui text-gold-bright text-[12.5px] mt-3 font-semibold">
        اقرأ الموازنة ↞
      </div>
    </motion.button>
  );
}
