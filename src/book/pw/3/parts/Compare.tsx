import { Slider } from '../../../../visuals/common/Slider';
import { FigFrame } from '../../../FigFrame';

export function Compare({title, label, rows, value, max, set, note}: {
  title:string; label:string; rows:[string,number,string][]; value:number; max:number;
  set:(n:number)=>void; note:string;
}) {
  return <FigFrame title={title}>{() => <>
    <svg className="viz-svg" viewBox="0 0 360 156" role="img" aria-label={title}>
      {rows.map(([name,ratio,reading],i) => <g key={name} fill={['var(--ph-a)','var(--ph-b)','var(--ph-c)'][i]}>
        <text x={16} y={20+i*50} fontSize={14}>{name}</text>
        <text x={344} textAnchor="end" y={20+i*50} fontSize={14}>{reading}</text>
        <rect x={16} y={28+i*50} width={328*ratio} height={12} rx={2}/>
      </g>)}
    </svg>
    <div className="fig-body">
      <Slider label={label} min={1} max={max} step={1} value={value} onChange={set}/>
      <p className="fig-note">{note}</p>
    </div>
  </>}</FigFrame>;
}
