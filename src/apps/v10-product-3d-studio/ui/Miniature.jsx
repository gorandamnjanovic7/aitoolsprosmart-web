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
    <path d="M24.7 34Q24.7 27.7 31.8 27L44 25.8H56L68.2 27Q75.3 27.7 75.3 34V70Q75.3 75 70 75H30Q24.7 75 24.7 70Z" fill={p('glass')} stroke="#aa9173" strokeWidth=".5" />
    <rect x="28" y="29.5" width="44" height="41.2" rx="4" fill={p('ink')} stroke="#735533" strokeWidth=".65" />
    <rect x="30.4" y="32" width="39.2" height="35.6" rx="3.4" fill={p('smoke')} />
    <rect x="40.7" y="20.6" width="18.6" height="6.4" rx=".6" fill={p('gold')}/>
    <rect x="36.7" y="5.4" width="26.6" height="16.4" rx="1.2" fill={p('gold')}/>
    <rect x="36.7" y="6.6" width="26.6" height="13.3" rx=".9" fill={p('graphite')}/>
  </>
}

function Serum({ paint: p }) {
  return <>
    <path d="M43.8 20Q45.2 17 45 12C45 2 55 2 55 12Q54.8 17 56.2 20Z" fill={p('graphite')} stroke="#707174" strokeWidth=".38"/>
    <path d="M34 70V36Q34 30 41 29H59Q66 30 66 36V70Q66 75.6 50 75.6Q34 75.6 34 70" fill={p('ivory')}/>
    <rect x="39.6" y="19" width="20.8" height="11.2" rx="1.3" fill={p('gold')}/>
    <rect x="39.2" y="28.5" width="21.6" height="2" rx=".8" fill={p('gold')} />
  </>
}

function Can({ paint: p }) {
  return <>
    <path d="M35.6 8Q35.4 10 33.5 12Q32 13.5 32 16V68Q32 70 35 72L35.5 74Q50 77 64.5 74L65 72Q68 70 68 68V16Q68 13.5 66.5 12Q64.6 10 64.4 8Z" fill={p('steel')}/>
    <ellipse cx="50" cy="6.5" rx="15.3" ry="2.7" fill={p('rolled')} stroke="#e4e7e9" strokeWidth=".7"/>
  </>
}

function Box({ paint: p }) {
  return <>
    <path d="M20 10L63 13L80 8L38 5Z" fill="#666564" stroke="#999791" strokeWidth=".35"/>
    <path d="M63 13L80 8V68L63 75Z" fill={p('side')} />
    <path d="M20 10L63 13V75L20 71Z" fill={p('box')} stroke="#706c63" strokeWidth=".5" />
    <path d="M20 21.9L63 25L80 19.2V21.2L63 27L20 23.9Z" fill={p('gold')} />
  </>
}

function Card({ paint: p }) {
  return (
    <g transform="rotate(-14 50 40)">
      <rect x="11" y="17" width="78" height="49.5" rx="3.2" fill={p('gold')}/>
      <rect x="11" y="15.5" width="78" height="49.5" rx="3.2" fill={p('titanium')} stroke={p('gold')} strokeWidth=".66" />
      <rect x="20.5" y="34" width="14.2" height="10.7" rx="1.8" fill={p('chip')} stroke="#f9cd87" strokeWidth=".48"/>
    </g>
  )
}

function Champagne({ paint: p }) {
  return <>
    <path d="M44 6H56L57.5 22C63 28 65 34 65 42V71Q65 75 50 75Q35 75 35 71V42C35 34 37 28 42.5 22Z" fill="#173828" stroke="#5b886e" strokeWidth=".6"/>
    <path d="M44 6H56L57.4 21H42.6Z" fill={p('gold')}/>
    <rect x="37" y="42" width="26" height="18" rx="1.5" fill={p('ivory')} stroke={p('gold')} strokeWidth=".7"/>
    <path d="M41 49H59M44 54H56" stroke="#7a5e2c" strokeWidth="1" />
  </>
}

function Decanter({ paint: p }) {
  return <>
    <rect x="40" y="7" width="20" height="14" rx="2" fill={p('steel')} stroke="#fff" strokeWidth=".5"/>
    <rect x="44" y="21" width="12" height="8" fill={p('gold')}/>
    <path d="M27 33Q27 28 34 28H66Q73 28 73 33V69Q73 74 66 74H34Q27 74 27 69Z" fill={p('steel')} opacity=".35" stroke="#d8dfe8" strokeWidth=".8"/>
    <rect x="31" y="41" width="38" height="28" rx="3" fill="#b45a18" opacity=".88"/>
    <rect x="36" y="45" width="28" height="17" rx="2" fill="#15161a" stroke={p('gold')} strokeWidth=".8"/>
  </>
}

function CreamJar({ paint: p }) {
  return <>
    <rect x="23" y="34" width="54" height="38" rx="6" fill={p('ivory')} stroke="#b8ae9e" strokeWidth=".7"/>
    <rect x="21" y="20" width="58" height="14" rx="3.5" fill={p('gold')} stroke="#6c4a1c" strokeWidth=".5"/>
    <rect x="22" y="32.5" width="56" height="3" fill={p('graphite')}/>
    <path d="M35 51H65M41 57H59" stroke="#987236" strokeWidth="1.2"/>
  </>
}

function WatchBox({ paint: p }) {
  return <>
    <path d="M16 32L50 24L84 32V66L50 74L16 66Z" fill={p('graphite')} stroke="#55575d" strokeWidth=".6"/>
    <path d="M16 32L50 40L84 32L50 24Z" fill="#2d2f36" stroke={p('gold')} strokeWidth=".5"/>
    <path d="M16 46L50 54L84 46" stroke={p('gold')} strokeWidth="1.5" fill="none"/>
    <rect x="45.5" y="51" width="9" height="5" rx="1.2" fill={p('gold')}/>
  </>
}

function ArtBook({ paint: p }) {
  return <>
    <rect x="28" y="9" width="46" height="63" rx="2" fill={p('ivory')}/>
    <rect x="24" y="11" width="46" height="63" rx="2.2" fill={p('graphite')} stroke={p('gold')} strokeWidth=".75"/>
    <rect x="24" y="11" width="7" height="63" rx="1" fill="#0d0e11"/>
    <path d="M24 22H31M24 62H31" stroke={p('gold')} strokeWidth="1.2"/>
    <rect x="38" y="25" width="24" height="28" rx="1" stroke={p('gold')} strokeWidth=".75" fill="#22242a"/>
  </>
}

function ShoppingBag({ paint: p }) {
  return <>
    <path d="M38 25C38 11 62 11 62 25" stroke={p('gold')} strokeWidth="2.4" fill="none"/>
    <path d="M26 24H74L78 73H22Z" fill={p('graphite')} stroke="#5c5e66" strokeWidth=".7"/>
    <circle cx="38" cy="29" r="2" fill={p('gold')}/>
    <circle cx="62" cy="29" r="2" fill={p('gold')}/>
    <rect x="35" y="42" width="30" height="16" rx="1.5" stroke={p('gold')} strokeWidth=".75" fill="#17191e"/>
  </>
}

function Pouch({ paint: p }) {
  return <>
    <path d="M28 11H72L75 68Q75 74 50 74Q25 74 25 68Z" fill={p('graphite')} stroke="#5b5d64" strokeWidth=".7"/>
    <path d="M28 18H72" stroke={p('gold')} strokeWidth="1.3"/>
    <circle cx="50" cy="27" r="3" fill="#2f3138" stroke={p('gold')} strokeWidth=".6"/>
    <rect x="33" y="35" width="34" height="25" rx="2" fill={p('ivory')} stroke={p('gold')} strokeWidth=".6"/>
  </>
}

function Candle({ paint: p }) {
  return <>
    <rect x="27" y="24" width="46" height="49" rx="4" fill={p('graphite')} stroke="#585a62" strokeWidth=".7"/>
    <ellipse cx="50" cy="24" rx="23" ry="5" fill={p('ivory')} stroke={p('gold')} strokeWidth="1.1"/>
    <path d="M50 24V15" stroke="#2c241c" strokeWidth="1.5"/>
    <path d="M50 9Q53 13 50 16Q47 13 50 9Z" fill="#ffcf70"/>
    <rect x="34" y="40" width="32" height="18" rx="1.5" fill={p('ivory')} stroke={p('gold')} strokeWidth=".7"/>
  </>
}

function Smartphone({ paint: p }) {
  return <>
    <rect x="32" y="7" width="36" height="66" rx="6" fill={p('titanium')} stroke={p('gold')} strokeWidth=".9"/>
    <rect x="35" y="10" width="30" height="60" rx="4" fill="#0c101a"/>
    <rect x="44" y="12.5" width="12" height="2.6" rx="1.3" fill="#232732"/>
    <path d="M38 50L50 34L62 52Z" fill={p('gold')} opacity=".35"/>
  </>
}

function Laptop({ paint: p }) {
  return <>
    <rect x="21" y="14" width="58" height="39" rx="3" fill={p('titanium')} stroke={p('gold')} strokeWidth=".8"/>
    <rect x="24" y="17" width="52" height="33" rx="1.5" fill="#0d111c"/>
    <path d="M14 55H86L91 66H9Z" fill={p('steel')} stroke="#696e77" strokeWidth=".6"/>
    <rect x="39" y="59" width="22" height="4" rx="1" fill="#3a3d45"/>
  </>
}

const miniatures = {
  perfume: Perfume, serum: Serum, can: Can, box: Box, card: Card,
  champagne: Champagne, decanter: Decanter, creamjar: CreamJar, watchbox: WatchBox, artbook: ArtBook,
  shoppingbag: ShoppingBag, pouch: Pouch, candle: Candle, smartphone: Smartphone, laptop: Laptop,
}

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
        {bands(key+'graphite', graphite)}
        {bands(key+'ivory', ivory)}
        {bands(key+'steel', steel)}
        {bands(key+'titanium', ['#131518','#35383c','#575a5e','#303236','#17181b','#090a0d','#1c1e20'], slant)}
        {bands(key+'rolled', ['#989a9d','#dadde0','#61676b','#3c3d41'], vertical)}
        {bands(key+'box', ['#535458','#353639','#252628','#121315'], slant)}
        {bands(key+'side', ['#161617','#070708','#181819'])}
        {bands(key+'chip', ['#d4a258','#ffdda0','#ae8033','#ffdfa1'], slant)}
        {bands(key+'glass', ['#080807','#bb956a','#150f08','#816745','#140d06','#745431','#25190b','#f0d9aa','#080706'])}
        {bands(key+'ink', ['#262323','#070606','#332315','#0b0908','#332112'], slant)}
        {bands(key+'smoke', ['#363535','#191819','#090a0a','#231809'], slant)}
      </defs>
      <ellipse cx="50" cy="74.7" rx={id === 'card' || id === 'laptop' ? 43 : 34} ry="4.5" fill={paint('shadow')} />
      <Model paint={paint}/>
    </svg>
  )
}
