export interface CalendarExportInput {
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // Optionnel HH:MM — par défaut événement sur la journée entière (VALUE=DATE)
  visualIdea: string;
  caption: string;
  hashtags: string;
  algoTip?: string;
}

function escapeICS(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n/g, '\\n')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** Découpe les lignes > 75 octets selon la RFC 5545 */
function foldICSLine(line: string): string {
  if (line.length <= 72) return line;
  const parts: string[] = [];
  let remaining = line;
  parts.push(remaining.slice(0, 72));
  remaining = remaining.slice(72);
  while (remaining.length > 0) {
    parts.push(' ' + remaining.slice(0, 71));
    remaining = remaining.slice(71);
  }
  return parts.join('\r\n');
}

function formatDateCompact(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

function addOneDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

function formatUTCStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function buildVEventLines(input: CalendarExportInput, idx: number): string[] {
  const uid = `mbf-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}@mabullefleurie.fr`;
  const dtStamp = formatUTCStamp(new Date());

  const descriptionParts = [
    `IDEE VISUELLE :`,
    input.visualIdea,
    '',
    `LEGENDE A COPIER :`,
    input.caption,
    '',
    `HASHTAGS :`,
    input.hashtags,
  ];
  if (input.algoTip) {
    descriptionParts.push('', `ASTUCE ALGORITHME :`, input.algoTip);
  }
  const description = descriptionParts.join('\n');

  const lines: string[] = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
  ];

  if (input.time && /^\d{2}:\d{2}$/.test(input.time)) {
    const [hh, mm] = input.time.split(':');
    const compactDate = formatDateCompact(input.date);
    const startLocal = `${compactDate}T${hh}${mm}00`;
    const endHour = String((Number(hh) + 1) % 24).padStart(2, '0');
    const endDate = Number(hh) === 23 ? addOneDay(input.date) : compactDate;
    const endLocal = `${endDate}T${endHour}${mm}00`;
    lines.push(`DTSTART:${startLocal}`);
    lines.push(`DTEND:${endLocal}`);
    lines.push(foldICSLine(`SUMMARY:${escapeICS(input.title)}`));
    lines.push(foldICSLine(`DESCRIPTION:${escapeICS(description)}`));
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('DESCRIPTION:Rappel publication Ma Bulle Fleurie');
    lines.push('TRIGGER:-PT15M');
    lines.push('END:VALARM');
  } else {
    // Format journée entière universel Apple Calendrier & Google Calendar (sans heure fixe)
    const startCompact = formatDateCompact(input.date);
    const endCompact = addOneDay(input.date);
    lines.push(`DTSTART;VALUE=DATE:${startCompact}`);
    lines.push(`DTEND;VALUE=DATE:${endCompact}`);
    lines.push(foldICSLine(`SUMMARY:${escapeICS(input.title)}`));
    lines.push(foldICSLine(`DESCRIPTION:${escapeICS(description)}`));
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('DESCRIPTION:Publication Insta du jour - Ma Bulle Fleurie');
    // Rappel à 09h00 le matin même
    lines.push('TRIGGER;RELATED=START:PT9H');
    lines.push('END:VALARM');
  }

  lines.push('END:VEVENT');
  return lines;
}

function downloadICSContent(icsContent: string, filename: string): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exporte un événement unique au format .ics compatible Apple Calendrier (iOS) et Google Calendar (Android).
 * Par défaut sur la journée entière (sans heure précise).
 */
export function exportToCalendar(input: CalendarExportInput, filename?: string): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ma Bulle Fleurie//Coach Planning Insta//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...buildVEventLines(input, 0),
    'END:VCALENDAR',
  ];
  const slug = input.date || 'post';
  downloadICSContent(lines.join('\r\n'), filename || `mabullefleurie-${slug}.ics`);
}

/**
 * Exporte plusieurs étapes (ex. les 6 étapes J-7 à J+1 d'un marché) dans un seul fichier .ics.
 */
export function exportMultipleToCalendar(inputs: CalendarExportInput[], filename: string): void {
  if (inputs.length === 0) return;
  const eventLines = inputs.flatMap((item, index) => buildVEventLines(item, index));
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ma Bulle Fleurie//Retroplanning Marche//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...eventLines,
    'END:VCALENDAR',
  ];
  downloadICSContent(lines.join('\r\n'), filename);
}
