export type City = 'Courtice' | 'Calgary';
export const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const evenings = [18,19,20];
// All identifiers stay in Courtice time, including when a Calgary parent submits.
const starts = [evenings,evenings,evenings,evenings,[16,17,18,19,20,21],[9,11,14,15,16,17,18],[15,16,17,18,19,20,21]];
export const slots = days.flatMap((day,i) => starts[i].map(hour => ({day,hour,id: day + '-' + hour})));
export function timeRange(hour: number, city: City) {
  // Both cities observe the same seasonal clock changes during these daytime hours.
  const start = hour - (city === 'Calgary' ? 2 : 0);
  const meridiem = (h: number) => h < 12 ? 'am' : 'pm';
  return (start%12 || 12) + (start === 11 ? ' am' : '') + '–' + ((start+1)%12 || 12) + ' ' + meridiem(start+1);
}
export function slotName(id: string, city: City) {
  const slot = slots.find(s => s.id === id);
  return slot ? slot.day + ' ' + timeRange(slot.hour,city) + (city === 'Calgary' ? ' MT' : ' ET') : '';
}
