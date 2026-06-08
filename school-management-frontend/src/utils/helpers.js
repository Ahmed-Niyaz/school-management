export const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

export const formatCurrency = (n) =>
  n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '₹0';

export const attendanceBadge = (status) => ({
  PRESENT:  'bg-green-100 text-green-700',
  ABSENT:   'bg-red-100 text-red-700',
  LATE:     'bg-yellow-100 text-yellow-700',
  HALF_DAY: 'bg-orange-100 text-orange-700',
}[status] ?? 'bg-gray-100 text-gray-700');

export const gradeBadge = (grade) => {
  if (!grade) return 'bg-gray-100 text-gray-700';
  if (['A+', 'A'].includes(grade)) return 'bg-green-100 text-green-700';
  if (['B+', 'B'].includes(grade)) return 'bg-blue-100 text-blue-700';
  if (['C', 'D'].includes(grade))  return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
};