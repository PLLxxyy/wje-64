import { useState, useMemo } from 'react';
import { Plus, User, Phone, MapPin, Edit2, Trash2, FileText, Package } from 'lucide-react';
import { NeighborForm } from '@/components/NeighborForm';
import { Modal } from '@/components/Modal';
import { useNeighborStore } from '@/store/useNeighborStore';
import { useItemStore } from '@/store/useItemStore';
import type { Neighbor } from '@/types';
import { formatDate } from '@/utils/dateUtils';

const Neighbors = () => {
  const { neighbors, addNeighbor, updateNeighbor, deleteNeighbor } = useNeighborStore();
  const { items } = useItemStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedNeighbor, setSelectedNeighbor] = useState<Neighbor | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [neighborToDelete, setNeighborToDelete] = useState<string | null>(null);

  const neighborStats = useMemo(() => {
    return neighbors.map((neighbor) => {
      const borrowedItems = items.filter(
        (item) => item.borrowerId === neighbor.id && item.status !== 'returned'
      );
      const historyItems = items.filter(
        (item) => item.borrowerId === neighbor.id && item.status === 'returned'
      );
      return {
        ...neighbor,
        borrowedCount: borrowedItems.length,
        historyCount: historyItems.length,
      };
    });
  }, [neighbors, items]);

  const handleAddClick = () => {
    setSelectedNeighbor(null);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleEditClick = (neighbor: Neighbor) => {
    setSelectedNeighbor(neighbor);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    const hasActiveItems = items.some(
      (item) => item.borrowerId === id && item.status !== 'returned'
    );
    if (hasActiveItems) {
      alert('该邻居还有未归还的物品，请先处理完借还再删除。');
      return;
    }
    setNeighborToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (neighborToDelete) {
      deleteNeighbor(neighborToDelete);
      setNeighborToDelete(null);
      setDeleteConfirmOpen(false);
    }
  };

  const handleFormSubmit = (data: Omit<Neighbor, 'id' | 'createdAt'>) => {
    if (modalMode === 'add') {
      addNeighbor(data);
    } else if (modalMode === 'edit' && selectedNeighbor) {
      updateNeighbor(selectedNeighbor.id, data);
    }
    setModalOpen(false);
    setSelectedNeighbor(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">邻居管理</h1>
          <p className="text-gray-500 mt-1">管理您的邻居和室友名单</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 font-medium shadow-lg shadow-orange-200 transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加邻居
        </button>
      </div>

      {neighborStats.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">暂无邻居</h3>
          <p className="text-gray-500 mb-4">点击上方按钮添加您的第一位邻居</p>
          <button
            onClick={handleAddClick}
            className="inline-flex items-center px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            添加邻居
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {neighborStats.map((neighbor) => (
            <div
              key={neighbor.id}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg hover:border-orange-200 transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-xl font-bold text-white">
                      {neighbor.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{neighbor.name}</h3>
                    <p className="text-sm text-gray-500">
                      添加于 {formatDate(neighbor.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditClick(neighbor)}
                    className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(neighbor.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                {neighbor.phone && (
                  <div className="flex items-center text-gray-600">
                    <Phone className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{neighbor.phone}</span>
                  </div>
                )}
                {neighbor.address && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{neighbor.address}</span>
                  </div>
                )}
                {neighbor.note && (
                  <div className="flex items-start text-gray-600">
                    <FileText className="w-4 h-4 mr-2 mt-0.5 text-gray-400 flex-shrink-0" />
                    <span className="line-clamp-2">{neighbor.note}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-orange-500" />
                  <span className="text-sm text-gray-600">
                    借用中：<span className="font-semibold text-orange-600">{neighbor.borrowedCount}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-gray-600">
                    历史：<span className="font-semibold text-green-600">{neighbor.historyCount}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'add' ? '添加邻居' : '编辑邻居'}
        maxWidth="max-w-lg"
      >
        <NeighborForm
          neighbor={selectedNeighbor}
          onSubmit={handleFormSubmit}
          onCancel={() => setModalOpen(false)}
          mode={modalMode}
        />
      </Modal>

      <Modal
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="确认删除"
        maxWidth="max-w-md"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">确定要删除这位邻居吗？</h3>
          <p className="text-gray-500">删除后无法恢复，但历史借还记录会保留</p>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={() => setDeleteConfirmOpen(false)}
            className="flex-1 px-4 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
          >
            取消
          </button>
          <button
            onClick={confirmDelete}
            className="flex-1 px-4 py-2.5 text-white bg-red-500 hover:bg-red-600 rounded-xl font-medium transition-colors"
          >
            确认删除
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Neighbors;
