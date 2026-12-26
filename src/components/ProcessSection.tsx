import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { SiteContent } from '../types.ts';

interface ProcessSectionProps {
  content: SiteContent;
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({ content }) => {
  return (
    <section
      id="process"
      className="relative z-10 scroll-mt-16 sm:scroll-mt-20 border-y border-slate-900/10 dark:border-white/10 bg-[#F7F6F2]/72 dark:bg-[#070B14]/72 backdrop-blur-[2px] py-12 sm:py-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {content.processHeading}
          </h2>
          <p className="mt-2.5 sm:mt-3 text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {content.processSubheading}
          </p>
        </div>

        {/* 4-stage workflow steps */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {content.processSteps.map((item) => (
            <div
              key={item.step}
              className="flex flex-col border-t border-slate-900/12 dark:border-white/12 pt-4 sm:pt-5"
            >
              <span className="font-mono tabular-nums text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE]">
                {item.step}
              </span>
              <h3 className="mt-1.5 sm:mt-2 font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="mt-1.5 sm:mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Collector Atelier Standards */}
        <div className="mt-10 sm:mt-16 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/75 dark:bg-slate-900/65 p-5 sm:p-8 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#2563EB] dark:text-[#22D3EE] shrink-0" />
            <h3 className="font-display text-base sm:text-xl font-bold text-slate-900 dark:text-white">
              {content.standardsHeading}
            </h3>
          </div>

          <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
            {content.standards.map((std, idx) => (
              <div key={idx} className="space-y-1.5">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {std.title}
                </h4>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {std.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
