import React, { useId } from 'react'

const gold = ['#5a3714', '#ffda91', '#fff7da', '#d5a857', '#916026', '#f5ca7a', '#fff1c0', '#76501f']
const graphite = ['#65666a', '#16171a', '#3f4044', '#6f7074', '#2d2e31', '#131416', '#070809', '#0e0e10', '#393939']
const steel = ['#595d63', '#a5aab0', '#e9edf0', '#ffffff', '#e6e9ed', '#c2c6cc', '#989da3', '#686d75', '#555961', '#a7acb3']
const ivory = ['#827b70', '#c2b9aa', '#fff9e9', '#fffcf4', '#f1ebde', '#ddd6c9', '#bcb3a5', '#a29784', '#d6cbb8']

function bands(id, colors, direction = {}) {
  return (
    <linearGradient id={id} {...direction}>
      {colors.map((color, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />)}
    </linearGradient>
  )
}

function Perfume({ paint: p }) {
  return <>
    <path d="M24.7 34Q24.7 27.7 31.8 27L44 25.8H56L68.2 27Q75.3 27.7 75.3 34V70Q75.3 75 70 75H30Q24.7 75 24.7 70Z"
      fill={p('glass')} stroke="#aa9173" strokeWidth=".5" />
    <rect x="28" y="29.5" width="44" height="41.2" rx="4" fill={p('ink')} stroke="#735533" strokeWidth=".65" />
    <rect x="30.4" y="32" width="39.2" height="35.6" rx="3.4" fill={p('smoke')} />
    <path d="M27 65V34Q27 29 32 28.8L41 28" stroke="#f6e0c4" strokeWidth="1" fill="none" opacity=".75"/>
    <path d="M31 33Q31 31 34 31H65Q69 31 69 34" stroke="#baa383" strokeWidth=".65" fill="none" opacity=".7" />
    <path d="M73 69V34Q73 30 70 29" stroke="#fff4d6" strokeWidth="1" fill="none" opacity=".75"/>
    <path d="M31 65V35L33 33V64L31 66Z" fill="#fff4d9" opacity=".1"/>
    {Array.from({length: 7}, (_, i) => (
      <path key={i} d={`M27.5 ${51+i*2.3} C40 ${69-i*.8} 58 ${41+i*3.2} 72.5 ${42+i*2.3}`}
        fill="none" stroke={p('gold')} strokeWidth=".64" />
    ))}
    <path d="M25.4 70Q25.8 72 30 72H70Q74.2 72 74.6 70" stroke={p('gold')} strokeWidth="1" fill="none"/>
    <path d="M29 73.6H71" stroke="#dda958" strokeWidth=".45" opacity=".85"/>
    <ellipse cx="50" cy="27.5" rx="13" ry="1.8" fill="#130f0d"/>
    <rect x="40.7" y="20.6" width="18.6" height="6.4" rx=".6" fill={p('gold')}/>
    <rect x="39.2" y="25.5" width="21.6" height="2.2" rx=".8" fill={p('gold')} stroke="#452808" strokeWidth=".5"/>
    <rect x="36.7" y="5.4" width="26.6" height="16.4" rx="1.2" fill={p('gold')}/>
    <rect x="36.7" y="6.6" width="26.6" height="13.3" rx=".9" fill={p('graphite')}/>
    {Array.from({length: 20}, (_, i) => (
      <path key={i} d={`M${37.6+i*1.3} 7.5v11.9`} stroke="#070708" strokeWidth=".63" />
    ))}
    <ellipse cx="50" cy="5.6" rx="12.9" ry="1.35" stroke={p('gold')} strokeWidth=".45" fill="#343434"/>
    <path d="M37.5 20H62.5" fill="none" stroke="#ffefbd" strokeWidth=".5"/>
  </>
}

function Serum({ paint: p }) {
  return <>
    <path d="M43.8 20Q45.2 17 45 12C45 2 55 2 55 12Q54.8 17 56.2 20Z"
      fill={p('graphite')} stroke="#707174" strokeWidth=".38"/>
    <path d="M46.3 16Q46.2 7.8 49.2 7" fill="none" stroke="#fff" opacity=".5" strokeWidth=".7"/>
    <path d="M34 70V36Q34 30 41 29H59Q66 30 66 36V70Q66 75.6 50 75.6Q34 75.6 34 70" fill={p('ivory')}/>
    <path d="M34 38Q34 30 42 29H58Q66 30 66 38Q61 35 50 35Q39 35 34 38" fill={p('shoulder')}/>
    <path d="M35 70Q50 74 65 70" stroke="#73634d" strokeWidth=".55" opacity=".65" fill="none"/>
    <path d="M38 39V68" stroke="#fff" strokeWidth="1.45" opacity=".5"/>
    <ellipse cx="50" cy="30" rx="11.6" ry="1.9" opacity=".5" fill="#463016" />
    <rect x="39.6" y="19" width="20.8" height="11.2" rx="1.3" fill={p('gold')}/>
    <ellipse cx="50" cy="19.6" rx="10.2" ry="1.1" fill={p('gold')}/>
    <rect x="39.2" y="28.5" width="21.6" height="2" rx=".8" fill={p('gold')} stroke="#9a6926" strokeWidth=".45"/>
    <path d="M40 21H60" stroke="#fff5d3" opacity=".75" strokeWidth=".65"/>
  </>
}

function Can({ paint: p }) {
  return <>
    <path d="M35.6 8Q35.4 10 33.5 12Q32 13.5 32 16V68Q32 70 35 72L35.5 74Q50 77 64.5 74L65 72Q68 70 68 68V16Q68 13.5 66.5 12Q64.6 10 64.4 8Z"
      fill={p('steel')}/>
    <path d="M32 16Q50 18 68 16Q68 13 66.5 12Q65 10 64.5 8H35.5Q35 10 33.5 12Q32 13 32 16" fill={p('shoulder')}/>
    <path d="M32 67.5Q50 71.5 68 67.5Q68 69.5 64.5 72Q50 75 35.5 72Q32 69.5 32 67.5" fill={p('rolled')} />
    <path d="M35.4 73.4Q50 76.8 64.6 73.4" fill="none" stroke={p('steel')} strokeWidth="1.6"/>
    <path d="M35 6.5V8.6C35 12 65 12 65 8.6V6.5" fill={p('steel')} stroke="#646a71" strokeWidth=".35"/>
    <ellipse cx="50" cy="6.5" rx="15.3" ry="2.7" fill={p('rolled')} stroke="#e4e7e9" strokeWidth=".7"/>
    <ellipse cx="50" cy="6.6" rx="13.6" ry="1.9" fill="#a6a9af" stroke="#606164" strokeWidth=".44"/>
    <ellipse cx="49" cy="6.4" rx="4.4" ry=".72" fill="#6a6e73" stroke="#f1f2f3" strokeWidth=".7"/>
    <path d="M34 15.8V67" stroke="#e2e4e7" strokeWidth=".65" opacity=".5"/>
  </>
}

function Box({ paint: p }) {
  return <>
    <path d="M20 10L63 13L80 8L38 5Z" fill="#666564" stroke="#999791" strokeWidth=".35"/>
    <path d="M63 13L80 8V68L63 75Z" fill={p('side')} />
    <path d="M20 10L63 13V75L20 71Z" fill={p('box')} stroke="#706c63" strokeWidth=".5" />
    <path d="M20.6 10.8L62.5 13.7V24.3L20.6 21.3Z" fill="white" opacity=".055"/>
    <path d="M20 21.9L63 25L80 19.2V21.2L63 27L20 23.9Z" fill={p('gold')} />
    <path d="M20 24.1L63 27.3L80 21.5" stroke="#090907" fill="none" strokeWidth=".9"/>
    <path d="M20 68.6L63 72.5L80 65.6" stroke={p('gold')} strokeWidth=".82" fill="none"/>
    <path d="M62.7 28V71" stroke="#a39578" strokeWidth=".58" opacity=".75"/>
    <path d="M21 25V67" stroke="#81796d" strokeWidth=".48" opacity=".48"/>
    <path d="M80 22V65" stroke="#78705e" strokeWidth=".6" opacity=".6"/>
  </>
}

function Card({ paint: p }) {
  return (
    <g transform="rotate(-14 50 40)">
      <rect x="11" y="17" width="78" height="49.5" rx="3.2" fill={p('gold')}/>
      <rect x="11" y="15.5" width="78" height="49.5" rx="3.2" fill={p('titanium')} stroke={p('gold')} strokeWidth=".66" />
      <path d="M14 16.7H86M12.1 19V62" stroke="#e8e4d9" strokeWidth=".42" opacity=".45"/>
      <rect x="20.5" y="34" width="14.2" height="10.7" rx="1.8" fill={p('chip')} stroke="#f9cd87" strokeWidth=".48"/>
      <path d="M25 34V44.7M30.2 34V44.7M20.5 37.5H25M20.5 41H25M30.2 37.5H34.7M30.2 41H34.7M25 36.6H30.2M25 42H30.2"
        stroke="#6c4a21" strokeWidth=".62" fill="none"/>
    </g>
  )
}

const miniatures = { perfume: Perfume, serum: Serum, can: Can, box: Box, card: Card }

export default function Miniature({ id }) {
  const key = 'mini' + useId().replace(/[^a-z\d]/gi, '')
  const paint = name => 'url(#' + key + name + ')'
  const Model = miniatures[id]
  if (!Model) return null
  const vertical = { x2: 0, y2: 1 }
  const slant = { x2: .84, y2: .64 }
  return (
    <svg aria-hidden="true" viewBox="0 0 100 80" width="100%" height="100%" fill="none">
      <defs>
        <radialGradient id={key+'shadow'}>
          <stop stopColor="#000" stopOpacity=".92"/>
          <stop offset="1" stopColor="#000" stopOpacity="0"/>
        </radialGradient>
        {bands(key+'gold', gold)}
        {id === 'perfume' && <>
          {bands(key+'glass', ['#080807','#bb956a','#150f08','#816745','#140d06','#745431','#25190b','#f0d9aa','#080706'])}
          {bands(key+'ink', ['#262323','#070606','#332315','#0b0908','#332112'], slant)}
          {bands(key+'smoke', ['#363535','#191819','#090a0a','#231809'], slant)}
        </>}
        {(id === 'perfume' || id === 'serum') && bands(key+'graphite', graphite)}
        {id === 'serum' && bands(key+'ivory', ivory)}
        {(id === 'serum' || id === 'can') && (
          <linearGradient id={key+'shoulder'} {...vertical}>
            <stop stopColor="#0c0d0f" stopOpacity=".62"/>
            <stop offset=".54" stopColor="#faf7f2" stopOpacity=".45"/>
            <stop offset="1" stopColor="#dadae2" stopOpacity="0"/>
          </linearGradient>
        )}
        {id === 'can' && <>
          {bands(key+'steel', steel)}
          {bands(key+'rolled', ['#989a9d','#dadde0','#61676b','#3c3d41'], vertical)}
        </>}
        {id === 'box' && <>
          {bands(key+'box', ['#535458','#353639','#252628','#121315'], slant)}
          {bands(key+'side', ['#161617','#070708','#181819'])}
        </>}
        {id === 'card' && <>
          {bands(key+'titanium', ['#131518','#35383c','#575a5e','#303236','#17181b','#090a0d','#1c1e20'], slant)}
          {bands(key+'chip', ['#d4a258','#ffdda0','#ae8033','#ffdfa1'], slant)}
        </>}
      </defs>
      <ellipse cx="50" cy="74.7" rx={id === 'card' ? 43 : 34} ry="4.5" fill={paint('shadow')} />
      <Model paint={paint}/>
    </svg>
  )
}
