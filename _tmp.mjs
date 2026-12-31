import fs from 'fs';
let s = fs.readFileSync('src/features/greeting-card/renderCardToCanvas.js','utf8');
const replacements = [
  [case 'angkor-dawn':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 162,
        headlineMaxW: 860,
        yearY: 294,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 398,
        recipientStartY: 424,,
   case 'angkor-dawn':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 154,
        headlineMaxW: 860,
        yearY: 314,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 418,
        recipientStartY: 444,],
  [case 'temple-paper':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 234,
        headlineMaxW: 840,
        yearY: 368,
        yearMaxW: 860,
        yearScale: 1,
        dividerY: 474,
        recipientStartY: 500,,
   case 'temple-paper':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 226,
        headlineMaxW: 840,
        yearY: 388,
        yearMaxW: 860,
        yearScale: 1,
        dividerY: 494,
        recipientStartY: 520,],
  [case 'lantern-festival':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 222,
        headlineMaxW: 800,
        yearY: 356,
        yearMaxW: 820,
        yearScale: 0.96,
        dividerY: 460,
        recipientStartY: 486,,
   case 'lantern-festival':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 214,
        headlineMaxW: 800,
        yearY: 376,
        yearMaxW: 820,
        yearScale: 0.96,
        dividerY: 480,
        recipientStartY: 506,],
  [case 'khmer-traditional':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 256,
        headlineMaxW: 690,
        yearY: 386,
        yearMaxW: 720,
        yearScale: 0.92,
        dividerY: 492,
        recipientStartY: 520,,
   case 'khmer-traditional':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 248,
        headlineMaxW: 690,
        yearY: 406,
        yearMaxW: 720,
        yearScale: 0.92,
        dividerY: 512,
        recipientStartY: 540,],
  [case 'luxury-gold':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 184,
        headlineMaxW: 820,
        yearY: 414,
        yearMaxW: 258,
        yearScale: 0.62,
        dividerY: null,
        recipientStartY: 660,,
   case 'luxury-gold':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 176,
        headlineMaxW: 820,
        yearY: 434,
        yearMaxW: 258,
        yearScale: 0.62,
        dividerY: null,
        recipientStartY: 680,],
  [case 'romantic':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 266,
        headlineMaxW: 660,
        yearY: 394,
        yearMaxW: 700,
        yearScale: 0.9,
        dividerY: 492,
        recipientStartY: 518,,
   case 'romantic':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 258,
        headlineMaxW: 660,
        yearY: 414,
        yearMaxW: 700,
        yearScale: 0.9,
        dividerY: 512,
        recipientStartY: 538,],
  [case 'family':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 262,
        headlineMaxW: 840,
        yearY: 438,
        yearMaxW: 344,
        yearScale: 0.56,
        dividerY: null,
        recipientStartY: 568,,
   case 'family':
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 254,
        headlineMaxW: 840,
        yearY: 458,
        yearMaxW: 344,
        yearScale: 0.56,
        dividerY: null,
        recipientStartY: 588,],
  [default: // lotus-night
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 204,
        headlineMaxW: 860,
        yearY: 336,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 442,
        recipientStartY: 468,,
   default: // lotus-night
      return {
        align: 'center',
        x: CARD_WIDTH / 2,
        headlineY: 196,
        headlineMaxW: 860,
        yearY: 356,
        yearMaxW: 880,
        yearScale: 1,
        dividerY: 462,
        recipientStartY: 488,],
];
for (const [old, neu] of replacements) {
  if (!s.includes(old)) { console.error('NOT FOUND:', old.slice(0,40)); process.exit(1); }
  s = s.replace(old, neu);
}
fs.writeFileSync('src/features/greeting-card/renderCardToCanvas.js', s, 'utf8');
console.log('ok');
