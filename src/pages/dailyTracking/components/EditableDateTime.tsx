import { useState } from 'react';

function formatDate(date: Date | null) {
  if (!date) return '-';
  return new Date(date).toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** Returns "YYYY-MM-DD" from a Date, safe for <input type="date"> */
function toDateInputValue(date: Date | null): string {
  if (!date) return '';
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Returns "HH:mm" from a Date, safe for <input type="time"> */
function toTimeInputValue(date: Date | null): string {
  if (!date) return '';
  const d = new Date(date);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Applies "YYYY-MM-DD" to the date, preserving time, returns new Date */
function applyDate(base: Date, dateStr: string): Date {
  const [yyyy, mm, dd] = dateStr.split('-').map(Number);
  const d = new Date(base);
  d.setFullYear(yyyy ?? d.getFullYear(), (mm ?? d.getMonth() + 1) - 1, dd ?? d.getDate());
  return d;
}

/** Applies "HH:mm" to the date, preserving day/month/year, returns new Date */
function applyTime(base: Date, time: string): Date {
  const [hh, mm] = time.split(':').map(Number);
  const d = new Date(base);
  d.setHours(hh ?? 0, mm ?? 0, 0, 0);
  return d;
}

interface EditableDateTimeProps {
  value: Date | null;
  onChange: (next: Date) => void;
  disabled?: boolean;
}

export function EditableDateTime({ value, onChange, disabled }: EditableDateTimeProps) {
  const [editing, setEditing] = useState(false);

  if (!editing || !value) {
    return (
      <span
        onClick={() => !disabled && value && setEditing(true)}
        className={`text-xs whitespace-nowrap text-gray-600 ${
          value && !disabled ? 'cursor-pointer hover:text-blue-600 hover:underline' : ''
        }`}
        title={value ? 'Click para editar fecha y hora' : undefined}
      >
        {formatDate(value)}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1"
      onBlur={(e) => {
        // Close only when focus leaves both inputs
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setEditing(false);
      }}
    >
      <input
        type="date"
        autoFocus
        value={toDateInputValue(value)}
        disabled={disabled}
        onChange={(e) => {
          if (!e.target.value) return;
          onChange(applyDate(value, e.target.value));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') setEditing(false);
        }}
        className="text-xs px-1 py-0.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="time"
        value={toTimeInputValue(value)}
        disabled={disabled}
        onChange={(e) => {
          if (!e.target.value) return;
          onChange(applyTime(value, e.target.value));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') setEditing(false);
        }}
        className="text-xs px-1 py-0.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </span>
  );
}