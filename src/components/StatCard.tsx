import { Package, ArrowRightLeft, AlertTriangle, Clock } from 'lucide-react';

type StatType = 'available' | 'lent' | 'overdue' | 'dueSoon';

interface StatCardProps {
  type: StatType;
  count: number;
}

const statConfig: Record<StatType, {
  label: string;
  icon: typeof Package;
  bgGradient: string;
  iconBg: string;
  iconColor: string;
}> = {
  available: {
    label: '在库物品',
    icon: Package,
    bgGradient: 'from-green-50 to-emerald-100',
    iconBg: 'bg-green-500',
    iconColor: 'text-green-600',
  },
  lent: {
    label: '已借出',
    icon: ArrowRightLeft,
    bgGradient: 'from-blue-50 to-indigo-100',
    iconBg: 'bg-blue-500',
    iconColor: 'text-blue-600',
  },
  overdue: {
    label: '逾期未还',
    icon: AlertTriangle,
    bgGradient: 'from-red-50 to-rose-100',
    iconBg: 'bg-red-500',
    iconColor: 'text-red-600',
  },
  dueSoon: {
    label: '即将到期',
    icon: Clock,
    bgGradient: 'from-orange-50 to-amber-100',
    iconBg: 'bg-orange-500',
    iconColor: 'text-orange-600',
  },
};

export const StatCard = ({ type, count }: StatCardProps) => {
  const config = statConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={`bg-gradient-to-br ${config.bgGradient} rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{config.label}</p>
          <p className={`text-3xl font-bold ${config.iconColor}`}>{count}</p>
        </div>
        <div className={`${config.iconBg} p-3 rounded-xl shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};
