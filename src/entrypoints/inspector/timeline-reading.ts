type Row = { id: number | string; receivedAt: number };

export interface ReadingPosition {
    anchor: number | string;
    time: number;
    index: number;
    length: number;
    inset: number;
    watermark: number;
}

/** Try the old index and the usual prepend shift before searching the retained timeline. */
export function readingIndex(rows: readonly Row[], position: ReadingPosition, order: 'asc' | 'desc') {
    if (rows[position.index]?.id === position.anchor) return position.index;
    const shifted = position.index + rows.length - position.length;
    if (rows[shifted]?.id === position.anchor) return shifted;
    const exact = rows.findIndex((row) => row.id === position.anchor);
    if (exact !== -1) return exact;
    // The original row was evicted. Keep the reader near the same observed time.
    const nearest = rows.findIndex((row) =>
        order === 'asc' ? row.receivedAt >= position.time : row.receivedAt <= position.time,
    );
    return nearest === -1 ? rows.length - 1 : nearest;
}
