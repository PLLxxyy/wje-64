export const formatDate = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatDateTime = (dateString: string | null): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getDaysUntilDue = (dueDate: string | null): number => {
  if (!dueDate) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const isOverdue = (dueDate: string | null, status: string): boolean => {
  if (status !== 'lent' || !dueDate) return false;
  return getDaysUntilDue(dueDate) < 0;
};

export const isDueSoon = (dueDate: string | null, status: string): boolean => {
  if (status !== 'lent' || !dueDate) return false;
  const days = getDaysUntilDue(dueDate);
  return days >= 0 && days <= 3;
};

export const getUrgencyLevel = (
  dueDate: string | null,
  status: string
): 'overdue' | 'dueSoon' | 'normal' | 'available' => {
  if (status === 'available' || status === 'returned') return 'available';
  if (isOverdue(dueDate, status)) return 'overdue';
  if (isDueSoon(dueDate, status)) return 'dueSoon';
  return 'normal';
};

export const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export const getDurationText = (lendDate: string | null, returnDate: string | null): string => {
  if (!lendDate) return '-';
  const start = new Date(lendDate);
  const end = returnDate ? new Date(returnDate) : new Date();
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return '当天';
  if (diffDays === 1) return '1天';
  return `${diffDays}天`;
};
