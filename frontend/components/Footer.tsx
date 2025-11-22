import React from 'react';
import { ShieldCheck, Github } from 'lucide-react';

interface FooterProps {
  t: any;
}

const Footer: React.FC<FooterProps> = ({ t }) => {
  return (
    <footer className="fixed bottom-0 left-0 w-full py-4 px-6 flex flex-col md:flex-row justify-between items-center z-50 bg-gradient-to-t from-black to-transparent pointer-events-none">
      <div className="flex items-center gap-2 text-[10px] md:text-xs text-amber-500/60 tracking-widest pointer-events-auto">
        <ShieldCheck className="w-3 h-3" />
        <span>{t.footerPowered}</span>
      </div>
      
      <div className="text-[10px] text-amber-100/30 uppercase tracking-widest mt-2 md:mt-0 text-center">
        {t.footerPrivacy}
      </div>

      <div className="flex items-center gap-4 mt-2 md:mt-0 pointer-events-auto">
         <a href="#" className="text-amber-500/40 hover:text-amber-500 transition-colors">
            <Github className="w-4 h-4" />
         </a>
      </div>
    </footer>
  );
};

export default Footer;
