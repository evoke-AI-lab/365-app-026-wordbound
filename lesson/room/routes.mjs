import { dd365Files } from '../../lib/i18n.ts'

export const design = {
  main: {
    head: 'header.mast',
    nav: ['d:home', 'd:duel', 'd:levels', 'd:history', 'd:sound'],
    guide: 'd:teacher',
    undo: 'b:undo',
    files: [
      {
        action: 'd:history',
        caption: dd365Files.main_primary_1,
      },
    ],
  },
}
