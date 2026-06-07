import { useState, useEffect } from 'react';
import { User, Phone, MapPin, FileText } from 'lucide-react';
import type { Neighbor } from '@/types';

interface NeighborFormProps {
  neighbor?: Neighbor | null;
  onSubmit: (data: Omit<Neighbor, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  mode: 'add' | 'edit';
}

export const NeighborForm = ({ neighbor, onSubmit, onCancel, mode }: NeighborFormProps) => {
  const [name, setName] = useState(neighbor?.name || '');
  const [phone, setPhone] = useState(neighbor?.phone || '');
  const [address, setAddress] = useState(neighbor?.address || '');
  const [note, setNote] = useState(neighbor?.note || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (neighbor) {
      setName(neighbor.name);
      setPhone(neighbor.phone);
      setAddress(neighbor.address);
      setNote(neighbor.note);
    }
  }, [neighbor]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = '请输入姓名';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      note: note.trim(),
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
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <User className="w-4 h-4 inline mr-1.5" />
          姓名 *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：张小明"
          className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${
            errors.name ? 'border-red-300' : 'border-gray-200'
          }`}
        />
        {renderFieldError('name')}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Phone className="w-4 h-4 inline mr-1.5" />
          联系电话
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="可选，方便联系"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <MapPin className="w-4 h-4 inline mr-1.5" />
          住址
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="例如：301室、5号楼2单元"
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FileText className="w-4 h-4 inline mr-1.5" />
          备注
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="关系描述、特点等"
          rows={3}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all resize-none"
        />
      </div>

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
          {mode === 'add' ? '添加邻居' : '保存修改'}
        </button>
      </div>
    </form>
  );
};
