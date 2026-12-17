// A group of curved traces threads through the particles behind the face.
export default function Streams() {
  return <svg className="streams" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="trail">
        <stop stopColor="currentColor" stopOpacity="0" />
        <stop offset=".32" stopColor="currentColor" stopOpacity=".9" />
        <stop offset=".43" stopColor="currentColor" stopOpacity=".06" />
        <stop offset=".57" stopColor="currentColor" stopOpacity=".05" />
        <stop offset=".84" stopColor="currentColor" stopOpacity=".9" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
    </defs>
    <g stroke="url(#trail)" fill="none">
      {Array.from({ length: 40 }, (_,i) => {
        const t = i/40
        const path = `M0 ${550+t*205} C230 ${522+t*190} 280 ${775-176*t} 530 ${465+t*45} S823 ${350-t*410} 1050 ${42+t*266}`
        return <g key={i}>
          <path d={path} strokeWidth={i%7 ? .45 : 1} opacity={i%7 ? .24 : .52} />
          <path className="signal" strokeDashoffset={i*74.173} d={path} strokeWidth={i%2 ? 1 : 1.8}
            style={{ animationDuration: (3 + i%6)*1.25+'s', animationDelay: -i*.879+'s' }} />
        </g>
      })}
    </g>
    <g fill="currentColor">
      {Array.from({ length: 170 }, (_,i) => <circle key={i} cx={(500 + 497*Math.sin(i*152.17)).toFixed(2)} cy={(350 + 340*Math.sin(i*169.725)).toFixed(2)}
        r={i%11 ? .64 : 1.44} opacity={(.23 + .2*Math.cos(i*18)).toFixed(2)} />)}
    </g>
  </svg>
}
