export const toCsv = (rows, columns) => {
  const escapeCell = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const header = columns.map((col) => escapeCell(col.label)).join(',');
  const body = rows.map((row) =>
    columns
      .map((col) => {
        const value = typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor];
        return escapeCell(value);
      })
      .join(',')
  );

  return [header, ...body].join('\n');
};
