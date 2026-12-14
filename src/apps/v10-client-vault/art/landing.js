// Rotate each beveled sheet before projecting it onto the same sloping plane.
function sculpture() {
  return Array.from({ length: 27 }, (_, index) => {
    const angle = index * 4 - 16
    const lateral = Math.round(42 * Math.sin(index * Math.PI / 13))
    return `<g transform="translate(${lateral} ${660 - index * 17}) scale(1 .37)">
      <g transform="translate(0 31) rotate(${angle})">
        <use href="#sheet" fill="#180f09" stroke="#090d0e" stroke-width="7"/>
        <use href="#sheet" fill="url(#rim)" stroke="url(#gold)" stroke-width="2"/>
      </g>
      <g transform="rotate(${angle})">
        <use href="#sheet" fill="url(#gold)" stroke="#fff6d1" stroke-width="2"/>
        <use href="#sheet" transform="scale(.985)" fill="url(#glass)" stroke="#362410" stroke-width="2"/>
        <use href="#sheet" transform="scale(.963)" fill="none" stroke="#ecd6a1" opacity=".65"/>
      </g>
    </g>`
  }).join('')
}

const page = `
  <g fill="#fff8e9">
    <path d="M86 116H1514 M86 793H1514" stroke="#fbebd0" opacity=".25"/>
    <text x="86" y="73" font-size="19" font-weight="bold" letter-spacing="4">DESIGN STUDIO</text>
    <g font-size="19" text-anchor="middle">
      <text x="630" y="73">Projects</text><text x="775" y="73">Approach</text><text x="915" y="73">Journal</text>
      <rect x="1322" y="36" width="192" height="57" rx="29" fill="none" stroke="#fbe1b3"/>
      <text x="1403" y="72">Get in touch</text>
    </g>
    <path d="M1463 71l14-14m-14 0h14v14" fill="none" stroke="#fff8e9" stroke-width="2"/>
    <path d="M89 227h50" stroke="#e8be85" stroke-width="2"/>
    <text x="156" y="232" font-size="16" letter-spacing="3.7" fill="#e8be85">DIGITAL EXPERIENCES</text>
    <text x="81" y="372" font-family="Georgia,serif" font-size="118" letter-spacing="-5">Form meets</text>
    <text x="81" y="484" font-family="Georgia,serif" font-size="124" font-style="italic" letter-spacing="-5" fill="#f3d39c">feeling.</text>
    <g font-size="24" fill="#bbcbc9">
      <text x="91" y="558">We design digital spaces for people who care</text>
      <text x="91" y="594">about the details.</text>
    </g>
    <rect x="89" y="654" width="250" height="70" rx="35" fill="#f4dbac"/>
    <text x="124" y="697" font-size="20" fill="#142428">Explore projects</text>
    <path d="M282 689h25l-10-10m10 10-10 10" fill="none" stroke="#142428" stroke-width="2"/>
    <text x="89" y="852" font-size="17" letter-spacing="3">01</text>
    <path d="M141 845H331" stroke="#566968" stroke-width="2"/><path d="M141 845H196" stroke="#edcd96" stroke-width="3"/>
    <text x="356" y="852" font-size="17" letter-spacing="3" fill="#b7c9c6">04</text>
    <text x="1514" y="852" text-anchor="end" font-size="15" letter-spacing="3.2" fill="#b7c9c6">OBJECT STUDIES    /    GLASS</text>
  </g>`

export function landing(poster = false) {
  const center = poster ? 806 : 1115
  return `<defs>
    <radialGradient id="studio" cx="${poster ? 55 : 73}%" cy="44%" r="68%">
      <stop stop-color="#407b78"/><stop offset=".44" stop-color="#133d40"/>
      <stop offset=".83" stop-color="#091d23"/><stop offset="1" stop-color="#091417"/>
    </radialGradient>
    <linearGradient id="gold" x2=".96" y2=".23">
      <stop stop-color="#b87532"/><stop offset=".22" stop-color="#fff0bd"/>
      <stop offset=".42" stop-color="#bf7c3e"/><stop offset=".64" stop-color="#ffedc8"/>
      <stop offset=".77" stop-color="#ffdd98"/><stop offset="1" stop-color="#a56531"/>
    </linearGradient>
    <linearGradient id="rim">
      <stop stop-color="#825126"/><stop offset=".13" stop-color="#f3ce88"/>
      <stop offset=".32" stop-color="#ac7946"/><stop offset=".48" stop-color="#fff4ca"/>
      <stop offset=".51" stop-color="#a46834"/><stop offset=".9" stop-color="#3f2c1e"/>
      <stop offset="1" stop-color="#f0c57e"/>
    </linearGradient>
    <linearGradient id="glass" x1=".15" y1="0" x2=".94" y2="1">
      <stop stop-color="#163c3c"/><stop offset=".21" stop-color="#0b2429"/>
      <stop offset=".37" stop-color="#25585a"/><stop offset=".41" stop-color="#357979"/>
      <stop offset=".72" stop-color="#0e373c"/><stop offset=".98" stop-color="#071723"/>
    </linearGradient>
    <rect id="sheet" x="-260" y="-233" width="520" height="466" rx="45"/>
  </defs>
  <rect width="1600" height="900" fill="url(#studio)"/>
  <g transform="translate(${center} 0) ${poster ? 'translate(0 -106) scale(1.25)' : ''}">
    <ellipse cy="751" rx="360" ry="37" fill="#000f11" filter="url(#soft)"/>
    ${sculpture()}
  </g>
  ${poster ? '' : page}`
}
