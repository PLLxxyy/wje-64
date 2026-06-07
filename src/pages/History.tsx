import { useState, useMemo } from 'react';
import { History, Package, User, Calendar, Clock, CheckCircle } from 'lucide-react';
import { FilterBar } from '@/components/FilterBar';
import { StatusBadge } from '@/components/StatusBadge';
import { useItemStore } from '@/store/useItemStore';
import { useNeighborStore } from '@/store/useNeighborStore';
import type { FilterOptions } from '@/types';
import { formatDate, getDurationText } from '@/utils/dateUtils';

const HistoryPage = () => {
  const { getItemsWithBorrower } = useItemStore();
  const { neighbors } = useNeighborStore();
  const [filters, setFilters] = useState<FilterOptions>({});

  const itemsWithBorrower = useMemo(
    () => getItemsWithBorrower(neighbors),
    [getItemsWithBorrower, neighbors]
  );

  const historyItems = useMemo(() => {
    return itemsWithBorrower
      .filter((item) => item.status === 'returned')
      .filter((item) => {
        if (filters.borrowerId && item.borrowerId !== filters.borrowerId) return false;
        if (filters.dateFrom && item.returnDate && item.returnDate < filters.dateFrom) return false;
        if (filters.dateTo && item.returnDate && item.returnDate > filters.dateTo) return false;
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          if (
            !item.name.toLowerCase().includes(searchLower) &&
            !item.notes.toLowerCase().includes(searchLower) &&
            !item.borrowerName?.toLowerCase().includes(searchLower)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => new Date(b.returnDate!).getTime() - new Date(a.returnDate!).getTime());
  }, [itemsWithBorrower, filters]);

  const totalItems = historyItems.length;
  const totalDays = historyItems.reduce((sum, item) => {
    if (item.lendDate && item.returnDate) {
      const start = new Date(item.lendDate);
      const end = new Date(item.returnDate);
      const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      return sum + diff;
    }
    return sum;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">历史记录</h1>
          <p className="text-gray-500 mt-1">查看所有已归还物品的记录</p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg">
            <Package className="w-4 h-4" />
            <span>共 {totalItems} 条记录</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg">
            <Clock className="w-4 h-4" />
            <span>累计 {totalDays} 天</span>
          </div>
        </div>
      </div>

      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        showStatusFilter={false}
        showBorrowerFilter
        showDateFilter
        neighbors={neighbors}
      />

      {historyItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <History className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">暂无历史记录</h3>
          <p className="text-gray-500">
            {Object.keys(filters).length > 0
              ? '没有符合筛选条件的记录，请尝试调整筛选条件'
              : '归还物品后，记录会显示在这里'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    物品
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    借用人
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    借出日期
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    约定归还
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    实际归还
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    用时
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {historyItems.map((item) => {
                  const wasOverdue = item.dueDate && item.returnDate && item.returnDate > item.dueDate;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            {item.photo ? (
                              <img
                                src={item.photo}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            {item.notes && (
                              <p className="text-xs text-gray-500 truncate max-w-xs">
                                {item.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-700">{item.borrowerName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-700">{formatDate(item.lendDate)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className={`${wasOverdue ? 'text-red-600' : 'text-gray-700'}`}>
                            {formatDate(item.dueDate)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-700">{formatDate(item.returnDate)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            wasOverdue
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {getDurationText(item.lendDate, item.returnDate)}
                          {wasOverdue && ' (逾期)'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
