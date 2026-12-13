// Spreadsheet-safe timeline. No profile, free text notes or photos.
export function recordsCSV(items) {
  const cell = value => {
    let s = String(value ?? '');
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"','""') + '"';
  };
  return '\uFEFFid;date;kind\r\n' + items.map(({id,date,kind}) =>
    [id,date,kind].map(cell).join(';') + '\r\n').join('');
}
