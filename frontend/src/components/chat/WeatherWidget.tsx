import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, CloudRain, Sun, Moon, Wind, Droplets, MapPin } from 'lucide-react';

export interface WeatherData {
  location: string;
  temperature: string;
  condition: string;
  is_night: boolean;
  humidity: string;
  wind: string;
}

export function WeatherWidget({ data }: { data: WeatherData }) {
  const { location, temperature, condition, is_night, humidity, wind } = data;

  const isRainy = condition.toLowerCase().includes('rain') || condition.toLowerCase().includes('drizzle') || condition.toLowerCase().includes('shower');
  const isCloudy = condition.toLowerCase().includes('cloud') || condition.toLowerCase().includes('overcast');
  
  const MainIcon = isRainy ? CloudRain : (isCloudy ? Cloud : (is_night ? Moon : Sun));

  // Fetch cached image from backend (fetches from pollinations AI once, then serves instantly from local cache)
  const bgImageUrl = `http://localhost:8000/api/v1/weather-image?location=${encodeURIComponent(location)}`;

  const shadowColor = is_night ? 'rgba(30, 27, 75, 0.5)' : 'rgba(56, 189, 248, 0.4)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative w-full max-w-[340px] rounded-3xl overflow-hidden p-6 text-white my-4 shadow-2xl isolate mx-auto sm:mx-0 font-sans"
      style={{
        boxShadow: `0 20px 40px -10px ${shadowColor}`,
        fontFamily: "'Inter', 'Roboto', sans-serif" // ensuring no monospace
      }}
    >
      {/* Dynamic Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-1000"
        style={{ backgroundImage: `url("${bgImageUrl}")` }}
      />
      
      {/* Gradient Overlays for Readability */}
      <div className={`absolute inset-0 z-0 ${is_night ? 'bg-gradient-to-b from-indigo-900/80 to-slate-900/95' : 'bg-gradient-to-b from-sky-500/60 to-blue-900/90'}`} />
      <div className="absolute inset-0 z-0 bg-black/20" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-1.5 text-white/95">
          <MapPin size={16} className="shrink-0 drop-shadow-md" />
          <span className="font-semibold tracking-wide text-sm truncate max-w-[200px] drop-shadow-md">{location}</span>
        </div>
        <div className="text-white/90 drop-shadow-lg">
          <MainIcon size={26} strokeWidth={2.5} className={is_night ? 'text-indigo-100' : 'text-yellow-300'} />
        </div>
      </div>

      {/* Main Temp & Condition */}
      <div className="mb-8 relative z-10">
        <div className="text-6xl font-extrabold tracking-tighter mb-1 drop-shadow-xl text-white">
          {temperature}
        </div>
        <div className="text-lg font-medium text-white/95 capitalize tracking-wide drop-shadow-md">
          {condition}
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="flex items-center gap-6 pt-4 border-t border-white/30 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20">
            <Wind size={15} className="text-white drop-shadow-sm" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-white/80 font-bold drop-shadow-sm">Wind</span>
            <span className="text-xs font-bold drop-shadow-sm">{wind}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center backdrop-blur-md shadow-inner border border-white/20">
            <Droplets size={15} className="text-white drop-shadow-sm" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-white/80 font-bold drop-shadow-sm">Humidity</span>
            <span className="text-xs font-bold drop-shadow-sm">{humidity}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
