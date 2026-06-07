import { Search, Filter } from 'lucide-react';
import type { ItemStatus, FilterOptions } from '@/types';

interface FilterBarProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  showStatusFilter?: boolean;
  showBorrowerFilter?: boolean;
  showDateFilter?: boolean;
  neighbors?: { id: string; name: string }[];
}

const statusOptions: { value: ItemStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'available', label: '在库' },
  { value: 'lent', label: '已借出' },
  { value: 'overdue', label: '逾期未还' },
  { value: 'returned', label: '已归还' },
];

export const FilterBar = ({
  filters,
  onFilterChange,
  showStatusFilter = true,
  showBorrowerFilter = false,
  showDateFilter = false,
  neighbors = [],
}: FilterBarProps) => {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm mb-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索物品名称、备注..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {showStatusFilter && (
            <select
              value={filters.status || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  status: (e.target.value as ItemStatus) || undefined,
                })
              }
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          {showBorrowerFilter && neighbors.length > 0 && (
            <select
              value={filters.borrowerId || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  borrowerId: e.target.value || undefined,
                })
              }
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              <option value="">全部借用人</option>
              {neighbors.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          )}

          {showDateFilter && (
            <>
              <input
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) =>
                  onFilterChange({ ...filters, dateFrom: e.target.value || undefined })
                }
                placeholder="开始日期"
                className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              />
              <input
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) =>
                  onFilterChange({ ...filters, dateTo: e.target.value || undefined })
                }
                placeholder="结束日期"
                className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              />
            </>
          )}

          {(filters.status || filters.borrowerId || filters.dateFrom || filters.dateTo || filters.search) && (
            <button
              onClick={() => onFilterChange({})}
              className="flex items-center px-4 py-2.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
            >
              <Filter className="w-4 h-4 mr-2" />
              重置
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
