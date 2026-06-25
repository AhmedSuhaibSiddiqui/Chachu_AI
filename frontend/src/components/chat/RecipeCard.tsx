import React, { useState } from 'react';
import { Check, Users, Clock, ChefHat, Download, Loader2 } from 'lucide-react';

export interface RecipeData {
  title: string;
  imageUrl: string;
  servings?: string;
  prepTime?: string;
  cookTime?: string;
  ingredients: string[];
  steps: { title: string; desc: string }[];
  note?: string;
}

interface RecipeCardProps {
  recipe: RecipeData;
}

const parseFraction = (str: string): number | null => {
  const fractionMap: Record<string, number> = {
    '½': 1/2, '⅓': 1/3, '⅔': 2/3, '¼': 1/4, '¾': 3/4,
    '⅕': 1/5, '⅖': 2/5, '⅗': 3/5, '⅘': 4/5, '⅙': 1/6, '⅚': 5/6,
    '⅛': 1/8, '⅜': 3/8, '⅝': 5/8, '⅞': 7/8,
  };
  if (fractionMap[str]) return fractionMap[str];
  if (str.includes('/')) {
    const [num, den] = str.split('/');
    if (num && den) return parseFloat(num) / parseFloat(den);
  }
  const num = parseFloat(str);
  if (!isNaN(num)) return num;
  return null;
};

const scaleQuantityStr = (qtyStr: string, multiplier: number): string => {
  if (multiplier === 1 || !qtyStr) return qtyStr;
  const regex = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+\s+[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]|\d*\.?\d+)\s*(.*)$/;
  const match = qtyStr.match(regex);
  if (!match) return qtyStr;

  const numPart = match[1].trim();
  const rest = match[2];

  let num = 0;
  const parts = numPart.split(' ');
  for (const part of parts) {
    const val = parseFraction(part);
    if (val !== null) num += val;
  }

  if (num === 0) return qtyStr;
  const scaled = num * multiplier;
  
  let formattedNum = Number.isInteger(scaled) ? scaled.toString() : parseFloat(scaled.toFixed(2)).toString();
  return `${formattedNum} ${rest}`.trim();
};

const parseIngredient = (str: string) => {
  const match = str.match(/^([\d\.\/½¼¾\s]+(?:cup|tbsp|tsp|oz|g|ml|l|lb|kg|pinch|dash|drop|handful|slice|clove|can|package|bunch|head|stalk|sprig)s?\b)?\s*(.*)$/i);
  
  if (match) {
    let qty = (match[1] || '').trim();
    let item = (match[2] || '').trim();
    
    if (!qty) {
      const numMatch = str.match(/^([\d\.\/½¼¾]+)\s+(.*)$/);
      if (numMatch) {
        qty = numMatch[1].trim();
        item = numMatch[2].trim();
      } else {
         item = str;
         qty = '';
      }
    }
    
    // Capitalize first letter of item
    if (item.length > 0) {
      item = item.charAt(0).toUpperCase() + item.slice(1);
    }
    
    return { item, qty };
  }
  return { item: str, qty: '' };
};

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const initialServingsMatch = recipe.servings ? String(recipe.servings).match(/(\d+)/) : null;
  const initialServings = initialServingsMatch ? parseInt(initialServingsMatch[1], 10) : 1;
  
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [currentServings, setCurrentServings] = useState<number>(initialServings || 1);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const multiplier = currentServings / (initialServings || 1);

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleDownloadPDF = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      // @ts-ignore - html2pdf is attached to window
      if (!window.html2pdf) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load html2pdf"));
          document.body.appendChild(script);
        });
      }

      // Get exact dimensions in px to create a perfectly fitting single-page PDF
      const element = cardRef.current;
      const width = element.offsetWidth;
      const height = element.offsetHeight;

      const opt = {
        margin: 0,
        filename: `${recipe.title.replace(/\s+/g, '_').toLowerCase()}_recipe.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#1A1A1C' },
        jsPDF: { unit: 'px', format: [width, height], orientation: width > height ? 'l' : 'p' }
      };

      // @ts-ignore
      await window.html2pdf().set(opt).from(cardRef.current).save();
    } catch (err) {
      console.error("Error generating PDF", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative group/card">
      {/* Download PDF Button (floating outside or top right) */}
      <button type="button" 
        onClick={handleDownloadPDF}
        disabled={isDownloading}
        className="absolute z-20 top-4 right-4 bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white p-2.5 rounded-full shadow-xl transition-all duration-300 opacity-0 group-hover/card:opacity-100 hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
        title="Download Recipe as PDF"
      >
        {isDownloading ? <Loader2 size={18} className="animate-spin" style={{ color: 'var(--accent)' }} /> : <Download size={18} style={{ color: 'var(--accent)' }} />}
      </button>

      <div 
        ref={cardRef}
        className="w-full mx-auto overflow-hidden rounded-xl shadow-2xl flex flex-col transition-all duration-500" 
      style={{ 
        background: '#1A1A1C', 
        border: '1px solid #3F3F46',
        fontFamily: "'Poppins', sans-serif",
        whiteSpace: 'normal',
        textAlign: 'left'
      }}
    >
      
      {/* Top Banner Image with Glassmorphism Overlay */}
      <div className="w-full bg-[#27272A] relative overflow-hidden group" style={{ paddingTop: '42.85%' }}>
        <div 
          className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-105 bg-cover bg-center"
          style={{
            backgroundImage: `url("${recipe.imageUrl || `https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.title + " delicious food photography")}`}")`
          }}
        />
        
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1C] via-transparent to-transparent opacity-90 pointer-events-none" />

        {/* Floating Stat Pills (Glassmorphism) */}
        <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-3 px-4 z-10">
          {recipe.servings && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-lg z-20" style={{ color: 'var(--accent)' }}>
              <Users size={14} className="opacity-80" />
              <div className="flex flex-col">
                <span className="text-[9px] font-bold tracking-widest text-[#A1A1AA]">SERVINGS</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <button type="button" 
                    onClick={(e) => { e.stopPropagation(); setCurrentServings(prev => Math.max(1, prev - 1)); }}
                    className="w-4 h-4 flex items-center justify-center rounded-full transition-colors leading-none"
                    style={{ backgroundColor: 'var(--border-accent)', color: 'var(--accent)' }}
                  >
                    -
                  </button>
                  <span className="text-[12px] font-semibold leading-none w-4 text-center">{currentServings}</span>
                  <button type="button" 
                    onClick={(e) => { e.stopPropagation(); setCurrentServings(prev => prev + 1); }}
                    className="w-4 h-4 flex items-center justify-center rounded-full transition-colors leading-none"
                    style={{ backgroundColor: 'var(--border-accent)', color: 'var(--accent)' }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}
          {[
            { icon: Clock, label: 'PREP', val: recipe.prepTime },
            { icon: ChefHat, label: 'COOK', val: recipe.cookTime }
          ].map((stat, i) => stat.val && (
            <div 
              key={i}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-lg transition-transform hover:scale-105 cursor-default z-10"
              style={{ color: 'var(--accent)' }}
            >
              <stat.icon size={14} className="opacity-80" />
              <div className="flex flex-col">
                <span className="text-[9px] font-bold tracking-widest text-[#A1A1AA]">{stat.label}</span>
                <span className="text-[12px] font-semibold leading-none">{stat.val}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Header Section */}
      <div className="px-8 pt-8 pb-4 flex flex-col items-center">
        <h2 className="text-3xl md:text-4xl font-light text-center tracking-wide" style={{ color: '#E4E4E7', fontFamily: "'Poppins', sans-serif" }}>
          {recipe.title}
        </h2>
      </div>

      {/* Content Columns */}
      <div className="flex flex-col md:flex-row flex-1">
        
        {/* Ingredients Column */}
        <div className="w-full md:w-1/3 p-8 flex flex-col border-t md:border-t-0 md:border-r" style={{ borderColor: '#3F3F46', background: 'var(--accent-glow)' }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-light" style={{ color: 'var(--accent)' }}>Ingredients</h3>
            <span className="text-xs font-medium px-2 py-1 rounded-md" style={{ backgroundColor: 'var(--border-accent)', color: 'var(--accent)' }}>
              {checkedIngredients.length}/{recipe.ingredients.length}
            </span>
          </div>
          
          <ul className="flex flex-col gap-3">
            {recipe.ingredients.map((ingredient, idx) => {
              const isChecked = checkedIngredients.includes(idx);
              const { item, qty } = parseIngredient(ingredient);
              const scaledQty = scaleQuantityStr(qty, multiplier);
              return (
                <li 
                  key={idx} 
                  onClick={() => toggleIngredient(idx)}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-300 select-none group
                    ${isChecked 
                      ? 'bg-[#1A1A1C]/50 border-[#3F3F46]/50 opacity-60' 
                      : 'bg-[#1A1A1C] border-[#3F3F46] hover:-translate-y-0.5 hover:shadow-lg hover:border-[#10B981]/40'
                    }
                  `}
                >
                  <div className={`mt-0.5 shrink-0 rounded-full p-1 transition-colors duration-300 ${isChecked ? 'bg-[#10B981] text-white' : 'bg-[#10B981]/10 text-[#10B981] group-hover:bg-[#10B981]/20'}`}>
                    <Check size={14} strokeWidth={isChecked ? 4 : 3} />
                  </div>
                  
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-[14px] leading-relaxed font-medium transition-all duration-300 ${isChecked ? 'text-[#71717A] line-through' : 'text-[#E4E4E7]'}`}>
                      {item}
                    </span>
                    {scaledQty && (
                      <span className={`text-[12px] font-bold px-2.5 py-1 rounded-md shrink-0 text-right transition-colors duration-300 ${isChecked ? 'bg-[#27272A]/50 text-[#71717A]' : 'bg-[#27272A] text-[#10B981]'}`}>
                        {scaledQty}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Instructions Column */}
        <div className="w-full md:w-2/3 p-8 flex flex-col border-t md:border-t-0" style={{ borderColor: '#3F3F46' }}>
          <h3 className="text-xl font-light mb-5" style={{ color: '#E4E4E7' }}>
            Instructions
          </h3>
          <div className="flex flex-col gap-4 relative">
            {/* Connecting line behind steps */}
            <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-[#3F3F46]/50 rounded-full" />
            
            {recipe.steps.map((step, idx) => {
              const isActive = activeStep === idx;
              const isDimmed = activeStep !== null && !isActive;
              
              return (
                <div 
                  key={idx} 
                  onClick={() => setActiveStep(isActive ? null : idx)}
                  className={`relative flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all duration-300
                    ${isActive ? 'bg-[#10B981]/10 border border-[#10B981]/30 shadow-lg scale-[1.02] z-10' : 'border border-transparent hover:bg-white/[0.02]'}
                    ${isDimmed ? 'opacity-40 grayscale' : 'opacity-100'}
                  `}
                >
                  {/* Step Number Badge */}
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm z-10 transition-colors duration-300
                    ${isActive ? 'bg-[#10B981] text-white shadow-md shadow-[#10B981]/40' : 'bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46]'}
                  `}>
                    {idx + 1}
                  </div>
                  
                  <div className="flex flex-col pt-1">
                    <strong className={`font-semibold mb-1 transition-colors duration-300 ${isActive ? 'text-[#10B981]' : 'text-[#E4E4E7]'}`}>
                      {step.title}
                    </strong>
                    <span className="text-[14.5px] leading-relaxed text-[#A1A1AA]">
                      {step.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {recipe.note && (
            <div className="mt-8 p-5 rounded-xl border border-[#3F3F46] bg-[#27272A]/50 relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#10B981]" />
              <h4 className="text-[12px] font-bold uppercase tracking-wider mb-2 text-[#10B981] flex items-center gap-2">
                <ChefHat size={14} /> Chef's Note
              </h4>
              <p className="text-[13.5px] italic leading-relaxed text-[#A1A1AA]">
                {recipe.note}
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
    </div>
  );
}
