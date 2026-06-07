import { useState, useEffect } from 'react';
import { Upload, X, User, Calendar, FileText, Package, Plus, UserPlus } from 'lucide-react';
import type { Item, ItemStatus, Neighbor } from '@/types';
import { getTodayString } from '@/utils/dateUtils';
import { compressImage } from '@/utils/exportUtils';

interface ItemFormProps {
  item?: Item | null;
  neighbors: Neighbor[];
  onSubmit: (data: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  mode: 'add' | 'edit' | 'lend' | 'return';
}

const statusOptions: { value: ItemStatus; label: string }[] = [
  { value: 'available', label: '在库' },
  { value: 'lent', label: '已借出' },
];

export const ItemForm = ({ item, neighbors, onSubmit, onCancel, mode }: ItemFormProps) => {
  const [name, setName] = useState(item?.name || '');
  const [owner, setOwner] = useState(item?.owner || '我');
  const [status, setStatus] = useState<ItemStatus>(item?.status || 'available');
  const [borrowerId, setBorrowerId] = useState(item?.borrowerId || '');
  const [lendDate, setLendDate] = useState(item?.lendDate || getTodayString());
  const [dueDate, setDueDate] = useState(item?.dueDate || '');
  const [returnDate, setReturnDate] = useState(getTodayString());
  const [notes, setNotes] = useState(item?.notes || '');
  const [photo, setPhoto] = useState<string | null>(item?.photo || null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [showAddNeighbor, setShowAddNeighbor] = useState(false);
  const [newNeighborName, setNewNeighborName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === 'lend' && item) {
      setStatus('lent');
      setLendDate(getTodayString());
    }
    if (mode === 'return') {
      setReturnDate(getTodayString());
    }
  }, [mode, item]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: '请选择图片文件' }));
      return;
    }

    try {
      setPhotoLoading(true);
      const compressed = await compressImage(file);
      setPhoto(compressed);
      setErrors((prev) => {
        const { photo, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      setErrors((prev) => ({ ...prev, photo: '图片处理失败' }));
    } finally {
      setPhotoLoading(false);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = '请输入物品名称';
    if (!owner.trim()) newErrors.owner = '请输入所有者';

    if (mode !== 'return') {
      if (status === 'lent' || mode === 'lend') {
        if (!borrowerId) newErrors.borrowerId = '请选择借用人';
        if (!lendDate) newErrors.lendDate = '请选择借出日期';
        if (!dueDate) newErrors.dueDate = '请选择约定归还日期';
        if (lendDate && dueDate && new Date(lendDate) > new Date(dueDate)) {
          newErrors.dueDate = '归还日期不能早于借出日期';
        }
      }
    }

    if (mode === 'return' && !returnDate) {
      newErrors.returnDate = '请选择归还日期';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'return' && item) {
      onSubmit({
        ...item,
        status: 'returned',
        returnDate,
      });
      return;
    }

    onSubmit({
      name: name.trim(),
      owner: owner.trim(),
      status: mode === 'lend' ? 'lent' : status,
      borrowerId: (status === 'lent' || mode === 'lend') ? borrowerId : null,
      lendDate: (status === 'lent' || mode === 'lend') ? lendDate : null,
      dueDate: (status === 'lent' || mode === 'lend') ? dueDate : null,
      returnDate: null,
      notes: notes.trim(),
      photo,
    });
  };

  const renderFieldError = (field: string) => {
    if (errors[field]) {
      return <p className="text-red-500 text-sm mt-1">{errors[field]}</p>;
    }
    return null;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {mode !== 'return' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Package className="w-4 h-4 inline mr-1.5" />
              物品名称 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：电钻、投影仪、梯子"
              className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
                errors.name ? 'border-red-300' : 'border-gray-200'
              }`}
              disabled={mode === 'lend'}
            />
            {renderFieldError('name')}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1.5" />
              所有者 *
            </label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="物品所属人"
              className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
                errors.owner ? 'border-red-300' : 'border-gray-200'
              }`}
              disabled={mode === 'lend'}
            />
            {renderFieldError('owner')}
          </div>

          {mode === 'add' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">物品状态</label>
              <div className="flex gap-3">
                {statusOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex-1 flex items-center justify-center px-4 py-2.5 border-2 rounded-xl cursor-pointer transition-all ${
                      status === opt.value
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-200 hover:border-orange-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={status === opt.value}
                      onChange={(e) => setStatus(e.target.value as ItemStatus)}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {(status === 'lent' || mode === 'lend') && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1.5" />
                  借用人 *
                </label>
                <div className="flex gap-2">
                  <select
                    value={borrowerId}
                    onChange={(e) => setBorrowerId(e.target.value)}
                    className={`flex-1 px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all appearance-none cursor-pointer ${
                      errors.borrowerId ? 'border-red-300' : 'border-gray-200'
                    }`}
                  >
                    <option value="">请选择借用人</option>
                    {neighbors.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowAddNeighbor(true)}
                    className="px-3 py-2.5 text-orange-600 hover:bg-orange-50 border border-orange-200 rounded-xl transition-all"
                    title="添加邻居"
                  >
                    <UserPlus className="w-5 h-5" />
                  </button>
                </div>
                {renderFieldError('borrowerId')}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1.5" />
                    借出日期 *
                  </label>
                  <input
                    type="date"
                    value={lendDate}
                    onChange={(e) => setLendDate(e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
                      errors.lendDate ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  {renderFieldError('lendDate')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1.5" />
                    约定归还 *
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
                      errors.dueDate ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  {renderFieldError('dueDate')}
                </div>
              </div>
            </>
          )}

          {showAddNeighbor && (
            <div className="bg-orange-50 rounded-xl p-4 border border-orange-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">快速添加邻居</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNeighborName}
                  onChange={(e) => setNewNeighborName(e.target.value)}
                  placeholder="输入姓名"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newNeighborName.trim()) {
                      const newId = Date.now().toString(36);
                      const event = new CustomEvent('addNeighbor', {
                        detail: { id: newId, name: newNeighborName.trim(), phone: '', address: '', note: '' }
                      });
                      window.dispatchEvent(event);
                      setBorrowerId(newId);
                      setNewNeighborName('');
                      setShowAddNeighbor(false);
                    }
                  }}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddNeighbor(false);
                    setNewNeighborName('');
                  }}
                  className="px-3 py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-1.5" />
              备注
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="物品使用说明、注意事项等"
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all resize-none"
              disabled={mode === 'lend'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">物品照片</label>
            {photo ? (
              <div className="relative">
                <img
                  src={photo}
                  alt="预览"
                  className="w-full max-h-48 object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-all">
                {photoLoading ? (
                  <div className="text-gray-500">处理中...</div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-500">点击上传照片</span>
                    <span className="text-xs text-gray-400 mt-1">支持 JPG、PNG，自动压缩</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
            {renderFieldError('photo')}
          </div>
        </>
      )}

      {mode === 'return' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1.5" />
            实际归还日期 *
          </label>
          <input
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
              errors.returnDate ? 'border-red-300' : 'border-gray-200'
            }`}
          />
          {renderFieldError('returnDate')}
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
        >
          取消
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-3 text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-xl font-medium shadow-lg shadow-orange-200 transition-all"
        >
          {mode === 'add' && '添加物品'}
          {mode === 'edit' && '保存修改'}
          {mode === 'lend' && '确认借出'}
          {mode === 'return' && '确认归还'}
        </button>
      </div>
    </form>
  );
};
