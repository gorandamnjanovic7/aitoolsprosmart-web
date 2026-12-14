export function packaging() {
  const ribs = Array.from({ length: 31 }, (_, i) =>
    `<path d="M${960 + i * 5} 152v116" stroke="#351f11" stroke-width="2" opacity=".64"/>`).join('')
  const foil = Array.from({ length: 31 }, (_, i) =>
    `<path d="M-90 ${205 + i * 13}C100 ${-100 + i * 18} 176 ${446 + i * 4} 443 ${i * 18}"/>`).join('')
  return `<defs>
    <linearGradient id="paper" x1=".1" y1="0" x2=".85" y2="1">
      <stop stop-color="#c4a588"/><stop offset=".48" stop-color="#f5debc"/><stop offset="1" stop-color="#a47c61"/>
    </linearGradient>
    <linearGradient id="carton" x2=".97" y2=".22">
      <stop stop-color="#062323"/><stop offset=".63" stop-color="#14433e"/><stop offset="1" stop-color="#326257"/>
    </linearGradient>
    <linearGradient id="metal">
      <stop stop-color="#76421c"/><stop offset=".1" stop-color="#ebc371"/>
      <stop offset=".23" stop-color="#926332"/><stop offset=".51" stop-color="#ffe9a9"/>
      <stop offset=".64" stop-color="#ffffdb"/><stop offset=".84" stop-color="#dba860"/><stop offset="1" stop-color="#875024"/>
    </linearGradient>
    <linearGradient id="crystal">
      <stop stop-color="#312010"/><stop offset=".025" stop-color="#fff3d4"/>
      <stop offset=".07" stop-color="#9e7552"/><stop offset=".14" stop-color="#fff7e3"/>
      <stop offset=".35" stop-color="#ddbc85"/><stop offset=".78" stop-color="#ffebbf"/>
      <stop offset=".96" stop-color="#fff8e4"/><stop offset="1" stop-color="#512d19"/>
    </linearGradient>
    <linearGradient id="amber" x1="0" y1=".42" x2="1" y2=".63">
      <stop stop-color="#48230d"/><stop offset=".07" stop-color="#96551b"/><stop offset=".19" stop-color="#69320b"/>
      <stop offset=".56" stop-color="#dc7712"/><stop offset=".82" stop-color="#ffc762"/><stop offset="1" stop-color="#713b15"/>
    </linearGradient>
    <clipPath id="face"><rect width="342" height="602"/></clipPath>
    <g id="engraving" clip-path="url(#face)" fill="none" stroke="url(#metal)" stroke-width="1.8">${foil}</g>
  </defs>
  <rect width="1600" height="900" fill="url(#paper)"/>
  <g filter="url(#soft)" fill="#463526" opacity=".34">
    <path d="M0 0h395L0 574ZM533 0h89L0 832V728ZM1600 320V900H706Z"/>
    <path d="M1580-60Q1370 241 1280 633M1439 156Q1290 89 1280-32Q1418-24 1439 156M1386 233Q1104 164 1140 37Q1332 60 1386 233M1377 255Q1407 125 1604 112Q1577 274 1377 255M1340 367Q1450 265 1635 268Q1503 401 1340 367" stroke="#564737" stroke-width="13"/>
  </g>
  <path d="M-56 809L819 582 1622 688V915H-56Z" fill="#ead0af"/>
  <path d="M-30 794L629 883 1620 737V923H0Z" fill="#ba9375"/>
  <path d="M629 883L1620 737V923H629Z" fill="#957057"/>
  <path d="M0 813L604 682 1178 721 760 796Z" fill="#35271d" filter="url(#soft)" opacity=".52"/>
  <ellipse cx="665" cy="728" rx="335" ry="20" fill="#271e17" filter="url(#soft)"/>
  <path d="M417 155L502 122V724L417 710Z" fill="#071d1c"/>
  <path d="M435 174L483 155V694L435 686Z" fill="none" stroke="#a78a51"/>
  <g transform="translate(502 122)">
    <rect width="342" height="602" fill="url(#carton)"/>
    <use href="#engraving"/>
    <use href="#engraving" transform="translate(342 602) rotate(180)" opacity=".48"/>
    <rect x="15" y="15" width="312" height="572" fill="none" stroke="url(#metal)" stroke-width="2"/>
    <rect x="49" y="241" width="244" height="119" fill="#10302b" stroke="url(#metal)"/>
    <g text-anchor="middle" fill="#f2d49a">
      <text x="171" y="296" font-size="19" font-family="Georgia,serif" letter-spacing="2.5">EAU DE PARFUM</text>
      <text x="171" y="326" font-size="12" letter-spacing="4">100 ML</text>
    </g>
  </g>
  <ellipse cx="999" cy="766" rx="262" ry="28" fill="#3b2416" filter="url(#soft)" opacity=".72"/>
  <rect x="954" y="147" width="162" height="126" rx="9" fill="url(#metal)" stroke="#ae7741" stroke-width="2"/>
  ${ribs}
  <rect x="979" y="273" width="112" height="50" rx="3" fill="url(#metal)"/>
  <path d="M979 282H1091M979 298H1091M957 267H1114" stroke="#533013" stroke-width="3"/>
  <path d="M970 311H1100Q1100 337 1145 342Q1237 352 1237 425V728Q1237 766 1198 766H874Q833 766 833 728V425Q833 352 925 342Q970 337 970 311Z" fill="url(#crystal)" stroke="#6b4026" stroke-width="3"/>
  <rect x="852" y="384" width="366" height="342" rx="28" fill="url(#amber)" stroke="#824419" stroke-width="3"/>
  <rect x="860" y="391" width="350" height="325" rx="22" fill="none" stroke="#ffc874" stroke-width="5" opacity=".6"/>
  <path d="M846 685V422Q846 359 941 352M1226 698V414Q1226 365 1176 362" fill="none" stroke="#fffbe7" stroke-width="6" opacity=".8"/>
  <path d="M872 749H1203L1170 732H901Z" fill="#945422"/>
  <path d="M868 753H1200M891 728H1170" stroke="#fff8c3" stroke-width="4"/>
  <rect x="899" y="455" width="272" height="175" fill="#f2dfbc" stroke="#704321" stroke-width="2"/>
  <rect x="906" y="462" width="258" height="161" fill="none" stroke="#b48a54" stroke-width="2"/>
  <g fill="#2d3024" text-anchor="middle">
    <text x="1035" y="516" font-family="Georgia,serif" font-size="21" letter-spacing="2.4">EAU DE PARFUM</text>
    <path d="M973 543H1097" stroke="#b48a54" stroke-width="1.5"/>
    <text x="1035" y="582" font-size="12" letter-spacing="4">100 ML</text>
  </g>
  <path d="M1186 387L1199 389V713L1185 725ZM876 401L889 389V696L875 683Z" fill="#fffae6" opacity=".27"/>`
}
