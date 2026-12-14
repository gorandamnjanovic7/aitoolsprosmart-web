export function interior() {
  const oak = Array.from({ length: 22 }, (_, i) => `<rect x="${i * 17}" width="16" height="708" fill="url(#oak)"/>`).join('')
  const shades = Array.from({ length: 13 }, (_, i) => `<ellipse cy="${i * 8}" rx="${40 + i * 8}" ry="17" fill="url(#brass)" stroke="#6e4227"/>`).join('')
  return `<defs>
    <linearGradient id="wall" x1="0" y1=".4" x2="1" y2=".15">
      <stop stop-color="#ffefd2"/><stop offset=".4" stop-color="#ddc29d"/><stop offset="1" stop-color="#a58c72"/>
    </linearGradient>
    <linearGradient id="oak">
      <stop stop-color="#41291d"/><stop offset=".14" stop-color="#be8550"/>
      <stop offset=".28" stop-color="#955e33"/><stop offset=".76" stop-color="#724124"/><stop offset="1" stop-color="#352218"/>
    </linearGradient>
    <linearGradient id="brass">
      <stop stop-color="#b77830"/><stop offset=".16" stop-color="#ffe8a6"/>
      <stop offset=".58" stop-color="#a4622d"/><stop offset="1" stop-color="#432719"/>
    </linearGradient>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#8eb6ba"/><stop offset=".47" stop-color="#ffebcc"/><stop offset=".65" stop-color="#c8ded0"/><stop offset="1" stop-color="#477a79"/>
    </linearGradient>
    <linearGradient id="linen" x1=".35" y1="0" x2=".4" y2="1">
      <stop stop-color="#fff8e9"/><stop offset=".08" stop-color="#eddbc4"/>
      <stop offset=".77" stop-color="#d1b69a"/><stop offset="1" stop-color="#89705d"/>
    </linearGradient>
    <linearGradient id="clay" x1=".2" y1="0" x2=".9" y2=".2">
      <stop stop-color="#e69a61"/><stop offset=".25" stop-color="#c26236"/><stop offset="1" stop-color="#672d1f"/>
    </linearGradient>
    <linearGradient id="sea" x1=".1" y1="0" x2=".8" y2=".4">
      <stop stop-color="#618078"/><stop offset=".4" stop-color="#284940"/><stop offset="1" stop-color="#142821"/>
    </linearGradient>
    <pattern id="weave" width="6" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 0L6 4M0 4L6 0" stroke="#613b1e" stroke-opacity=".4" fill="none"/>
    </pattern>
    <clipPath id="arch"><path d="M56 714V248a209 209 0 01418 0v466Z"/></clipPath>
    <g id="seat">
      <rect x="17" width="278" height="201" rx="27" fill="url(#linen)" stroke="#9a7f63"/>
      <rect x="24" y="7" width="264" height="192" rx="23" fill="url(#weave)" stroke="#fff7ec" opacity=".36"/>
      <rect y="148" width="312" height="82" rx="23" fill="url(#linen)" stroke="#917760"/>
      <path d="M7 167H306" stroke="#bba38c" fill="none"/>
      <rect y="149" width="310" height="81" rx="23" fill="url(#weave)" opacity=".4"/>
    </g>
    <g id="pillow">
      <path d="M-70-70Q0-58 70-70Q62-6 72 70Q0 63-70 70Q-61 0-70-70Z"/>
      <path d="M-70-70Q0-58 70-70Q62-6 72 70Q0 63-70 70Q-61 0-70-70Z" fill="url(#weave)" stroke="#451c0e" opacity=".62"/>
      <path d="M-64-63l24 35-18-35M65-63L33-39 58-64M-65 64L-41 36-50 64" fill="#281b15" opacity=".19"/>
    </g>
  </defs>
  <rect width="1600" height="900" fill="url(#wall)"/>
  <g transform="translate(1230)" fill="#1a1616"><rect width="370" height="708"/>${oak}</g>
  <path d="M0 708H1600V900H0Z" fill="#ac8463"/>
  <path d="M40 708H456L1220 900H46Z" fill="#f5d7ae"/>
  <path d="M56 703V248a209 209 0 01418 0v455" stroke="#826042" stroke-width="31"/>
  <g clip-path="url(#arch)">
    <rect width="500" height="720" fill="url(#sky)"/>
    <circle cx="202" cy="282" r="42" fill="#fff9d8"/>
    <path d="M0 345L130 294 210 343 350 282 470 307 510 380H0" fill="#c9b69a"/>
    <path d="M0 302L87 317 204 371 283 358 402 315 503 292V373H0" fill="#80918a"/>
    <path d="M0 314L71 382 161 411 336 382 506 306V430H0" fill="#465f56"/>
    <path d="M0 415H494V520H0Z" fill="#83aaa3"/>
    <path d="M0 424h333m-197 12h109m-25 12h65m-128 8h74m-76 9h171m-199 10h107m57 7h51" stroke="#f0dcaf" stroke-width="3"/>
    <path d="M22 493H536V718H0Z" fill="#bda383"/>
    <path d="M265 0V720M0 248H500" stroke="#382e24" stroke-width="10"/>
    <path d="M271 0V720M0 254H500" stroke="#ffe4b8" stroke-width="2"/>
  </g>
  <path d="M491 260L1053 705H819L491 439Z" fill="#fff6d9" opacity=".29"/>
  <rect x="689" y="114" width="365" height="302" fill="#492d1f" filter="url(#soft)" opacity=".35"/>
  <rect x="674" y="100" width="365" height="302" fill="#efe2cc" stroke="#53351d" stroke-width="9"/>
  <path d="M716 357V250a98 98 0 01196 0v107Z" fill="#264d45"/>
  <circle cx="916" cy="218" r="81" fill="#c56334"/><path d="M998 356H716Q752 211 998 289Z" fill="#deae78"/>
  <path d="M738 153L975 349" stroke="#2d231c" stroke-width="4"/>
  <path d="M1315 0V185" stroke="#362519" stroke-width="4"/>
  <g transform="translate(1315 183)">${shades}<ellipse cy="102" rx="126" ry="14" fill="#fff1b1"/></g>
  <ellipse cx="1315" cy="303" rx="128" ry="22" fill="#ffcf71" filter="url(#soft)" opacity=".6"/>
  <path d="M340 693H1359L1620 900H-38Z" fill="#ddcbb0"/>
  <path d="M340 693H1359L1620 900H-38Z" fill="url(#weave)" opacity=".78"/>
  <ellipse cx="852" cy="755" rx="632" ry="48" fill="#30241c" filter="url(#soft)" opacity=".65"/>
  <rect x="347" y="507" width="1025" height="244" rx="28" fill="#6b5039"/>
  <rect x="331" y="615" width="1055" height="124" rx="21" fill="url(#linen)"/>
  <g transform="translate(393 456)">
    <use href="#seat"/><use href="#seat" x="312"/><use href="#seat" x="624"/>
    <use href="#pillow" transform="translate(139 90) rotate(-13)" fill="url(#clay)"/>
    <use href="#pillow" transform="translate(268 106) rotate(8) scale(.81)" fill="url(#sea)"/>
    <use href="#pillow" transform="translate(827 90) rotate(12)" fill="url(#sea)"/>
  </g>
  <rect x="315" y="550" width="110" height="189" rx="30" fill="url(#linen)"/>
  <rect x="1304" y="550" width="110" height="189" rx="30" fill="url(#linen)"/>
  <ellipse cx="777" cy="823" rx="295" ry="40" fill="#33251c" opacity=".53" filter="url(#soft)"/>
  <path d="M603 720H900V823Q751 857 603 823Z" fill="#2b1d17"/>
  <ellipse cx="750" cy="752" rx="303" ry="52" fill="#473125"/>
  <ellipse cx="750" cy="732" rx="303" ry="52" fill="#825438" stroke="#b57b4f" stroke-width="3"/>
  <path d="M785 714L906 697 971 719 856 738Z" fill="#f6e6d3" stroke="#412d19" stroke-width="7"/>
  <path d="M783 706L906 686 971 709 856 729Z" fill="#1d3633"/>
  <ellipse cx="675" cy="733" rx="87" ry="13" fill="#302218" opacity=".5"/>
  <path d="M616 608H680L675 635C724 651 720 708 687 730Q650 740 609 730C571 704 578 651 621 635Z" fill="url(#clay)"/>
  <ellipse cx="648" cy="608" rx="32" ry="4" fill="#56271d"/>
  <path d="M648 609Q643 549 550 487M652 608Q674 519 664 478M648 594L584 551" fill="none" stroke="#4f4730" stroke-width="3"/>
  <path d="M559 494Q519 489 508 452Q555 457 559 494M606 536Q579 496 595 469Q622 498 606 536M664 494Q642 461 670 431Q682 464 664 494M664 540Q678 496 720 494Q711 523 664 540M611 570Q561 569 548 541Q597 535 611 570" fill="#405234"/>
  `
}
