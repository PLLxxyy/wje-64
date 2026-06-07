import type { ItemStatus, UrgencyLevel } from '@/types';

interface StatusBadgeProps {
  status: ItemStatus;
  urgency?: UrgencyLevel;
  size?: 'sm' | 'md';
}

const statusConfig: Record<ItemStatus, { label: string; className: string }> = {
  available: {
    label: '在库',
    className: 'bg-green-100 text-green-700 border-green-200',
  },
  lent: {
    label: '已借出',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  returned: {
    label: '已归还',
    className: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  overdue: {
    label: '逾期未还',
    className: 'bg-red-100 text-red-700 border-red-200',
  },
};

const urgencyConfig: Record<UrgencyLevel, { label: string; className: string }> = {
  overdue: {
    label: '已逾期',
    className: 'bg-red-500 text-white',
  },
  dueSoon: {
    label: '即将到期',
    className: 'bg-orange-500 text-white',
  },
  normal: {
    label: '借出中',
    className: 'bg-blue-500 text-white',
  },
  available: {
    label: '',
    className: '',
  },
};

export const StatusBadge = ({ status, urgency, size = 'md' }: StatusBadgeProps) => {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  if (urgency && urgency !== 'available') {
    const config = urgencyConfig[urgency];
    return (
      <span
        className={`inline-flex items-center font-medium rounded-full ${sizeClass} ${config.className}`}
      >
        {urgency === 'overdue' && (
          <span className="w-2 h-2 bg-white rounded-full mr-1.5 animate-pulse" />
        )}
        {urgency === 'dueSoon' && (
          <span className="w-2 h-2 bg-white rounded-full mr-1.5" />
        )}
        {config.label}
      </span>
    );
  }

  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${sizeClass} ${config.className}`}
    >
      {config.label}
    </span>
  );
};
