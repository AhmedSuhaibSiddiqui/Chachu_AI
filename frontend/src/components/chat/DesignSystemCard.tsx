import { Palette, Layout, Type, Layers, CheckSquare, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export interface ColorData {
  hex: string;
  name: string;
}

export interface DesignSystemData {
  target: string;
  pattern: string;
  style: string;
  colors: ColorData[];
  typography: string;
  effects: string;
  checklist: string[];
}

interface DesignSystemCardProps {
  data: DesignSystemData;
}

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

export default function DesignSystemCard({ data }: DesignSystemCardProps) {
  // Extract vibrant colors from the palette for dynamic glowing effects
  const primaryColor = data.colors?.[0]?.hex || '#6A5ACD';
  const secondaryColor = data.colors?.[1]?.hex || '#8A2BE2';
  const accentColor = data.colors?.[2]?.hex || '#FF007F';

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full mx-auto relative group my-4 whitespace-normal"
      style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
    >
      {/* Animated Glowing Background Blob */}
      <div 
        className="absolute -inset-1 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"
        style={{ background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor}, ${accentColor})` }}
      ></div>

      <div className="relative overflow-hidden rounded-2xl bg-[#0F0F13] border border-white/10 shadow-2xl flex flex-col">
        
        {/* Animated Gradient Header */}
        <div className="relative px-8 pt-10 pb-8 flex flex-col border-b border-white/5 overflow-hidden">
          {/* Noise overlay for premium feel */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>
          
          <div 
            className="absolute top-0 left-0 right-0 h-[2px] opacity-50"
            style={{ background: `linear-gradient(90deg, transparent, ${secondaryColor}, transparent)` }}
          ></div>
          
          <motion.div variants={itemVariants} className="flex items-center gap-3 mb-4 relative z-10">
            <div 
              className="p-2.5 rounded-xl border"
              style={{ backgroundColor: `${secondaryColor}1A`, borderColor: `${secondaryColor}33`, boxShadow: `0 0 15px ${secondaryColor}4D` }}
            >
              <Sparkles size={24} color={secondaryColor} style={{ filter: 'brightness(1.2)' }} />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E4E4E7] to-[#A1A1AA] drop-shadow-sm">
              {data.target}
            </h2>
          </motion.div>
          
          <div className="flex flex-col gap-4 mt-2 relative z-10 min-w-0">
            <motion.div variants={itemVariants} className="flex items-start gap-3 bg-white/[0.02] p-4 rounded-xl border border-white/5 backdrop-blur-sm min-w-0">
              <Layout size={18} className="mt-0.5 flex-shrink-0" color={primaryColor} />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-black tracking-[0.2em] uppercase mb-1 block truncate" style={{ color: primaryColor }}>Pattern</span>
                <p className="text-[15px] font-medium text-white/90 leading-relaxed break-words">{data.pattern}</p>
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} className="flex items-start gap-3 bg-white/[0.02] p-4 rounded-xl border border-white/5 backdrop-blur-sm min-w-0">
              <Layers size={18} className="mt-0.5 flex-shrink-0" color={accentColor} />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-black tracking-[0.2em] uppercase mb-1 block truncate" style={{ color: accentColor }}>Style</span>
                <p className="text-[15px] font-medium text-white/90 leading-relaxed break-words">{data.style}</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Content Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 flex-1 bg-[#0A0A0C] min-w-0">
          
          {/* Left Column: Colors & Typography */}
          <div className="p-4 md:p-8 flex flex-col border-b md:border-b-0 md:border-r border-white/5 relative min-w-0">
            <div className="absolute top-0 right-0 w-64 h-64 opacity-[0.05] blur-[100px] rounded-full pointer-events-none" style={{ backgroundColor: secondaryColor }}></div>

            <motion.div variants={itemVariants} className="mb-10 relative z-10 min-w-0">
              <div className="flex items-center gap-2 mb-5">
                <Palette size={18} color={secondaryColor} style={{ filter: 'brightness(1.2)' }} />
                <h3 className="text-lg font-bold text-white tracking-wide truncate">Color Palette</h3>
              </div>
              
              <div className="flex flex-col gap-3 min-w-0">
                {data.colors?.map((color) => (
                  <motion.div 
                    whileHover={{ scale: 1.02, x: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    key={color.hex + color.name} 
                    className="group/color flex items-center gap-4 bg-white/[0.03] hover:bg-white/[0.06] p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all cursor-pointer relative overflow-hidden min-w-0"
                  >
                    {/* Hover Glow */}
                    <div 
                      className="absolute inset-0 opacity-0 group-hover/color:opacity-20 transition-opacity duration-300"
                      style={{ background: `linear-gradient(90deg, ${color.hex} 0%, transparent 100%)` }}
                    />

                    <div 
                      className="w-12 h-12 rounded-lg shadow-lg flex-shrink-0 relative z-10" 
                      style={{ backgroundColor: color.hex, border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <div className="flex flex-col relative z-10 min-w-0 flex-1">
                      <span className="text-[15px] font-bold text-white drop-shadow-sm tracking-wide truncate">{color.hex}</span>
                      <span className="text-[12px] text-white/50 font-medium truncate">{color.name}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} className="relative z-10 mt-auto min-w-0">
              <div className="flex items-center gap-2 mb-4">
                <Type size={18} color={secondaryColor} style={{ filter: 'brightness(1.2)' }} />
                <h3 className="text-lg font-bold text-white tracking-wide truncate">Typography</h3>
              </div>
              <div className="text-[14px] leading-relaxed bg-white/[0.03] p-4 rounded-xl border border-white/5 text-white/80 font-medium break-words whitespace-pre-wrap">
                {data.typography}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Effects & Checklist */}
          <div className="p-4 md:p-8 flex flex-col relative min-w-0">
            <div className="absolute bottom-0 left-0 w-64 h-64 opacity-[0.05] blur-[100px] rounded-full pointer-events-none" style={{ backgroundColor: accentColor }}></div>

            <motion.div variants={itemVariants} className="mb-10 relative z-10 min-w-0">
              <div className="flex items-center gap-2 mb-4">
                <Layers size={18} color={accentColor} style={{ filter: 'brightness(1.2)' }} />
                <h3 className="text-lg font-bold text-white tracking-wide truncate">Key Effects</h3>
              </div>
              <div className="text-[14px] leading-relaxed p-4 rounded-xl bg-white/[0.03] border border-white/5 text-white/80 font-medium shadow-inner break-words whitespace-pre-wrap">
                {data.effects}
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="relative z-10 min-w-0">
              <div className="flex items-center gap-2 mb-5">
                <CheckSquare size={18} color={accentColor} style={{ filter: 'brightness(1.2)' }} />
                <h3 className="text-lg font-bold text-white tracking-wide truncate">Pre-Delivery Checklist</h3>
              </div>
              
              <ul className="flex flex-col gap-3 min-w-0">
                {data.checklist?.map((item) => (
                  <motion.li 
                    whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.06)' }}
                    key={item} 
                    className="flex items-start gap-3 bg-white/[0.02] p-4 rounded-xl border border-white/5 transition-colors cursor-default min-w-0"
                  >
                    <div 
                      className="mt-0.5 w-5 h-5 rounded flex-shrink-0 flex items-center justify-center border"
                      style={{ backgroundColor: `${secondaryColor}1A`, borderColor: `${secondaryColor}80`, boxShadow: `0 0 8px ${secondaryColor}33` }}
                    >
                      <CheckSquare size={12} color={secondaryColor} style={{ filter: 'brightness(1.2)' }} />
                    </div>
                    <span className="text-[14px] leading-relaxed text-white/80 font-medium break-words flex-1">
                      {item}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
          </div>
        </div>
      </div>
    </motion.div>
  );
}
