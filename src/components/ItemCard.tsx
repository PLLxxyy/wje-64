import { useState } from 'react';
import { Package, User, Calendar, Clock, Edit2, Trash2, ArrowRightLeft, CheckCircle, Image as ImageIcon } from 'lucide-react';
import type { ItemWithBorrower } from '@/types';
import { StatusBadge } from './StatusBadge';
import { formatDate, getDurationText } from '@/utils/dateUtils';
import { Modal } from './Modal';

interface ItemCardProps {
  item: ItemWithBorrower;
  onEdit: () => void;
  onDelete: () => void;
  onLend: () => void;
  onReturn: () => void;
}

export const ItemCard = ({ item, onEdit, onDelete, onLend, onReturn }: ItemCardProps) => {
  const [showPhoto, setShowPhoto] = useState(false);

  const getCardBgClass = () => {
    if (item.urgency === 'overdue') return 'border-red-300 bg-red-50/50';
    if (item.urgency === 'dueSoon') return 'border-orange-300 bg-orange-50/50';
    return 'border-gray-200 bg-white hover:border-orange-200';
  };

  const getDaysText = () => {
    if (item.status === 'returned') return '';
    if (item.status === 'available') return '';
    if (item.urgency === 'overdue') {
      const days = Math.abs(item.daysUntilDue);
      return `已逾期 ${days} 天`;
    }
    if (item.urgency === 'dueSoon') {
      if (item.daysUntilDue === 0) return '今天到期';
      if (item.daysUntilDue === 1) return '明天到期';
      return `还剩 ${item.daysUntilDue} 天`;
    }
    return `还剩 ${item.daysUntilDue} 天`;
  };

  return (
    <>
      <div
        className={`relative rounded-2xl border-2 ${getCardBgClass()} p-5 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group`}
      >
        <div className="flex items-start gap-4">
          <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
            {item.photo ? (
              <img
                src={item.photo}
                alt={item.name}
                className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setShowPhoto(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
            )}
            {item.photo && (
              <button
                onClick={() => setShowPhoto(true)}
                className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100"
              >
                <ImageIcon className="w-6 h-6 text-white drop-shadow-lg" />
              </button>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 className="text-lg font-bold text-gray-800 truncate">{item.name}</h3>
              <StatusBadge status={item.status} urgency={item.urgency} size="sm" />
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex items-center text-gray-600">
                <User className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>所有者：{item.owner}</span>
              </div>

              {item.borrowerName && (
                <div className="flex items-center text-gray-600">
                  <ArrowRightLeft className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>借用人：{item.borrowerName}</span>
                </div>
              )}

              {item.lendDate && (
                <div className="flex items-center text-gray-600">
                  <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>借出：{formatDate(item.lendDate)}</span>
                </div>
              )}

              {item.dueDate && item.status !== 'returned' && (
                <div className="flex items-center">
                  <Clock
                    className={`w-4 h-4 mr-2 flex-shrink-0 ${
                      item.urgency === 'overdue'
                        ? 'text-red-500'
                        : item.urgency === 'dueSoon'
                        ? 'text-orange-500'
                        : 'text-gray-600'
                    }`}
                  />
                  <span
                    className={`font-medium ${
                      item.urgency === 'overdue'
                        ? 'text-red-600'
                        : item.urgency === 'dueSoon'
                        ? 'text-orange-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {getDaysText()}（{formatDate(item.dueDate)}）
                  </span>
                </div>
              )}

              {item.returnDate && (
                <div className="flex items-center text-gray-600">
                  <CheckCircle className="w-4 h-4 mr-2 flex-shrink-0 text-green-500" />
                  <span>归还：{formatDate(item.returnDate)}</span>
                  <span className="ml-2 text-xs text-gray-400">
                    （借用{getDurationText(item.lendDate, item.returnDate)}）
                  </span>
                </div>
              )}
            </div>

            {item.notes && (
              <p className="mt-3 text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2 line-clamp-2">
                {item.notes}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          {item.status === 'available' && (
            <button
              onClick={onLend}
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors font-medium text-sm flex items-center justify-center gap-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              借出
            </button>
          )}
          {(item.status === 'lent' || item.status === 'overdue') && (
            <button
              onClick={onReturn}
              className="flex-1 px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-medium text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              归还
            </button>
          )}
          <button
            onClick={onEdit}
            className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors"
          >
            <Edit2 className="w-5 h-5" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <Modal
        isOpen={showPhoto}
        onClose={() => setShowPhoto(false)}
        title={item.name}
        maxWidth="max-w-2xl"
      >
        {item.photo && (
          <img src={item.photo} alt={item.name} className="w-full rounded-xl" />
        )}
      </Modal>
    </>
  );
};
