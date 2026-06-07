import type { Item, Neighbor, ExportFormat } from '@/types';

const statusMap: Record<string, string> = {
  available: '在库',
  lent: '已借出',
  returned: '已归还',
  overdue: '逾期未还',
};

const getBorrowerName = (borrowerId: string | null, neighbors: Neighbor[]): string => {
  if (!borrowerId) return '-';
  const neighbor = neighbors.find((n) => n.id === borrowerId);
  return neighbor?.name || '未知';
};

export const exportToJSON = (items: Item[], neighbors: Neighbor[]): void => {
  const data = {
    exportDate: new Date().toISOString(),
    version: '1.0',
    items,
    neighbors,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  link.href = url;
  link.download = `邻里借还数据_${timestamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (items: Item[], neighbors: Neighbor[]): void => {
  const headers = [
    '物品名称',
    '所有者',
    '状态',
    '借用人',
    '借出日期',
    '约定归还日期',
    '实际归还日期',
    '备注',
    '创建时间',
    '更新时间',
  ];

  const rows = items.map((item) => [
    item.name,
    item.owner,
    statusMap[item.status] || item.status,
    getBorrowerName(item.borrowerId, neighbors),
    item.lendDate || '',
    item.dueDate || '',
    item.returnDate || '',
    item.notes || '',
    item.createdAt,
    item.updatedAt,
  ]);

  const csvContent = [
    ['\uFEFF' + headers.join(',')],
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  link.href = url;
  link.download = `邻里借还数据_${timestamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportData = (
  format: ExportFormat,
  items: Item[],
  neighbors: Neighbor[]
): void => {
  if (format === 'json') {
    exportToJSON(items, neighbors);
  } else {
    exportToCSV(items, neighbors);
  }
};

export const compressImage = (
  file: File,
  maxSizeMB: number = 2,
  maxWidth: number = 800
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法创建画布上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.8;
        let result = canvas.toDataURL('image/jpeg', quality);
        const maxSizeBytes = maxSizeMB * 1024 * 1024;

        while (result.length > maxSizeBytes && quality > 0.1) {
          quality -= 0.1;
          result = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(result);
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
};
