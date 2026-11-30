import { useState, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';

const API_BASE = 'http://localhost:5000/api/v1/netwarm';

export default function App() {
  const [dark, setDark] = useState(true);
  const [contours, setContours] = useState([
    { id: 1, name: 'Магистраль ТМ-1 (Северная)', district: 'Ленинский район', maxImbalancePct: 0.50 },
    { id: 2, name: 'Магистраль ТМ-2 (Центральная)', district: 'Октябрьский район', maxImbalancePct: 0.45 }
  ]);
  const [incidents, setIncidents] = useState([]);
  const [selectedContour, setSelectedContour] = useState(1);
  const [supplyVol, setSupplyVol] = useState(420.0);
  const [returnVol, setReturnVol] = useState(405.3);
  const [calcResult, setCalcResult] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/contours`).then(r => r.json()).then(setContours).catch(() => {});
    fetch(`${API_BASE}/incidents`).then(r => r.json()).then(setIncidents).catch(() => {});
  }, []);

  const handleCalculate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/balance/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contourId: Number(selectedContour),
        supplyVolumeM3: Number(supplyVol),
        returnVolumeM3: Number(returnVol)
      })
    });
    if (res.ok) {
      setCalcResult(await res.json());
    }
  };

  const chartOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Подача V1 (м³/ч)', 'Обратка V2 (м³/ч)'] },
    xAxis: { type: 'category', data: ['08:00', '09:00', '10:00', '11:00', '12:00'] },
    yAxis: { type: 'value' },
    series: [
      { name: 'Подача V1 (м³/ч)', type: 'line', data: [415, 418, 420, 422, Number(supplyVol)] },
      { name: 'Обратка V2 (м³/ч)', type: 'line', data: [413, 416, 405.3, 419, Number(returnVol)] }
    ]
  };

  return (
    <div className={dark ? 'dark bg-slate-900 text-white min-h-screen p-6' : 'bg-slate-50 text-slate-900 min-h-screen p-6'}>
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">ООО «Теплосети» — Netwarm Analytics</h1>
        <button onClick={() => setDark(!dark)} className="px-4 py-2 rounded border">
          {dark ? 'Светлая тема' : 'Темная тема'}
        </button>
      </header>
      <ReactECharts option={chartOption} style={{ height: '320px' }} />
      <form onSubmit={handleCalculate} className="mt-6 flex gap-4 items-end">
        <select value={selectedContour} onChange={e => setSelectedContour(e.target.value)}>
          {contours.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="number" step="0.1" value={supplyVol} onChange={e => setSupplyVol(e.target.value)} />
        <input type="number" step="0.1" value={returnVol} onChange={e => setReturnVol(e.target.value)} />
        <button type="submit">Выполнить расчет баланса</button>
      </form>
      {calcResult && (
        <div className="mt-4 p-4 border rounded">
          Небаланс: {calcResult.imbalancePct}% | Потери: {calcResult.estimatedLossM3h} м³/ч
        </div>
      )}
    </div>
  );
}
