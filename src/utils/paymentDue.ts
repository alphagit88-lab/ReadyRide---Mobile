export const FREQUENCIES = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export const getFrequencyLabel = (id?: string) => FREQUENCIES.find(f => f.id === id)?.label ?? 'Daily';

export const isDaily = (frequency?: string | null) => frequency !== 'weekly' && frequency !== 'monthly';

// Weekly and monthly payments are first due one full period after the start date.
export const isPaymentDue = (
  date: string,
  startDate?: string | null,
  frequency?: string | null,
): boolean => {
  if (isDaily(frequency)) {
    return !startDate || date >= startDate;
  }
  if (!startDate || date <= startDate) {
    return false;
  }
  if (frequency === 'weekly') {
    return (Date.parse(date) - Date.parse(startDate)) % (7 * 86400000) === 0;
  }
  const [year, month, day] = date.split('-').map(Number);
  const lastDayOfMonth = new Date(year, month, 0).getDate();
  return day === Math.min(Number(startDate.slice(8, 10)), lastDayOfMonth);
};

// The due date that a payment made on this date counts towards. Keep in step with Vehicle.php on the server.
export const getDueDate = (
  date: string,
  startDate?: string | null,
  frequency?: string | null,
): string => {
  if (!startDate || isDaily(frequency)) {
    return date;
  }
  const day = new Date(date > startDate ? date : startDate);
  while (!isPaymentDue(day.toISOString().slice(0, 10), startDate, frequency)) {
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return day.toISOString().slice(0, 10);
};
