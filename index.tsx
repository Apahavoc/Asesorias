
import React, { useState, useMemo, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// --- Types & Interfaces ---

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  family: string;
  center: string;
  value: number;
  annualConsumption: number; // Simulated annual usage value
  date: Date; // Invoice date
  daysActive: number;
  abcClass: 'A' | 'B' | 'C';
}

interface KPI {
  label: string;
  value: string;
  subValue?: string;
  color: 'blue' | 'green' | 'red' | 'amber' | 'slate';
  icon: React.ReactNode;
}

interface FamilyData {
  name: string;
  value: number;
}

interface CenterData {
  name: string;
  value: number;
  color: string;
}

interface AgingBin {
  daysLabel: string;
  value: number;
  count: number;
}

interface ABCData {
  class: 'A' | 'B' | 'C';
  percentageValue: number;
  percentageItems: number;
  value: number;
  description: string;
}

// --- Icons (SVG Components) ---

const IconBox = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22v-9"/></svg>
);
const IconDollar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
);
const IconTrendingDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
);
const IconActivity = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);
const IconLayers = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
);
const IconAlert = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
);
const IconFilter = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
);
const IconX = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
const IconRefresh = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
);
const IconClock = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
const IconSearch = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);
const IconDownload = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const IconChevronUp = () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>;
const IconChevronDown = () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>;


// --- Chart Components ---

const HorizontalBarChart = ({ 
  data, 
  total, 
  onBarClick, 
  selectedItem 
}: { 
  data: FamilyData[]; 
  total: number;
  onBarClick?: (name: string) => void;
  selectedItem?: string;
}) => {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex flex-col gap-3">
      {data.map((item, idx) => {
        const widthPercent = (item.value / maxVal) * 100;
        const isSelected = selectedItem === item.name;
        const isDimmed = selectedItem && !isSelected && selectedItem !== 'all';
        
        return (
          <div 
            key={idx} 
            className={`group cursor-pointer transition-opacity duration-300 ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
            onClick={() => onBarClick && onBarClick(item.name)}
          >
            <div className="flex justify-between text-xs mb-1">
              <span className={`font-medium ${isSelected ? 'text-indigo-700 font-bold' : 'text-slate-700'}`}>{item.name}</span>
              <span className="text-slate-500">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(item.value)}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${isSelected ? 'bg-indigo-600' : idx < 2 ? 'bg-indigo-400 group-hover:bg-indigo-500' : 'bg-slate-400 group-hover:bg-slate-500'}`}
                style={{ width: `${widthPercent}%` }}
              />
            </div>
          </div>
        );
      })}
      {data.length === 0 && <div className="text-sm text-slate-400 text-center py-4">Sin datos</div>}
    </div>
  );
};

const DonutChart = ({ 
  data, 
  onSliceClick, 
  selectedItem 
}: { 
  data: CenterData[]; 
  onSliceClick?: (name: string) => void;
  selectedItem?: string;
}) => {
  let cumulativePercent = 0;
  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  if (total === 0) return <div className="text-center text-slate-400 py-10">Sin datos</div>;

  const slices = data.map((slice, i) => {
    const startPercent = cumulativePercent;
    const slicePercent = slice.value / total;
    cumulativePercent += slicePercent;
    const endPercent = cumulativePercent;

    const getCoordinatesForPercent = (percent: number) => {
      const x = Math.cos(2 * Math.PI * percent);
      const y = Math.sin(2 * Math.PI * percent);
      return [x, y];
    };

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(endPercent);
    const largeArcFlag = slicePercent > 0.5 ? 1 : 0;
    
    const isSelected = selectedItem === slice.name;
    const isDimmed = selectedItem && !isSelected && selectedItem !== 'all';

    // Handle 100% case
    const d = slicePercent === 1 
      ? `M 1 0 A 1 1 0 1 1 -1 0 A 1 1 0 1 1 1 0`
      : `M ${startX} ${startY} A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`;

    return (
      <path
        key={i}
        d={d}
        fill="none"
        stroke={slice.color}
        strokeWidth={isSelected ? "0.55" : "0.4"}
        className={`cursor-pointer transition-all duration-300 ${isDimmed ? 'opacity-30' : 'opacity-100 hover:opacity-80'}`}
        onClick={() => onSliceClick && onSliceClick(slice.name)}
      />
    );
  });

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-40 h-40">
        <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full h-full -rotate-90 transform">
          {slices}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
          <span className="text-xs text-slate-400">Total</span>
          <span className="font-bold text-slate-700">{new Intl.NumberFormat('es-ES', { notation: 'compact', compactDisplay: 'short', style: 'currency', currency: 'EUR' }).format(total)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {data.map((d, i) => {
          const isSelected = selectedItem === d.name;
          const isDimmed = selectedItem && !isSelected && selectedItem !== 'all';
          return (
            <div 
              key={i} 
              className={`flex items-center gap-2 cursor-pointer transition-opacity duration-300 ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
              onClick={() => onSliceClick && onSliceClick(d.name)}
            >
              <div className={`w-3 h-3 rounded-full ${isSelected ? 'ring-2 ring-offset-1 ring-indigo-500' : ''}`} style={{ backgroundColor: d.color }}></div>
              <div className="flex flex-col">
                <span className={`text-sm font-medium ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>{d.name}</span>
                <span className="text-xs text-slate-500">{((d.value / total) * 100).toFixed(1)}% ({new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', notation: 'compact' }).format(d.value)})</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Histogram = ({ data }: { data: AgingBin[] }) => {
  const maxVal = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="h-48 flex items-end justify-between gap-1 w-full pt-6">
      {data.map((bin, i) => {
        const heightPercent = (bin.value / maxVal) * 100;
        let barColor = 'bg-emerald-400';
        if (i > 3) barColor = 'bg-amber-400';
        if (i > 6) barColor = 'bg-rose-500';

        return (
          <div key={i} className="flex flex-col items-center justify-end h-full flex-1 group relative">
             <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center bg-slate-800 text-white text-xs p-2 rounded z-10 w-24 text-center pointer-events-none">
                <span className="font-bold">{bin.daysLabel}</span>
                <span>{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', notation: 'compact' }).format(bin.value)}</span>
                <span className="text-[10px] opacity-80">{bin.count} refs</span>
             </div>
            
            <div 
              className={`w-full mx-0.5 rounded-t-sm transition-all duration-500 ${barColor}`} 
              style={{ height: `${heightPercent}%` }}
            ></div>
            <span className="text-[10px] text-slate-400 mt-1 truncate w-full text-center">{bin.daysLabel}</span>
          </div>
        )
      })}
    </div>
  );
};

const KPICard: React.FC<{ kpi: KPI }> = ({ kpi }) => {
  const colorMap = {
    blue: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    slate: 'bg-slate-50 text-slate-600 border-slate-100',
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm font-medium text-slate-500">{kpi.label}</span>
        <div className={`p-2 rounded-lg ${colorMap[kpi.color]}`}>
          {kpi.icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-slate-800 tracking-tight">{kpi.value}</div>
        {kpi.subValue && <div className="text-xs font-medium text-slate-500 mt-1">{kpi.subValue}</div>}
      </div>
    </div>
  );
};

// --- Table Component ---

interface TableProps {
  data: InventoryItem[];
}

const InventoryTable: React.FC<TableProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: keyof InventoryItem; direction: 'asc' | 'desc' }>({
    key: 'value',
    direction: 'desc',
  });

  // Filter by Search Term
  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.family.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  // Sort Data
  const sortedData = useMemo(() => {
    const sorted = [...filteredData];
    sorted.sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredData, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const currentData = sortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, data]); // Reset page on search or new data

  const handleSort = (key: keyof InventoryItem) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const exportCSV = () => {
    const headers = ["SKU", "Nombre", "Familia", "Centro", "Valor (€)", "Antigüedad (Días)", "Clase ABC"];
    const rows = sortedData.map(item => [
      item.sku,
      item.name,
      item.family,
      item.center,
      item.value.toFixed(2),
      item.daysActive.toString(),
      item.abcClass
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventario_filtrado.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const SortIcon = ({ colKey }: { colKey: keyof InventoryItem }) => {
    if (sortConfig.key !== colKey) return <div className="w-3 h-3 opacity-20"><IconChevronDown /></div>;
    return sortConfig.direction === 'asc' ? <div className="w-3 h-3"><IconChevronUp /></div> : <div className="w-3 h-3"><IconChevronDown /></div>;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Actions */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-64">
           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
             <IconSearch />
           </div>
           <input
             type="text"
             placeholder="Buscar SKU, Nombre..."
             className="pl-10 pr-4 py-2 w-full border border-slate-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
        <div className="flex gap-4 items-center">
            <span className="text-sm text-slate-500">{sortedData.length} resultados</span>
            <button 
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors"
            >
              <IconDownload /> Exportar CSV
            </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              {[
                { label: 'SKU', key: 'sku' },
                { label: 'Nombre', key: 'name' },
                { label: 'Familia', key: 'family' },
                { label: 'Centro', key: 'center' },
                { label: 'Valor', key: 'value' },
                { label: 'Antigüedad', key: 'daysActive' },
                { label: 'Clase', key: 'abcClass' },
              ].map((col) => (
                <th 
                  key={col.key} 
                  scope="col" 
                  className="px-6 py-3 cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => handleSort(col.key as keyof InventoryItem)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    <SortIcon colKey={col.key as keyof InventoryItem} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((item) => (
                <tr key={item.id} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{item.sku}</td>
                  <td className="px-6 py-4">{item.name}</td>
                  <td className="px-6 py-4">{item.family}</td>
                  <td className="px-6 py-4">{item.center}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(item.value)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      item.daysActive > 730 ? 'bg-rose-100 text-rose-800' :
                      item.daysActive > 365 ? 'bg-amber-100 text-amber-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {item.daysActive} días
                    </span>
                  </td>
                  <td className="px-6 py-4">
                     <span className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-bold ${
                        item.abcClass === 'A' ? 'bg-indigo-100 text-indigo-700' :
                        item.abcClass === 'B' ? 'bg-slate-200 text-slate-700' :
                        'bg-slate-100 text-slate-500'
                     }`}>
                        {item.abcClass}
                     </span>
                  </td>
                </tr>
              ))
            ) : (
               <tr>
                 <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                   No se encontraron resultados para los filtros actuales.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-slate-200 flex justify-center gap-2">
           <button 
             onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
             disabled={currentPage === 1}
             className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
           >
             Anterior
           </button>
           <span className="px-3 py-1 text-sm text-slate-600 flex items-center">
             Página {currentPage} de {totalPages}
           </span>
           <button 
             onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
             disabled={currentPage === totalPages}
             className="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50"
           >
             Siguiente
           </button>
        </div>
      )}
    </div>
  );
};


// --- Data Generation Logic ---

const generateData = (): InventoryItem[] => {
  const items: InventoryItem[] = [];
  const families = [
    { name: 'Raw Materials', weight: 0.35, examples: ['Bobina Acero 316L', 'Plancha Aluminio 5mm', 'Granza Polietileno', 'Lingote Cobre', 'Resina Industrial', 'Perfil H Acero', 'Lámina Cobre 2mm'] },
    { name: 'Spare Parts', weight: 0.30, examples: ['Rodamiento 6205-2RS', 'Correa Dentada HTD', 'Sello Mecánico 20mm', 'Filtro Hidráulico', 'Sensor Inductivo', 'Junta Tórica Viton', 'Fusible Alta Capacidad'] },
    { name: 'Finished Goods', weight: 0.15, examples: ['Válvula Control V2', 'Bomba Centrífuga X500', 'Panel Control PLC', 'Motor Eléctrico 3kW', 'Compresor Portátil', 'Generador Diésel'] },
    { name: 'Packaging', weight: 0.08, examples: ['Caja Cartón C4', 'Palet Europeo Madera', 'Film Estirable', 'Etiqueta Térmica', 'Cinta Adhesiva Industrial', 'Protector Espuma'] },
    { name: 'Consumables', weight: 0.06, examples: ['Guantes Nitrilo', 'Aceite Lubricante 5L', 'Limpiador Contactos', 'Papel Industrial', 'Grasa Litio'] },
    { name: 'Semi-Finished', weight: 0.04, examples: ['Eje Mecanizado', 'Carcasa Fundición', 'Placa Circuito Base', 'Cableado Premontado'] },
    { name: 'Machinery', weight: 0.01, examples: ['Taladro Columna', 'Sierra Cinta', 'Prensa Hidráulica'] },
    { name: 'Electronics', weight: 0.005, examples: ['PLC Siemens', 'Pantalla HMI', 'Fuente Alimentación 24V', 'Módulo E/S Remoto'] },
    { name: 'Hardware', weight: 0.005, examples: ['Tornillo M8x40', 'Arandela Plana M8', 'Perno Anclaje', 'Tuerca Autoblocante'] }
  ];

  // Target Total: ~7,509,420
  const TOTAL_TARGET = 7509420.73;
  let currentTotal = 0;
  const NUM_ITEMS = 2500; // Simulating aggregation of SKUs

  for (let i = 0; i < NUM_ITEMS; i++) {
    const isCenter1100 = Math.random() < 0.80; // 80% distribution
    const center = isCenter1100 ? 'Centro 1100' : 'Centro 1900';
    
    // Select family based on weight
    const r = Math.random();
    let cumulativeWeight = 0;
    let selectedFamilyObj = families[0];
    for (const f of families) {
      cumulativeWeight += f.weight;
      if (r <= cumulativeWeight) {
        selectedFamilyObj = f;
        break;
      }
    }

    // Generate Realistic Name
    const baseName = selectedFamilyObj.examples[i % selectedFamilyObj.examples.length];
    const variant = Math.floor(Math.random() * 1000);
    const name = `${baseName} - Ref.${variant}`;

    // Pareto distribution for value: Many small, few large
    // A simple approximation: -log(random) * scale
    const baseValue = -Math.log(Math.random()) * 1000;
    // Add some noise and scaling
    const value = Math.max(10, baseValue * (Math.random() * 2 + 0.5));
    
    // Aging Generation (Weighted towards new, but with long tail)
    let daysActive = 0;
    const rAge = Math.random();
    if (rAge < 0.4) daysActive = Math.floor(Math.random() * 180); // 40% < 6 months
    else if (rAge < 0.7) daysActive = Math.floor(180 + Math.random() * 185); // 30% 6mo-1yr
    else if (rAge < 0.9) daysActive = Math.floor(365 + Math.random() * 365); // 20% 1-2 yr
    else daysActive = Math.floor(730 + Math.random() * 1000); // 10% Dead stock

    // Simulate Annual Consumption based on Health (Rotation)
    let rotation = 0;
    if (daysActive > 730) {
        rotation = 0; // Dead stock (no consumption)
    } else if (daysActive > 365) {
        rotation = Math.random() * 0.8; // Slow moving (consumption < stock value)
    } else {
        rotation = 2 + Math.random() * 4; // Healthy stock (2 to 6 turns per year)
    }
    const annualConsumption = value * rotation;

    const date = new Date();
    date.setDate(date.getDate() - daysActive);

    items.push({
      id: `ITEM-${i}`,
      sku: `SKU-${10000+i}`,
      name: name,
      family: selectedFamilyObj.name,
      center,
      value,
      annualConsumption,
      date,
      daysActive,
      abcClass: 'C' // Placeholder
    });
    currentTotal += value;
  }

  // Normalization Step: Scale all values to match exact requested total
  const scaleFactor = TOTAL_TARGET / currentTotal;
  items.forEach(item => {
    item.value *= scaleFactor;
    item.annualConsumption *= scaleFactor; // Scale consumption proportionally
  });

  // ABC Classification Step (Calculated on Full Dataset)
  items.sort((a, b) => b.value - a.value);
  let accumulatedValue = 0;
  items.forEach(item => {
    accumulatedValue += item.value;
    const percentage = accumulatedValue / TOTAL_TARGET;
    if (percentage <= 0.80) item.abcClass = 'A';
    else if (percentage <= 0.95) item.abcClass = 'B';
    else item.abcClass = 'C';
  });

  return items;
};

// --- Main Application ---

const App = () => {
  // 1. Data State
  const [rawData] = useState<InventoryItem[]>(() => generateData());
  
  // 2. Filter State
  const [selectedCenter, setSelectedCenter] = useState<string>('all');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [selectedABC, setSelectedABC] = useState<string>('all');

  // 3. Filter Options (derived from data)
  const centers = useMemo(() => Array.from(new Set(rawData.map(i => i.center))).sort(), [rawData]);
  const families = useMemo(() => Array.from(new Set(rawData.map(i => i.family))).sort(), [rawData]);

  // 4. Filtering Logic
  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      if (selectedCenter !== 'all' && item.center !== selectedCenter) return false;
      if (selectedFamily !== 'all' && item.family !== selectedFamily) return false;
      if (selectedABC !== 'all' && item.abcClass !== selectedABC) return false;
      return true;
    });
  }, [rawData, selectedCenter, selectedFamily, selectedABC]);

  // 5. Aggregation & Metrics Calculation
  const metrics = useMemo(() => {
    const totalValue = filteredData.reduce((acc, i) => acc + i.value, 0);
    const count = filteredData.length;
    const totalConsumption = filteredData.reduce((acc, i) => acc + i.annualConsumption, 0);
    
    // Coverage & Turnover
    // Turnover = Annual Consumption / Average Inventory (using current inventory as proxy)
    const turnover = totalValue > 0 ? totalConsumption / totalValue : 0;
    
    // Days Coverage = Current Inventory / (Annual Consumption / 365)
    const dailyConsumption = totalConsumption / 365;
    const coverageDays = dailyConsumption > 0 ? totalValue / dailyConsumption : 9999;

    
    // Assume 9.7% depreciation roughly, or calculate based on aging
    // Let's make depreciation calculation dynamic based on age
    let depreciationTotal = 0;
    filteredData.forEach(item => {
      // Logic: > 2 years = 50% dep, > 1 year = 20%, < 1 yr = 0% (Simplified logic for viz)
      // Or stick to the prompt's fixed ~9.7% global average for consistency if we want simplicity
      // Let's implement dynamic to show "Filtering works":
      if (item.daysActive > 730) depreciationTotal += item.value * 0.5;
      else if (item.daysActive > 365) depreciationTotal += item.value * 0.15;
    });
    
    const netValue = totalValue - depreciationTotal;
    const avgCost = count > 0 ? totalValue / count : 0;

    // Family Distribution
    const familyMap = new Map<string, number>();
    filteredData.forEach(item => {
      familyMap.set(item.family, (familyMap.get(item.family) || 0) + item.value);
    });
    const familyChartData: FamilyData[] = Array.from(familyMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    // Center Distribution
    const centerMap = new Map<string, number>();
    filteredData.forEach(item => {
      centerMap.set(item.center, (centerMap.get(item.center) || 0) + item.value);
    });
    const centerChartData: CenterData[] = Array.from(centerMap.entries())
      .map(([name, value]) => ({ 
        name, 
        value, 
        color: name === 'Centro 1100' ? '#6366f1' : '#e2e8f0' 
      }));

    // Aging Buckets
    const bins = [
      { label: '0-90', max: 90 },
      { label: '91-180', max: 180 },
      { label: '181-270', max: 270 },
      { label: '270-365', max: 365 },
      { label: '1-2 Años', max: 730 },
      { label: '2-3 Años', max: 1095 },
      { label: '3+ Años', max: 99999 },
    ];
    const agingMap = bins.map(b => ({ daysLabel: b.label, value: 0, count: 0, max: b.max }));
    
    let stockInmovilizadoVal = 0;
    let stockMuertoVal = 0;

    filteredData.forEach(item => {
      // Find bin
      for (let i = 0; i < agingMap.length; i++) {
        const prevMax = i === 0 ? -1 : agingMap[i-1].max;
        if (item.daysActive > prevMax && item.daysActive <= agingMap[i].max) {
          agingMap[i].value += item.value;
          agingMap[i].count += 1;
          break;
        }
      }

      if (item.daysActive > 365) stockInmovilizadoVal += item.value;
      if (item.daysActive > 730) stockMuertoVal += item.value;
    });

    // ABC Distribution (Filtered view)
    const abcMap = {
      A: { val: 0, count: 0 },
      B: { val: 0, count: 0 },
      C: { val: 0, count: 0 },
    };
    filteredData.forEach(item => {
      abcMap[item.abcClass].val += item.value;
      abcMap[item.abcClass].count += 1;
    });

    const abcChartData: ABCData[] = [
      { class: 'A', percentageValue: totalValue ? (abcMap.A.val / totalValue) * 100 : 0, percentageItems: count ? (abcMap.A.count / count) * 100 : 0, value: abcMap.A.val, description: 'Artículos Críticos' },
      { class: 'B', percentageValue: totalValue ? (abcMap.B.val / totalValue) * 100 : 0, percentageItems: count ? (abcMap.B.count / count) * 100 : 0, value: abcMap.B.val, description: 'Importancia Media' },
      { class: 'C', percentageValue: totalValue ? (abcMap.C.val / totalValue) * 100 : 0, percentageItems: count ? (abcMap.C.count / count) * 100 : 0, value: abcMap.C.val, description: 'Bajo Valor' },
    ];

    return {
      totalValue,
      netValue,
      depreciationTotal,
      count,
      avgCost,
      familyChartData,
      centerChartData,
      agingData: agingMap,
      stockInmovilizadoVal,
      stockMuertoVal,
      abcChartData,
      coverageDays,
      turnover
    };
  }, [filteredData]);

  const kpis: KPI[] = [
    { label: 'Valor Total (Bruto)', value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(metrics.totalValue), subValue: 'Valoración MLocal', color: 'blue', icon: <IconDollar /> },
    { label: 'Valor Neto', value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(metrics.netValue), subValue: 'Post-Depreciación', color: 'green', icon: <IconLayers /> },
    { label: 'Impacto Depreciación', value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(metrics.depreciationTotal), subValue: `${metrics.totalValue ? ((metrics.depreciationTotal/metrics.totalValue)*100).toFixed(1) : 0}% del total`, color: 'red', icon: <IconTrendingDown /> },
    { label: 'Total Referencias', value: metrics.count.toLocaleString('es-ES'), subValue: 'SKUs Filtrados', color: 'slate', icon: <IconBox /> },
    { label: 'Coste Medio', value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(metrics.avgCost), subValue: 'Por referencia', color: 'amber', icon: <IconActivity /> },
  ];

  const resetFilters = () => {
    setSelectedCenter('all');
    setSelectedFamily('all');
    setSelectedABC('all');
  };

  const handleFamilyClick = (family: string) => {
    setSelectedFamily(prev => prev === family ? 'all' : family);
  };

  const handleCenterClick = (center: string) => {
    setSelectedCenter(prev => prev === center ? 'all' : center);
  };

  const handleABCClick = (cls: string) => {
     setSelectedABC(prev => prev === cls ? 'all' : cls);
  }

  const hasFilters = selectedCenter !== 'all' || selectedFamily !== 'all' || selectedABC !== 'all';

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-12">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard de Inventario</h1>
              <p className="text-sm text-slate-500">Valoración y Análisis de Salud del Stock</p>
            </div>
            
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2 text-slate-500 mr-2">
                <IconFilter />
                <span className="text-sm font-medium">Filtros:</span>
              </div>
              
              <select 
                value={selectedCenter} 
                onChange={(e) => setSelectedCenter(e.target.value)}
                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-md focus:ring-indigo-500 focus:border-indigo-500 block p-2"
              >
                <option value="all">Todos los Centros</option>
                {centers.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <select 
                value={selectedFamily} 
                onChange={(e) => setSelectedFamily(e.target.value)}
                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-md focus:ring-indigo-500 focus:border-indigo-500 block p-2"
              >
                <option value="all">Todas las Familias</option>
                {families.map(f => <option key={f} value={f}>{f}</option>)}
              </select>

              <select 
                value={selectedABC} 
                onChange={(e) => setSelectedABC(e.target.value)}
                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-md focus:ring-indigo-500 focus:border-indigo-500 block p-2"
              >
                <option value="all">Todas las Clases ABC</option>
                <option value="A">Clase A (Críticos)</option>
                <option value="B">Clase B (Media)</option>
                <option value="C">Clase C (Baja)</option>
              </select>

              {hasFilters && (
                <button 
                  onClick={resetFilters}
                  className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-800 font-medium px-2 py-1"
                >
                  <IconX /> Borrar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* 1. Resumen Ejecutivo */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-slate-800">1. Resumen Ejecutivo (KPIs)</h2>
            <div className="h-px bg-slate-200 flex-grow"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {kpis.map((kpi, idx) => <KPICard key={idx} kpi={kpi} />)}
          </div>
        </section>

        {/* 2. Composition & Logistics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Analysis por Composition */}
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">2. Composición (Top Familias)</h3>
                <span className="text-xs text-slate-400 uppercase tracking-wider">Gasto por Categoría</span>
             </div>
             <p className="text-sm text-slate-600 mb-6 italic">
                {metrics.familyChartData.length > 0 
                  ? `Las familias de "${metrics.familyChartData[0]?.name}" dominan la selección actual.`
                  : 'Sin datos para mostrar.'}
             </p>
             <HorizontalBarChart 
                data={metrics.familyChartData} 
                total={metrics.totalValue} 
                onBarClick={handleFamilyClick}
                selectedItem={selectedFamily}
              />
          </section>

          {/* Logistics Distribution */}
          <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">4. Distribución Logística</h3>
                <span className="text-xs text-slate-400 uppercase tracking-wider">Valor por Almacén</span>
             </div>
             <div className="flex-grow flex flex-col justify-center">
                <p className="text-sm text-slate-600 mb-8 italic text-center">
                  Distribución del valor entre almacenes para la selección actual.
                </p>
                <div className="flex justify-center">
                  <DonutChart 
                    data={metrics.centerChartData} 
                    onSliceClick={handleCenterClick}
                    selectedItem={selectedCenter}
                  />
                </div>
             </div>
          </section>
        </div>

        {/* 3. Salud del Stock (Aging) */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-slate-800">3. Salud del Stock y Obsolescencia</h3>
            <span className="text-xs text-slate-400 uppercase tracking-wider">Antigüedad (Días)</span>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            <div className="lg:col-span-1 space-y-4 pt-4">
               <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <IconAlert />
                    <span className="text-xs font-bold uppercase text-amber-700">Stock Inmovilizado (>1 Año)</span>
                  </div>
                  <div className="text-xl font-bold text-amber-900">
                    {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(metrics.stockInmovilizadoVal)}
                  </div>
                  <div className="text-xs text-amber-700 mt-1">Requiere plan de acción</div>
               </div>
               
               <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <IconTrendingDown />
                    <span className="text-xs font-bold uppercase text-rose-700">Stock Muerto (>2 Años)</span>
                  </div>
                  <div className="text-xl font-bold text-rose-900">
                    {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(metrics.stockMuertoVal)}
                  </div>
                  <div className="text-xs text-rose-700 mt-1">Alto riesgo de provisión</div>
               </div>
            </div>

            <div className="lg:col-span-3">
               <p className="text-sm text-slate-600 mb-4">
                 Visualización de la antigüedad del inventario seleccionado.
               </p>
               <Histogram data={metrics.agingData} />
               <div className="flex justify-between text-xs text-slate-400 mt-2 px-2">
                  <span>Reciente (Saludable)</span>
                  <span>Antiguo (Riesgo)</span>
               </div>
            </div>
          </div>
        </section>

        {/* 5. Analysis de Eficiencia (Pareto) */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">5. Análisis de Eficiencia (ABC / Pareto)</h3>
              <span className="text-xs text-slate-400 uppercase tracking-wider">Regla 80/20</span>
           </div>
           
           <div className="space-y-6">
             {metrics.abcChartData.map((item, idx) => {
               const isSelected = selectedABC === item.class;
               const isDimmed = selectedABC !== 'all' && !isSelected;
               return (
                 <div 
                   key={idx} 
                   className={`flex flex-col md:flex-row items-center gap-4 cursor-pointer transition-all duration-300 p-2 rounded-lg hover:bg-slate-50 ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                   onClick={() => handleABCClick(item.class)}
                 >
                   <div className={`w-16 h-16 flex items-center justify-center rounded-full font-bold text-2xl shrink-0 transition-colors ${isSelected ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500' : 'bg-slate-100 text-slate-700'}`}>
                      {item.class}
                   </div>
                   <div className="flex-grow w-full">
                      <div className="flex justify-between mb-2">
                        <div>
                          <span className="font-bold text-slate-800 block">{item.description}</span>
                          <span className="text-xs text-slate-500">Representa el {item.percentageItems.toFixed(1)}% de referencias</span>
                        </div>
                        <div className="text-right">
                           <span className="font-bold text-slate-800 block">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(item.value)}</span>
                           <span className="text-xs text-slate-500">{item.percentageValue.toFixed(1)}% del Valor</span>
                        </div>
                      </div>
                      {/* Visual Bar */}
                      <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                         <div className={`h-full transition-colors ${isSelected ? 'bg-indigo-600' : item.class === 'A' ? 'bg-indigo-500' : item.class === 'B' ? 'bg-indigo-300' : 'bg-indigo-100'}`} style={{ width: `${item.percentageValue}%` }}></div>
                      </div>
                   </div>
                 </div>
               );
             })}
           </div>
        </section>
        
        {/* 6. Rotación y Cobertura (Reemplaza Recomendaciones) */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">6. Análisis de Rotación y Cobertura</h3>
              <span className="text-xs text-slate-400 uppercase tracking-wider">Eficiencia Operativa</span>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cobertura */}
              <div className="p-6 rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white shadow-sm flex items-center gap-4">
                 <div className={`p-4 rounded-full shrink-0 ${metrics.coverageDays > 365 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <IconClock />
                 </div>
                 <div>
                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Cobertura de Stock</h4>
                    <div className="text-3xl font-bold text-slate-900 mt-1">
                       {metrics.coverageDays > 2000 ? '> 5 Años' : `${metrics.coverageDays.toFixed(0)} Días`}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                       Stock Actual / Consumo Diario Medio
                    </p>
                 </div>
              </div>

              {/* Rotación */}
              <div className="p-6 rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white shadow-sm flex items-center gap-4">
                 <div className={`p-4 rounded-full shrink-0 ${metrics.turnover < 1 ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                    <IconRefresh />
                 </div>
                 <div>
                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Rotación Anual</h4>
                    <div className="text-3xl font-bold text-slate-900 mt-1">
                       {metrics.turnover.toFixed(2)}x
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                       Vueltas de inventario al año (Consumo / Stock)
                    </p>
                 </div>
              </div>
           </div>
           
           <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
             <div className="flex gap-2">
                <div className="text-indigo-600 font-bold shrink-0">Insight:</div>
                <p className="text-sm text-indigo-800">
                   {metrics.turnover < 1 
                     ? "La rotación actual es baja (< 1), lo que indica un exceso de stock o productos de movimiento lento. Se recomienda revisar los niveles de compra."
                     : "La rotación es saludable (> 1), indicando que el inventario se renueva adecuadamente según el consumo actual."}
                </p>
             </div>
           </div>
        </section>

        {/* 7. NEW: Inventory Detail Table */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">7. Detalle de Inventario (Drill-down)</h3>
              <span className="text-xs text-slate-400 uppercase tracking-wider">Listado Completo</span>
           </div>
           <InventoryTable data={filteredData} />
        </section>

      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('app')!);
root.render(<App />);
