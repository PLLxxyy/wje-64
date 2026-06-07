import { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ItemCard } from '@/components/ItemCard';
import { ItemForm } from '@/components/ItemForm';
import { Modal } from '@/components/Modal';
import { FilterBar } from '@/components/FilterBar';
import { useItemStore } from '@/store/useItemStore';
import { useNeighborStore } from '@/store/useNeighborStore';
import type { Item, FilterOptions } from '@/types';

const Items = () => {
  const {
    items,
    filterOptions,
    addItem,
    updateItem,
    deleteItem,
    lendItem,
    returnItem,
    setFilterOptions,
    getItemsWithBorrower,
  } = useItemStore();
  const { neighbors, addNeighbor } = useNeighborStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'lend' | 'return'>('add');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    const handleAddNeighbor = (e: Event) => {
      const customEvent = e as CustomEvent;
      addNeighbor(customEvent.detail);
    };
    window.addEventListener('addNeighbor', handleAddNeighbor);
    return () => window.removeEventListener('addNeighbor', handleAddNeighbor);
  }, [addNeighbor]);

  const itemsWithBorrower = useMemo(
    () => getItemsWithBorrower(neighbors),
    [getItemsWithBorrower, neighbors]
  );

  const filteredItems = useMemo(() => {
    return itemsWithBorrower.filter((item) => {
      if (item.status === 'returned') return false;
      if (filterOptions.status && item.status !== filterOptions.status) return false;
      if (filterOptions.borrowerId && item.borrowerId !== filterOptions.borrowerId) return false;
      if (filterOptions.search) {
        const searchLower = filterOptions.search.toLowerCase();
        if (
          !item.name.toLowerCase().includes(searchLower) &&
          !item.notes.toLowerCase().includes(searchLower) &&
          !item.borrowerName?.toLowerCase().includes(searchLower)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [itemsWithBorrower, filterOptions]);

  const handleAddClick = () => {
    setSelectedItem(null);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleEditClick = (item: Item) => {
    setSelectedItem(item);
    setModalMode('edit');
    setModalOpen(true);
  };

  const handleLendClick = (item: Item) => {
    setSelectedItem(item);
    setModalMode('lend');
    setModalOpen(true);
  };

  const handleReturnClick = (item: Item) => {
    setSelectedItem(item);
    setModalMode('return');
    setModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setItemToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      deleteItem(itemToDelete);
      setItemToDelete(null);
      setDeleteConfirmOpen(false);
    }
  };

  const handleFormSubmit = (data: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (modalMode === 'add') {
      addItem(data);
    } else if (modalMode === 'edit' && selectedItem) {
      updateItem(selectedItem.id, data);
    } else if (modalMode === 'lend' && selectedItem) {
      lendItem(selectedItem.id, data.borrowerId!, data.lendDate!, data.dueDate!);
    } else if (modalMode === 'return' && selectedItem) {
      returnItem(selectedItem.id, data.returnDate!);
    }
    setModalOpen(false);
    setSelectedItem(null);
  };

  const getModalTitle = () => {
    switch (modalMode) {
      case 'add': return '添加物品';
      case 'edit': return '编辑物品';
      case 'lend': return `借出 ${selectedItem?.name}`;
      case 'return': return `归还 ${selectedItem?.name}`;
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">物品管理</h1>
          <p className="text-gray-500 mt-1">管理所有物品及其借还状态</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 font-medium shadow-lg shadow-orange-200 transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          添加物品
        </button>
      </div>

      <FilterBar
        filters={filterOptions}
        onFilterChange={setFilterOptions}
        showStatusFilter
        showBorrowerFilter
        neighbors={neighbors}
      />

      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">暂无物品</h3>
          <p className="text-gray-500 mb-4">点击上方按钮添加您的第一个物品</p>
          <button
            onClick={handleAddClick}
            className="inline-flex items-center px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            添加物品
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={() => handleEditClick(item)}
              onDelete={() => handleDeleteClick(item.id)}
              onLend={() => handleLendClick(item)}
              onReturn={() => handleReturnClick(item)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={getModalTitle()}
        maxWidth="max-w-xl"
      >
        <ItemForm
          item={selectedItem}
          neighbors={neighbors}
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
          <h3 className="text-lg font-semibold text-gray-800 mb-2">确定要删除这个物品吗？</h3>
          <p className="text-gray-500">删除后无法恢复，请谨慎操作</p>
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

export default Items;
