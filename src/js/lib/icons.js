// 線條圖示（自製）
const s = (b,c='currentColor') => `<svg viewBox="0 0 32 32" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const cl='<path d="M9 23h14a5 5 0 0 0 .6-9.96A7.5 7.5 0 0 0 9.3 12.5 5.3 5.3 0 0 0 9 23Z" stroke="#58A9D6" fill="#E3F3F8"/>';
export const WX = {
 sun:s('<circle cx="16" cy="16" r="6" fill="#F7D358"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.800l2 2M23.2 23.200l2 2M6.8 25.200l2-2M23.2 8.800l2-2"/>','#F0912F'),
 part:s('<circle cx="12" cy="11" r="5" fill="#F7D358" stroke="#F0912F"/><path d="M12 2v2M3 11h2M5.6 4.6 7 6M18.4 4.6 17 6" stroke="#F0912F"/><path d="M12 27h11a4.5 4.5 0 0 0 .5-9 6.5 6.5 0 0 0-12.4-.4A4.7 4.7 0 0 0 12 27Z" stroke="#58A9D6" fill="#E3F3F8"/>'),
 cloud:s(cl), fog:s('<path d="M5 11h22M8 16h18M5 21h16" stroke="#745B49"/>'),
 rain:s(cl.replace('M9 23h14','M9 20h14').replace('9 23Z','9 20Z')+'<path d="M11 25l-1.5 4M17 25l-1.5 4M23 25l-1.5 4" stroke="#33628F"/>'),
 snow:s('<path d="M16 4v24M5.6 10l20.8 12M5.6 22 26.4 10M12.5 6 16 9l3.5-3M12.5 26 16 23l3.5 3" stroke="#58A9D6"/>'),
 storm:s(cl.replace('M9 23h14','M9 19h14').replace('9 23Z','9 19Z')+'<path d="M17 17l-4 7h5l-3 6" stroke="#F0912F"/>'),
 pin:s('<circle cx="14" cy="14" r="7"/><path d="M19.5 19.5 26 26"/>','#B4560A'),
 speaker:s('<path d="M5 12.500v7h4.500L16 25V7L9.5 12.500Z" fill="#fff"/><path d="M20.5 12a6 6 0 0 1 0 8M24 8.500a11 11 0 0 1 0 15"/>','#33628F'),
 arrow:'<svg viewBox="0 0 22 14" fill="none" stroke="#B4560A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="到"><path d="M1.5 7h18M14 1.5 19.5 7 14 12.5"/></svg>',
};
