export function Unit({x,y,name,tone='accent',width=92}:{
  x:number; y:number; name:string; tone?:string; width?:number;
}){
  const color='var(--'+tone+')';
  return <g>
    <rect x={x-width/2} y={y-16} width={width} height={32} rx={7} stroke={color} fill={color} fillOpacity={0.09}/>
    <text x={x} y={y+5} fill={color} fontSize={13} textAnchor="middle">{name}</text>
  </g>;
}
