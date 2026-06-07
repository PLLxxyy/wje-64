import { useMemo } from 'react';
import { Bell, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useItemStore } from '@/store/useItemStore';
import { useNeighborStore } from '@/store/useNeighborStore';
import { formatDate } from '@/utils/dateUtils';
import type { ItemWithBorrower } from '@/types';

const Dashboard = () => {
  const { getStatistics, getSortedReminderItems } = useItemStore();
  const { neighbors } = useNeighborStore();

  const stats = useMemo(() => getStatistics(), [getStatistics]);
  const reminderItems = useMemo(
    () => getSortedReminderItems(neighbors),
    [getSortedReminderItems, neighbors]
  );

  const getUrgencyStyles = (item: ItemWithBorrower) => {
    if (item.urgency === 'overdue') {
      return 'border-l-4 border-l-red-500 bg-red-50/80 hover:bg-red-100/80';
    }
    if (item.urgency === 'dueSoon') {
      return 'border-l-4 border-l-orange-500 bg-orange-50/80 hover:bg-orange-100/80';
    }
    return 'border-l-4 border-l-gray-300 hover:bg-gray-50';
  };

  const getDaysText = (item: ItemWithBorrower) => {
    if (item.urgency === 'overdue') {
      const days = Math.abs(item.daysUntilDue);
      return `已逾期 ${days} 天`;
    }
    if (item.urgency === 'dueSoon') {
      if (item.daysUntilDue === 0) return '今天到期';
      if (item.daysUntilDue === 1) return '明天到期';
      return `${item.daysUntilDue} 天后到期`;
    }
    return `${item.daysUntilDue} 天后到期`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">提醒看板</h1>
          <p className="text-gray-500 mt-1">管理您的物品借还情况</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard type="available" count={stats.available} />
        <StatCard type="lent" count={stats.lent} />
        <StatCard type="overdue" count={stats.overdue} />
        <StatCard type="dueSoon" count={stats.dueSoon} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-xl">
              <Bell className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">借还提醒</h2>
              <p className="text-sm text-gray-500">按紧急程度排序</p>
            </div>
          </div>
          <Link
            to="/items"
            className="flex items-center text-sm text-orange-600 hover:text-orange-700 font-medium"
          >
            查看全部
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {reminderItems.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">暂无需要提醒的物品</h3>
            <p className="text-gray-500">所有物品都按时归还啦 🎉</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reminderItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between p-4 transition-colors cursor-pointer ${getUrgencyStyles(
                  item
                )}`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      item.urgency === 'overdue'
                        ? 'bg-red-200'
                        : item.urgency === 'dueSoon'
                        ? 'bg-orange-200'
                        : 'bg-gray-200'
                    }`}
                  >
                    {item.urgency === 'overdue' ? (
                      <AlertTriangle
                        className={`w-6 h-6 ${
                          item.urgency === 'overdue' ? 'text-red-600' : 'text-orange-600'
                        }`}
                      />
                    ) : (
                      <Clock
                        className={`w-6 h-6 ${
                          item.urgency === 'dueSoon' ? 'text-orange-600' : 'text-gray-600'
                        }`}
                      />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-800">{item.name}</h3>
                      <StatusBadge status={item.status} urgency={item.urgency} size="sm" />
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      借用人：{item.borrowerName} · 借出：{formatDate(item.lendDate)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      item.urgency === 'overdue'
                        ? 'text-red-600'
                        : item.urgency === 'dueSoon'
                        ? 'text-orange-600'
                        : 'text-gray-700'
                    }`}
                  >
                    {getDaysText(item)}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    约定：{formatDate(item.dueDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-orange-200">
          <h3 className="text-lg font-bold mb-2">快速添加物品</h3>
          <p className="text-orange-100 mb-4">登记您的物品，方便管理借还</p>
          <Link
            to="/items"
            className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl font-medium transition-colors"
          >
            去管理物品
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-200">
          <h3 className="text-lg font-bold mb-2">管理邻居名单</h3>
          <p className="text-blue-100 mb-4">维护邻居和室友信息，快速选择借用人</p>
          <Link
            to="/neighbors"
            className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl font-medium transition-colors"
          >
            去管理邻居
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
