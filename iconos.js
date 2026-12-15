// Iconos propios (estilo táctico) que sustituyen a los emojis en todo el juego.
// Un observador cambia automáticamente cualquier emoji que aparezca en pantalla por su icono dibujado.
const GLY=(()=>{
 const S=(d,x='')=>`<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${x}>${d}</svg>`;
 const F=(d,c)=>`<svg class="gi" viewBox="0 0 24 24" fill="${c}" stroke="#0006" stroke-width="1">${d}</svg>`;
 const fig=(extra,head='<circle cx="12" cy="5" r="2.4"/>')=>S(head+extra);
 const G={
  mira:S('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  visor:S('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5"/>'),
  silen:S('<rect x="3" y="9" width="13" height="6" rx="1.5"/><path d="M16 11h5M16 13h5M6 9v6M9 9v6M12 9v6"/><path d="M3 20L21 4" stroke="#e25555"/>'),
  boca:S('<rect x="2.5" y="9.5" width="12" height="5" rx="1"/><path d="M14.5 12H20M19 8l3-2M19 16l3 2"/>'),
  regla:S('<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v4M10 8v3M14 8v4M18 8v3"/>'),
  mano:S('<path d="M7 12V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V5.5a1.5 1.5 0 013 0V13l2-2a1.6 1.6 0 012.3 2.2L17 18a5 5 0 01-4 2H11a5 5 0 01-4-2l-3-4a1.5 1.5 0 012.4-1.8L7 14z"/>'),
  carg:S('<path d="M8 3h8v14l-1.5 4H8z"/><path d="M8 8h8M8 12h8"/>'),
  culata:S('<path d="M3 8h10l3 2h5v6h-5l-2 4H7l2-8H3z"/>'),
  agarre:S('<path d="M8 4h6l2 4-1 6-3 7H8l1-8-3-3z"/><path d="M9 9h4"/>'),
  puno:S('<path d="M7 11V8a1.5 1.5 0 013 0v-1a1.5 1.5 0 013 0v1a1.5 1.5 0 013 0v4a6 6 0 01-6 6H11a4 4 0 01-4-4z"/>'),
  boom:S('<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z" fill="#f2a22e33"/>'),
  rayo:S('<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="#ffd23c55"/>'),
  escudo:S('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M12 6v12"/>'),
  chaleco:S('<path d="M8 3l-4 4v14h16V7l-4-4-2 3h-4z"/><path d="M12 6v15"/>'),
  pistola:S('<path d="M2 8h15l2 2h3v3h-6l-1 1v5h-4v-5H8l-2-2H2z"/>'),
  candado:S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  prohibido:S('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'),
  mas:S('<path d="M12 5v14M5 12h14"/>'),menos:S('<path d="M5 12h14"/>'),
  ok:S('<path d="M4 12.5l5 5L20 6.5"/>'),cruz:S('<path d="M6 6l12 12M18 6L6 18"/>'),
  der:S('<path d="M4 12h15M13 6l6 6-6 6"/>'),izq:S('<path d="M9 7L4 12l5 5M4 12h11a5 5 0 010 10"/>'),arriba:S('<path d="M12 20V5M6 11l6-6 6 6"/>'),abajo:S('<path d="M12 4v15M6 13l6 6 6-6"/>'),
  correr:S('<circle cx="14" cy="4.5" r="2.2"/><path d="M12 8l-3 4 3 2 1 6M12 8l4 3h3M9 12l-4 1M13 14l3 2"/>'),
  trepar:S('<circle cx="13" cy="4.5" r="2.2"/><path d="M13 8v6l-3 6M13 14l4 6M7 4v16M17 4v8M7 9h6"/>'),
  recarga:S('<path d="M20 12a8 8 0 01-14 5M4 12a8 8 0 0114-5"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
  cama:S('<path d="M3 18V7M3 14h18v4M3 14V11h8a3 3 0 013 3"/><circle cx="7" cy="9" r="1.6"/>'),
  bomba:S('<circle cx="11" cy="14" r="7"/><path d="M15.5 8.5L18 6M18 6l2-.5M18 6l.5-2"/>'),
  antena:S('<path d="M12 12v9M8 21h8"/><circle cx="12" cy="10" r="2"/><path d="M7.5 5.5a6.5 6.5 0 000 9M16.5 5.5a6.5 6.5 0 010 9"/>'),
  senal:S('<path d="M4 20v-4M9 20v-8M14 20V8M19 20V4"/>'),
  palma:S('<path d="M12 21c0-6 1-9 1-12M13 9c3-5 7-3 8-1-3-1-5 0-8 1M13 9c-1-5-6-6-9-4 3 0 6 1 9 4M13 9c4-1 6 2 6 5-1-3-3-4-6-5M13 9c-4 0-6 3-6 6 1-3 3-5 6-6"/>'),
  arbol:S('<path d="M12 21v-6"/><circle cx="12" cy="9" r="6"/>'),
  hoja:S('<path d="M5 19C5 9 10 4 20 4c0 10-5 15-15 15zM5 19l8-8"/>'),
  cactus:S('<path d="M12 21V5a2 2 0 014 0v14M12 12H8a2 2 0 01-2-2V8M12 16h5a2 2 0 002-2v-3M8 21h8"/>'),
  trigo:S('<path d="M12 21V8M12 8c-3-1-4-4-4-6 3 1 4 3 4 6zM12 8c3-1 4-4 4-6-3 1-4 3-4 6zM12 13c-3-1-4-3-4-5M12 13c3-1 4-3 4-5"/>'),
  brote:S('<path d="M12 21V11M12 11c0-4-3-6-7-6 0 4 3 6 7 6zM12 13c0-3 3-5 7-5 0 4-3 6-7 6z"/>'),
  pin:S('<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  bandera:S('<path d="M5 21V3M5 4h13l-3 4 3 4H5"/>'),
  casco:S('<path d="M3 15a9 9 0 0118 0v3H3z"/><path d="M3 15h18M9 8l1.5 7"/>'),
  persona:S('<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
  monte:S('<path d="M2 20L9 7l4 7 3-4 6 10z"/><path d="M7.5 10l1.5 2 2-2"/>'),
  ola:S('<path d="M2 9c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3 0 4 0"/>'),
  gota:S('<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>'),
  camino:S('<path d="M8 21L10 3M16 21L14 3M12 6v2M12 12v2M12 18v2"/>'),
  valla:S('<path d="M3 20L21 4M3 4l18 16"/><path d="M2 4h20M2 20h20"/>'),
  dado:S('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>'),
  basura:S('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>'),
  trofeo:S('<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8M10 18h4"/>'),
  fuego:S('<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-8-2 1-3 3-3 4-1-3-1-6 0-9-5 3-8 8-8 13 0 4 3 7 7 7z" fill="#f2702e44"/>'),
  balanza:S('<path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>'),
  escuadra:S('<path d="M4 4v16h16zM4 12h4M4 8h3M12 20v-4M16 20v-3"/>'),
  libros:S('<rect x="4" y="3" width="5" height="18" rx="1"/><rect x="10" y="5" width="5" height="16" rx="1"/><path d="M16 8l4 .8-3.5 12.3-4-.9"/>'),
  tambor:S('<path d="M5 7h14v10H5zM5 7a7 2.5 0 0114 0M5 17a7 2.5 0 0014 0M9 10l-2 8M12 10v9M15 10l2 8"/>'),
  cuchillo:S('<path d="M4 20L16 8M13 5c3-2 6 0 7 1-1 3-4 7-8 9z"/>'),
  hacha:S('<path d="M5 21L15 8M13 4c4-2 7 0 7 3-3 0-6 1-8 4z"/>'),
  llave:S('<path d="M14 6a4 4 0 105 5l-3 3-1 3-3 1-3-3 1-3 3-1 3-3-1-2zM4 20l8-8"/>'),
  engrane:S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  surtidor:S('<path d="M5 21V5a2 2 0 012-2h6a2 2 0 012 2v16M5 21h10M5 9h10M15 8l4 3v7a1.5 1.5 0 003 0V9l-3-3"/>'),
  barril:S('<path d="M6 4h12M6 20h12M6 4c-2 4-2 12 0 16M18 4c2 4 2 12 0 16M6 9h12M6 15h12"/>'),
  tienda:S('<path d="M3 20L12 4l9 16zM12 4v16M9 20l3-8 3 8"/>'),
  carpa:S('<path d="M2 11l10-7 10 7M4 11v9h16v-9M9 20v-6h6v6"/>'),
  telaraña:S('<path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/><path d="M12 7l5 5-5 5-5-5z"/>'),
  escalera:S('<path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/>'),
  foco:S('<path d="M9 18h6M10 21h4M8 14a6 6 0 118 0c-1 1-1.5 2-1.5 4h-5C9.5 16 9 15 8 14z"/>'),
  carrito:S('<path d="M2 3h3l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/>'),
  rueda:S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>'),
  cartel:S('<path d="M12 21V8M5 3h14v8H5z"/>'),
  cesta:S('<path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6"/>'),
  mezquita:S('<path d="M4 21V12h16v9M12 12a5 5 0 010-8 5 5 0 010 8M4 12c0-3 2-3 2-6M20 12c0-3-2-3-2-6M10 21v-5h4v5"/>'),
  casa:S('<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>'),
  ruina:S('<path d="M3 21V11l4-3 3 3 3-5 4 4 4-2v13M3 21h18M9 21v-4h4v4"/>'),
  coche:S('<path d="M3 16v-4l2-5h14l2 5v4zM3 16v3M21 16v3M5 12h14"/><circle cx="7.5" cy="15" r="1.2"/><circle cx="16.5" cy="15" r="1.2"/>'),
  camion:S('<path d="M2 17V6h11v11M13 10h5l3 4v3h-8M2 17h19"/><circle cx="7" cy="18.5" r="1.8"/><circle cx="17" cy="18.5" r="1.8"/>'),
  moto:S('<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16l4-7h5l4 7M9 9H7M14.5 9l-1.5-3h3"/>'),
  bici:S('<circle cx="5.5" cy="16" r="3.8"/><circle cx="18.5" cy="16" r="3.8"/><path d="M5.5 16l4-8h6l3 8M9.5 8l5 8M7.5 7h3"/>'),
  heli:S('<path d="M3 5h18M12 5v3M5 14a6 6 0 016-6h4a4 4 0 014 4v2H5zM19 12l3-2M8 18h9M8 14v4M15 14v4"/>'),
  avion:S('<path d="M22 3L10 14M22 3l-7 18-3-7-7-3z"/>'),
  ambulancia:S('<path d="M2 17V8h12v9M14 11h4l3 3v3H2"/><path d="M8 10v4M6 12h4"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'),
  cohete:S('<path d="M12 2c4 3 5 8 4 13H8c-1-5 0-10 4-13zM8 15l-3 4 4-1M16 15l3 4-4-1M12 15v6"/><circle cx="12" cy="9" r="1.6"/>'),
  lista:S('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8 11h8M8 15h8"/>'),
  disco:S('<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>'),
  hueco:S('<ellipse cx="12" cy="13" rx="9" ry="5"/><ellipse cx="12" cy="13" rx="5" ry="2.5"/>'),
  niebla:S('<path d="M4 8h14M2 12h18M6 16h14M4 20h10"/>'),
  esponja:S('<rect x="4" y="8" width="16" height="10" rx="3"/><circle cx="9" cy="12" r="1"/><circle cx="14" cy="14" r="1"/><circle cx="16" cy="11" r="1"/>'),
  sol:S('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  luna:S('<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>'),
  bajar:S('<path d="M12 3v12M6 10l6 6 6-6M4 21h16"/>'),
  calavera:S('<path d="M12 3a8 8 0 00-8 8c0 3 1 4 3 5v4h10v-4c2-1 3-2 3-5a8 8 0 00-8-8z"/><circle cx="9" cy="11" r="1.8"/><circle cx="15" cy="11" r="1.8"/><path d="M10 20v-3M14 20v-3"/>'),
  mando:S('<path d="M6 8h12a4 4 0 014 4l-1 5a2.5 2.5 0 01-4.500.5L15 15H9l-1.500 2.500A2.500 2.500 0 013 17l-1-5a4 4 0 014-4z"/><path d="M7 11v3M5.500 12.500h3M16 11.500h.01M18 13.500h.01"/>'),
  mapa:S('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),
  pintura:S('<path d="M12 3a9 9 0 100 18c2 0 2-2 1-3s0-3 2-3h3a3 3 0 003-3c0-5-4-9-9-9z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>'),
  brillo:S('<path d="M12 3l1.8 5.2L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z"/>'),
  piedra:S('<path d="M3 18l3-8 5-4 6 3 4 6-3 4z"/>'),
  botiquin:S('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M12 10v7M8.500 13.500h7"/>'),
  ojos:S('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  cronometro:S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 2v3"/>'),
  iman:S('<path d="M5 3v9a7 7 0 0014 0V3h-4v9a3 3 0 01-6 0V3zM5 7h4M15 7h4"/>'),
  tijera:S('<circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M8.500 8L20 18M8.500 16L20 6"/>'),
  bota:S('<path d="M8 3h6v8l6 3v5H6V10z"/><path d="M6 15h14"/>'),
  muro:S('<path d="M3 5h18v5H3zM3 14h18v5H3zM9 5v5M15 14v5M6 10v4M18 10v4"/>'),
  cuerda:S('<path d="M4 6c4 4 12-4 16 0M4 12c4 4 12-4 16 0M4 18c4 4 12-4 16 0"/>'),
  // posos de emotes (figuras de palo)
  e_baile:fig('<path d="M12 8v6M12 10l-4-4M12 10l5-3M12 14l-3 6M12 14l5 3l1 3"/>'),
  e_saludo:fig('<path d="M12 8v7M12 10l4-3 2 1M12 10l-3 4M12 15l-2 6M12 15l2 6"/><path d="M16 7l3-1" stroke-width="2.400"/>'),
  e_reverencia:fig('<path d="M7 11l-0 0M12 12l-5 3M7 15l-1 6M12 12l6 1M12 12l4 4-1 5"/>','<circle cx="6" cy="9" r="2.4"/>'),
  e_salto:fig('<path d="M12 8v5M12 10l-5-4M12 10l5-4M12 13l-5 3M12 13l5 3M7 16l1 2M17 16l-1 2"/><path d="M5 21h14" stroke-width="1.200"/>'),
  e_mirar:S('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
  e_victoria:fig('<path d="M12 8v7M12 10l-5-6M12 10l5-6M12 15l-3 6M12 15l3 6"/>'),
  e_sentadillas:fig('<path d="M12 8v4M12 10l-6 0M12 10l6 0M12 12l-5 2v6M12 12l5 2v6M4 8h16"/>'),
  e_pelea:S('<path d="M7 9a4 4 0 014-4h4a4 4 0 014 4v4a5 5 0 01-5 5h-3a4 4 0 01-4-4zM7 13h-3v5h6M12 18v3"/>'),
  e_cansado:S('<circle cx="12" cy="12" r="9"/><path d="M8 10h2M14 10h2M9 16c2-2 4-2 6 0"/><path d="M19 3c2 1 3 2 3 4" stroke-width="1.200"/>'),
  e_twist:fig('<path d="M12 8v5M12 9l-6-2M12 11l6 3M12 13l-4 3 1 5M12 13l5 4"/>'),
  e_patada:fig('<path d="M10 8v6M10 10l-4 2M10 10l3-2M10 14l-3 6M10 14l8-2"/>'),
  e_sentarse:fig('<path d="M10 8v6l6 0M10 10l5-1M10 14l-3 4M16 14v6"/>'),
 };
 const dot=(c,shape)=>shape==='sq'?F('<rect x="4" y="4" width="16" height="16" rx="3"/>',c):shape==='di'?F('<path d="M12 2l9 10-9 10-9-10z"/>',c):shape==='tr'?F('<path d="M12 3l10 17H2z"/>',c):shape==='dn'?F('<path d="M12 21L2 4h20z"/>',c):F('<circle cx="12" cy="12" r="8"/>',c);
 const M={'🔴':dot('#e03a32'),'🟢':dot('#35b54a'),'🔵':dot('#3a78d8'),'⚫':dot('#222'),'⚪':dot('#eee'),'🟤':dot('#8a5a32'),'⭕':S('<circle cx="12" cy="12" r="8"/>'),
  '🟩':dot('#35b54a','sq'),'🟫':dot('#8a5a32','sq'),'🟧':dot('#e8862a','sq'),'⬜':dot('#eee','sq'),'⬛':dot('#222','sq'),'🔶':dot('#f09a2a','di'),'🔸':dot('#f09a2a','di'),'🔺':dot('#e03a32','tr'),'🔻':dot('#e03a32','dn')};
 const A={'🔭':'visor','🔬':'visor','➕':'mas','➖':'menos','🎯':'mira','🔇':'silen','📏':'regla','✋':'mano','🖐️':'mano','📦':'carg','🪵':'culata','🪶':'culata','🧱':'muro','🤝':'agarre','✊':'puno','🧤':'agarre','💥':'boom','🧨':'boom','☄️':'boom','⚡':'rayo','🛡️':'escudo','🦺':'chaleco','🔫':'pistola','🔒':'candado','⛔':'prohibido','🚫':'prohibido','✔':'ok','✖':'cruz','✖️':'cruz','✕':'cruz','→':'der','↩':'izq','↩️':'izq','⬆️':'arriba','⬇️':'abajo','🏃':'correr','🧗':'trepar','🔄':'recarga','🛏️':'cama','💣':'bomba','📡':'antena','🛰️':'antena','📶':'senal','🌴':'palma','🌳':'arbol','🌿':'hoja','🌵':'cactus','🌾':'trigo','🌱':'brote','📍':'pin','🚩':'bandera','🪖':'casco','🧑':'persona','⛰️':'monte','⛰':'monte','🏔️':'monte','🌊':'ola','💧':'gota','🛣️':'camino','🚧':'valla','🎲':'dado','🗑':'basura','🪣':'basura','🏆':'trofeo','🔥':'fuego','⚖️':'balanza','📐':'escuadra','📚':'libros','🥁':'tambor','🔪':'cuchillo','🗡️':'cuchillo','🪓':'hacha','🔧':'llave','🛠️':'llave','⚙️':'engrane','⛽':'surtidor','🛢️':'barril','⛺':'carpa','🎪':'tienda','🕸️':'telaraña','🪜':'escalera','💡':'foco','🛒':'carrito','🛞':'rueda','🪧':'cartel','🧺':'cesta','🕌':'mezquita','🏠':'casa','🏚️':'ruina','🏪':'casa','🚙':'coche','🚗':'coche','🚚':'camion','🏍️':'moto','🚲':'bici','🚁':'heli','✈️':'avion','🚑':'ambulancia','🚀':'cohete','📋':'lista','💾':'disco','🕳️':'hueco','🌫️':'niebla','🧽':'esponja','☀️':'sol','🌙':'luna','📥':'bajar','☠':'calavera','🎮':'mando','🗺️':'mapa','🎨':'pintura','🖌️':'pintura','✨':'brillo','🪨':'piedra','🩹':'botiquin','👀':'ojos','⏱️':'cronometro','🧲':'iman','✂️':'tijera','🦵':'bota','🏜️':'cactus','💃':'e_baile','🫡':'e_saludo','🙇':'e_reverencia','🦘':'e_salto','🏋️':'e_sentadillas','🥊':'e_pelea','😮‍💨':'e_cansado','🕺':'e_twist','🧎':'e_sentarse'};
 for(const k in A)M[k]=G[A[k]];

 G.mic=S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"/>');
 G.megafono=S('<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 010 6"/>');
 G.play=S('<path d="M7 4l13 8-13 8z" fill="currentColor"/>');
 G.atras=S('<path d="M17 4L7 12l10 8z" fill="currentColor"/>');
 G.edificio=S('<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3"/>');
 G.nieve=S('<path d="M12 2v20M3.500 7l17 10M3.500 17l17-10"/>');
 G.camiseta=S('<path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3c-1 2-7 2-8 0z"/>');
 G.musculo=S('<path d="M4 15c2-6 6-8 10-6l3-3 3 3-3 3c2 4 0 8-5 8-4 0-7-2-8-5z"/>');
 G.humo=S('<path d="M4 8h10a3 3 0 100-3M4 13h14a3 3 0 11-3 3M4 18h7"/>');
 G.arbolp=S('<path d="M12 2l7 9h-4l5 7H4l5-7H5z"/><path d="M12 18v4"/>');
 G.torre=S('<path d="M9 3h6l2 18H7zM9 9h6M8 15h8"/>');
 G.puente=S('<path d="M2 17h20M4 17c0-6 4-9 8-9s8 3 8 9M8 17v-6M12 17V8M16 17v-6"/>');
 G.ficha=S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>');
 G.letraA=S('<path d="M5 20L12 4l7 16M8 14h8"/>');
 G.letraB=S('<path d="M7 4v16h6a4 4 0 000-8H7M7 12h5a4 4 0 000-8H7"/>');
 G.cuadro=dot('#e03a32','sq');
 G.punto=dot('#f2c230');
 G.reloj=G.cronometro||S('<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>');
 G.generico=S('<path d="M12 3l9 9-9 9-9-9z"/>');
 const B={'🎤':'mic','📢':'megafono','▶️':'play','▶':'play','◀':'atras','⬅':'izq','➡':'der','🏢':'edificio','🏨':'edificio','🏬':'edificio','🏭':'edificio','🏗️':'edificio','🗼':'torre','🚰':'gota','🚏':'cartel','🧯':'boton','🪩':'brillo','🌲':'arbolp','⛄':'nieve','❄️':'nieve','🌧️':'gota','🚦':'foco','🛖':'casa','🏡':'casa','🌉':'puente','🚇':'camino','〰️':'ola','⛏️':'llave','🧊':'cuadro','👆':'mano','🐢':'bajar','🐇':'rayo','🅰':'letraA','🅱':'letraB','🟥':'cuadro','⌚':'reloj','🟡':'punto','🧵':'cuerda','👕':'camiseta','💪':'musculo','💨':'humo','🤫':'silen','⏳':'reloj'};
 for(const k in B)M[k]=G[B[k]]||G.generico;
 return{G,M,all:G}})();
const EMO_RE=new RegExp('(?:'+Object.keys(GLY.M).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+'|\\p{Extended_Pictographic}\\uFE0F?)','gu');
function ico(name,extra=''){return (GLY.G[name]||'').replace('class="gi"','class="gi '+extra+'"')}
function emojify(root){const list=[];const test=n=>{if(n.nodeValue&&n.nodeValue.length<400&&/[^\x00-\u2000]/.test(n.nodeValue)){EMO_RE.lastIndex=0;if(EMO_RE.test(n.nodeValue)&&!(n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)))list.push(n)}};
 if(root.nodeType===3)test(root);else if(root.nodeType===1){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);for(let n=w.nextNode();n;n=w.nextNode())test(n)}
 for(const n of list){const t=n.nodeValue,fr=document.createDocumentFragment();let last=0;EMO_RE.lastIndex=0;let m;while((m=EMO_RE.exec(t))){if(m.index>last)fr.appendChild(document.createTextNode(t.slice(last,m.index)));const s=document.createElement('span');s.className='gicon';s.innerHTML=GLY.M[m[0]]||GLY.G.generico;fr.appendChild(s);last=m.index+m[0].length}if(last<t.length)fr.appendChild(document.createTextNode(t.slice(last)));if(n.parentNode)n.parentNode.replaceChild(fr,n)}}
(()=>{let q=new Set,pend=false;const run=()=>{pend=false;const l=[...q];q.clear();for(const n of l)if(n.isConnected)try{emojify(n)}catch(e){}};const mo=new MutationObserver(rs=>{for(const r of rs){if(r.type==='characterData')q.add(r.target);else for(const n of r.addedNodes)q.add(n)}if(!pend&&q.size){pend=true;setTimeout(run,30)}});const go=()=>{mo.observe(document.body,{childList:true,subtree:true,characterData:true});emojify(document.body)};if(document.body)go();else addEventListener('DOMContentLoaded',go)})();
