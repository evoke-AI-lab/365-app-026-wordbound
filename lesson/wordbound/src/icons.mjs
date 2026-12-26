// Small line icons, drawn on a 24-unit grid.
const paths = {
  pen: 'M4 20h5l12-12a2 2 0 0 0 0-3l-2-2a2 2 0 0 0-3 0L4 15ZM14 5l5 5M3 21h18',
  pages: 'M6 3h13v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 15q0-3 3-3h13M8 3v8M15 7v4m-2-2h4',
  expand: 'M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5M8 8 4 4m12 4 4-4M8 16l-4 4m12-4 4 4',
  up: 'M6 14l6-6 6 6',
  down: 'M6 10l6 6 6-6',
  crest:
    'M2 6Q6 6 11 11V22Q6 17 2 17ZM22 6Q18 6 13 11V22Q18 17 22 17ZM12 1L13 4 16 5 13 6 12 9 11 6 8 5 11 4Z M5 10L8 12 M19 10L16 12 M5 13L8 15 M19 13L16 15',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M2 4q6-2 10 2 4-4 10-2v15q-5-2-10 1-5-3-10-1zM12 6v14',
  cup: 'M6 3h12v5c0 5-2 8-6 8s-6-3-6-8ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5M7 21h10',
  mute: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  volume: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q6 7 0 14',
  swords:
    'M3 3l4 1 12 12-3 3L4 7ZM14 20l6-6M18 18l4 4M14 7l3-3 4-1-1 4-4 4M7 14l-3 3 3 3 3-3M4 14l6 6M6 18l-4 4',
  shield: 'M12 2q5 4 9 4c0 8-2 12-9 16C5 18 3 14 3 6q4 0 9-4ZM12 7v10M8 11h8',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  close: 'M5 5l14 14M19 5 5 19',
  check: 'M4 12l5 5L20 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  undo: 'M9 4 3 10l6 6M4 10h10q7 0 7 7v2',
  refresh: 'M3 10a9 9 0 1 1 2 8M3 3v7h7',
  next: 'M4 12h16M13 5l7 7-7 7',
  swap: 'M3 7h17l-4-4M21 17H4l4 4',
  download: 'M12 2v13M6 10l6 5 6-5M3 16v5h18v-5',
  eye: 'M1 12Q12-4 23 12 12 28 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  star: 'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z',
}
export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
