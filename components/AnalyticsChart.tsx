
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  ReferenceLine, LineChart, Line, CartesianGrid 
} from 'recharts';

interface AnalyticsChartProps {
  range: string;
  metric?: 'XP' | 'ScreenTime' | 'Workout' | 'Sleep' | 'Mood' | 'Activities';
  onDataClick?: (data: any) => void;
  categoryMultipliers?: Record<string, number>;
  dateSeed?: string; // New prop for deterministic data generation
}

// --- THEME CONFIGURATION (NEON DATA PALETTE) ---
const THEME = {
  // XP (Tech/Magic) - Cyan Blue
  work: '#339AF0',    // Main
  workout: '#228BE6', // Darker
  focus: '#74C0FC',   // Lighter

  // Screen Time (Digital) - Matrix Teal
  social: '#20C997',       // Main
  entertainment: '#12B886',// Darker
  browsing: '#63E6BE',     // Lighter
  
  // Workout (Heat/Physical) - Plasma Red
  strength: '#FF3B30',    // Main
  cardio: '#E03131',      // Darker
  flexibility: '#FF8787', // Lighter

  // Sleep (Rest/Night) - Dream Violet
  deep: '#7950F2',    // Main
  rem: '#5F3DC4',     // Darker
  light: '#B197FC',   // Lighter
  
  // Activities/Productivity (Focus/Grind) - Rose Pink
  deepWork: '#ec4899', // Pink 500
  meetings: '#be185d', // Pink 700
  admin: '#fbcfe8',    // Pink 200

  // Mood (Spirit) - Sunshine Yellow
  mood: '#FCC419',    

  empty: '#1F1F1F',   // Base
  grid: '#333333',
  text: '#666666',
  average: '#FFD700', // Yellow
  axis: '#525252'     // Darker Gray for lines
};

// --- DATA GENERATION HELPERS ---

// Simple pseudo-random function based on a seed string
const seededRandom = (seed: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const val = (h >>> 0) / 4294967296;
  return val;
};

const getWeekData = (
    metric: 'XP' | 'ScreenTime' | 'Workout' | 'Sleep' | 'Mood' | 'Activities',
    multipliers: Record<string, number> = {},
    seedKey: string
) => {
  const applyMult = (val: number, cat: string) => Math.round(val * (multipliers[cat] !== undefined ? multipliers[cat] : 1));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return days.map((day, index) => {
    // Generate deterministic values based on seed + day index
    const r1 = seededRandom(`${seedKey}-${index}-1`);
    const r2 = seededRandom(`${seedKey}-${index}-2`);
    const r3 = seededRandom(`${seedKey}-${index}-3`);

    if (metric === 'XP') {
        // XP Base roughly 150-300 total
        const work = Math.floor(r1 * 150) + 50;
        const workout = Math.floor(r2 * 100) + 20;
        const focus = Math.floor(r3 * 80) + 10;
        return { name: day, work, workout, focus, total: work + workout + focus };
    } else if (metric === 'ScreenTime') {
        const social = Math.floor(r1 * 120) + 30;
        const entertainment = Math.floor(r2 * 90) + 10;
        const browsing = Math.floor(r3 * 60) + 10;
        return {
            name: day,
            social: applyMult(social, 'social'),
            entertainment: applyMult(entertainment, 'entertainment'),
            browsing: applyMult(browsing, 'browsing'),
            total: applyMult(social, 'social') + applyMult(entertainment, 'entertainment') + applyMult(browsing, 'browsing')
        };
    } else if (metric === 'Workout') {
        const strength = index % 2 === 0 ? Math.floor(r1 * 60) + 30 : 0;
        const cardio = index % 2 !== 0 ? Math.floor(r2 * 45) + 15 : Math.floor(r2 * 20);
        const flexibility = Math.floor(r3 * 30);
        return {
            name: day,
            strength: applyMult(strength, 'strength'),
            cardio: applyMult(cardio, 'cardio'),
            flexibility: applyMult(flexibility, 'flexibility'),
            total: applyMult(strength, 'strength') + applyMult(cardio, 'cardio') + applyMult(flexibility, 'flexibility')
        };
    } else if (metric === 'Sleep') {
        const deep = Math.floor(r1 * 60) + 60; // 1-2h
        const light = Math.floor(r2 * 120) + 180; // 3-5h
        const rem = Math.floor(r3 * 60) + 45; // ~1h
        return {
            name: day,
            deep: applyMult(deep, 'deep'),
            light: applyMult(light, 'light'),
            rem: applyMult(rem, 'rem'),
            total: applyMult(deep, 'deep') + applyMult(light, 'light') + applyMult(rem, 'rem')
        };
    } else if (metric === 'Activities') {
        const deepWork = Math.floor(r1 * 180) + 60; // 1-4h
        const meetings = Math.floor(r2 * 120);      // 0-2h
        const admin = Math.floor(r3 * 60) + 15;     // 15m-1h
        return {
            name: day,
            deepWork: applyMult(deepWork, 'deepWork'),
            meetings: applyMult(meetings, 'meetings'),
            admin: applyMult(admin, 'admin'),
            total: applyMult(deepWork, 'deepWork') + applyMult(meetings, 'meetings') + applyMult(admin, 'admin')
        };
    } else {
        // Mood
        const total = Math.floor(r1 * 5) + 4; // 4-9
        return { name: day, total };
    }
  });
};

const getTrendData = (range: string, seedKey: string) => {
  const points = range === '1M' ? 30 : range === '6M' ? 26 : 12;
  return Array.from({ length: points }, (_, i) => {
    const r = seededRandom(`${seedKey}-trend-${i}`);
    return {
        name: (i + 1).toString(),
        total: Math.floor(r * 400) + 100 + (i * 10),
    };
  });
};

const CustomTooltip = ({ active, payload, label, metric }: any) => {
  if (active && payload && payload.length) {
    if (metric === 'Mood') {
        return (
            <div className="bg-[#1a1a1a] border border-yellow-500/30 px-3 py-2 rounded-lg shadow-xl backdrop-blur-md">
                <span className="text-yellow-400 text-xs mr-2 font-bold uppercase tracking-wider">Mood</span>
                <span className="text-white font-mono font-bold text-lg">{payload[0].value}</span>
            </div>
        );
    }
    if (payload.length > 1) {
       const total = payload.reduce((acc: number, p: any) => acc + (p.value || 0), 0);
       const unit = metric === 'XP' ? 'XP' : 'min';
       
       return (
        <div className="bg-[#1a1a1a] border border-white/10 p-3 rounded-lg shadow-xl backdrop-blur-md z-50">
          <p className="font-bold text-white mb-2 font-display tracking-wide">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 mb-1">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-neutral-400 text-xs capitalize w-20 truncate">
                {entry.name}
              </span>
              <span className="text-white font-mono text-xs font-bold">
                {entry.value} {metric !== 'XP' && 'm'}
              </span>
            </div>
          ))}
          <div className="mt-2 pt-2 border-t border-white/10 flex justify-between items-center gap-4">
            <span className="text-neutral-500 text-xs">Total</span>
            <span className={`text-white font-bold font-mono text-sm`}>
              {metric === 'XP' ? '+' : ''}{total} {unit}
            </span>
          </div>
        </div>
      );
    } 
    return (
        <div className="bg-[#1a1a1a] border border-white/10 px-3 py-2 rounded-lg shadow-xl backdrop-blur-md">
            <span className="text-neutral-400 text-xs mr-2">Val.</span>
            <span className="text-white font-mono font-bold">{payload[0].value}</span>
        </div>
    );
  }
  return null;
};

// Custom Label for Average Line
const AverageLabel = (props: any) => {
  const { viewBox, value } = props;
  const x = viewBox.x + viewBox.width + 5; 
  const y = viewBox.y + 4; 
  
  return (
    <text 
      x={x} 
      y={y} 
      fill={THEME.average} 
      textAnchor="start" 
      fontSize={10} 
      fontWeight="700" 
      fontFamily="monospace"
      style={{ filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.8))' }}
    >
      {value}
    </text>
  );
};

// Custom Axis Lines with Explicit Arrows
const AxisArrowLine = ({ orientation, stroke, ...props }: any) => {
    const { x1, y1, x2, y2 } = props;
    const arrowSize = 6;
    const extension = 10; 

    if (orientation === 'horizontal') {
        const endX = x2 + extension;
        return (
            <g>
                <line x1={x1} y1={y1} x2={endX} y2={y2} stroke={stroke} strokeWidth={1.5} />
                <path d={`M${endX} ${y2} L${endX - arrowSize} ${y2 - arrowSize} L${endX - arrowSize} ${y2 + arrowSize} Z`} fill={stroke} />
            </g>
        );
    } else {
        const endY = y2 - extension;
        return (
            <g>
                <line x1={x2} y1={y1} x2={x2} y2={endY} stroke={stroke} strokeWidth={1.5} />
                <path d={`M${x2} ${endY} L${x2 - arrowSize} ${endY + arrowSize} L${x2 + arrowSize} ${endY + arrowSize} Z`} fill={stroke} />
            </g>
        );
    }
};

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ 
    range, 
    metric = 'XP', 
    onDataClick, 
    categoryMultipliers = {},
    dateSeed = 'default' 
}) => {
  const isWeekView = range === '1W';
  
  // Memoize data generation to prevent flickering on unrelated re-renders
  const data = useMemo(() => {
    return isWeekView 
        ? getWeekData(metric as any, categoryMultipliers, dateSeed) 
        : getTrendData(range, dateSeed);
  }, [range, metric, categoryMultipliers, dateSeed, isWeekView]);
  
  const averageValue = useMemo(() => {
    return isWeekView 
        ? Math.round(data.reduce((acc: number, curr: any) => acc + (curr.total || 0), 0) / data.length)
        : 0;
  }, [data, isWeekView]);

  // Format Y Axis Ticks
  const yAxisFormatter = (value: number) => {
      if (value === 0) return '';
      if (metric === 'XP') return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : `${value}`;
      if (metric === 'Mood') return `${value}`; // Mood is 0-10
      // For Time (ScreenTime/Workout/Sleep/Activities)
      if (value >= 60) {
          const hours = (value / 60).toFixed(1);
          return `${hours.replace('.0', '')}h`;
      }
      return `${value}m`;
  };

  // Helper to determine single line stroke color for trend view
  const getStrokeColor = () => {
    switch(metric) {
        case 'XP': return THEME.work;
        case 'ScreenTime': return THEME.social;
        case 'Workout': return THEME.strength;
        case 'Sleep': return THEME.deep;
        case 'Mood': return THEME.mood;
        case 'Activities': return THEME.deepWork;
        default: return THEME.work;
    }
  };

  // RENDER: MOOD (Line Chart)
  if (metric === 'Mood') {
      return (
        <div className="w-full h-[260px] relative select-none">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                    data={data} 
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                    onClick={(state) => {
                        if (state && state.activePayload && onDataClick) {
                            onDataClick(state.activePayload[0].payload);
                        }
                    }}
                >
                    <defs>
                        <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={THEME.mood} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={THEME.mood} stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={THEME.grid} strokeOpacity={0.4} />
                    <Tooltip 
                        cursor={{ stroke: '#fff', strokeWidth: 1, strokeDasharray: '4 4' }}
                        content={<CustomTooltip metric={metric} />}
                    />
                    <XAxis 
                        dataKey="name" 
                        axisLine={(props) => <AxisArrowLine {...props} orientation="horizontal" stroke={THEME.axis} />}
                        tickLine={false} 
                        tick={{ fill: THEME.text, fontSize: 11, fontFamily: 'monospace', fontWeight: 600 }}
                        dy={10}
                    />
                    <YAxis 
                        domain={[0, 10]}
                        axisLine={(props) => <AxisArrowLine {...props} orientation="vertical" stroke={THEME.axis} />}
                        tickLine={true}
                        tick={{ fill: THEME.text, fontSize: 10, fontFamily: 'monospace', fontWeight: 500 }}
                        tickFormatter={yAxisFormatter}
                        width={35}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="total" 
                        stroke={THEME.mood} 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#1a1a1a', stroke: THEME.mood, strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: '#fff', stroke: THEME.mood }} 
                    />
                    <ReferenceLine 
                        y={averageValue} 
                        stroke={THEME.average} 
                        strokeWidth={2}
                        strokeDasharray="4 3"
                        label={<AverageLabel value="AVG" />}
                        isFront={true} 
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
      );
  }

  // RENDER: OTHERS (Bar Chart)
  if (isWeekView) {
    return (
      <div className="w-full h-[260px] relative select-none">
         <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data} 
            barCategoryGap="25%" 
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
            onClick={(state) => {
                if (state && state.activePayload && onDataClick) {
                    onDataClick(state.activePayload[0].payload);
                }
            }}
          >
            <CartesianGrid vertical={false} stroke={THEME.grid} strokeOpacity={0.4} />
            <Tooltip 
              cursor={{fill: '#FFFFFF', opacity: 0.05}} 
              content={<CustomTooltip metric={metric} />} 
            />
            
            {metric === 'XP' ? (
                <>
                    <Bar dataKey="work" stackId="a" fill={THEME.work} radius={[0, 0, 2, 2]} />
                    <Bar dataKey="workout" stackId="a" fill={THEME.workout} />
                    <Bar dataKey="focus" stackId="a" fill={THEME.focus} radius={[2, 2, 0, 0]} />
                </>
            ) : metric === 'ScreenTime' ? (
                <>
                    <Bar dataKey="social" stackId="a" fill={THEME.social} radius={[0, 0, 2, 2]} />
                    <Bar dataKey="entertainment" stackId="a" fill={THEME.entertainment} />
                    <Bar dataKey="browsing" stackId="a" fill={THEME.browsing} radius={[2, 2, 0, 0]} />
                </>
            ) : metric === 'Sleep' ? (
                <>
                    <Bar dataKey="deep" stackId="a" fill={THEME.deep} radius={[0, 0, 2, 2]} />
                    <Bar dataKey="rem" stackId="a" fill={THEME.rem} />
                    <Bar dataKey="light" stackId="a" fill={THEME.light} radius={[2, 2, 0, 0]} />
                </>
            ) : metric === 'Activities' ? (
                <>
                    <Bar dataKey="deepWork" stackId="a" fill={THEME.deepWork} radius={[0, 0, 2, 2]} />
                    <Bar dataKey="meetings" stackId="a" fill={THEME.meetings} />
                    <Bar dataKey="admin" stackId="a" fill={THEME.admin} radius={[2, 2, 0, 0]} />
                </>
            ) : (
                <>
                    <Bar dataKey="strength" stackId="a" fill={THEME.strength} radius={[0, 0, 2, 2]} />
                    <Bar dataKey="cardio" stackId="a" fill={THEME.cardio} />
                    <Bar dataKey="flexibility" stackId="a" fill={THEME.flexibility} radius={[2, 2, 0, 0]} />
                </>
            )}

            <XAxis 
              dataKey="name" 
              axisLine={(props) => <AxisArrowLine {...props} orientation="horizontal" stroke={THEME.axis} />}
              tickLine={false} 
              tick={{ fill: THEME.text, fontSize: 11, fontFamily: 'monospace', fontWeight: 600 }}
              dy={10}
            />
            
            <YAxis 
                axisLine={(props) => <AxisArrowLine {...props} orientation="vertical" stroke={THEME.axis} />}
                tickLine={true} 
                tick={{ fill: THEME.text, fontSize: 10, fontFamily: 'monospace', fontWeight: 500 }}
                tickFormatter={yAxisFormatter}
                width={35} 
                interval="preserveStartEnd"
            />
            
            <ReferenceLine 
              y={averageValue} 
              stroke={THEME.average} 
              strokeWidth={2}
              strokeDasharray="4 3"
              label={<AverageLabel value="AVG" />}
              isFront={true} 
            />
            
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Trend View (Simplified Line)
  return (
    <div className="w-full h-[260px] relative">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id={`gradient-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getStrokeColor()} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={getStrokeColor()} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={THEME.grid} strokeOpacity={0.4} />
          <Tooltip 
            cursor={{ stroke: '#fff', strokeWidth: 1, strokeDasharray: '4 4' }}
            content={<CustomTooltip metric={metric} />}
          />
          <XAxis 
              dataKey="name" 
              axisLine={(props) => <AxisArrowLine {...props} orientation="horizontal" stroke={THEME.axis} />}
              tickLine={false} 
              tick={{ fill: THEME.text, fontSize: 10 }} 
              minTickGap={20}
              dy={10}
            />
          <YAxis 
            axisLine={(props) => <AxisArrowLine {...props} orientation="vertical" stroke={THEME.axis} />}
            tickLine={true}
            tick={{ fill: THEME.text, fontSize: 10, fontFamily: 'monospace' }}
            tickFormatter={yAxisFormatter}
            width={35}
          />
          <Line 
            type="monotone" 
            dataKey="total" 
            stroke={getStrokeColor()} 
            strokeWidth={3} 
            dot={false}
            activeDot={{ r: 6, fill: '#fff', stroke: getStrokeColor() }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnalyticsChart;
