import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Item, ItemStatus, FilterOptions, ItemWithBorrower, UrgencyLevel } from '@/types';
import { generateId, getUrgencyLevel, getDaysUntilDue, isOverdue } from '@/utils/dateUtils';

interface ItemState {
  items: Item[];
  filterOptions: FilterOptions;
  addItem: (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateItem: (id: string, updates: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  lendItem: (id: string, borrowerId: string, lendDate: string, dueDate: string) => void;
  returnItem: (id: string, returnDate: string) => void;
  setFilterOptions: (options: FilterOptions) => void;
  checkOverdueItems: () => void;
  getItemsWithBorrower: (neighbors: { id: string; name: string }[]) => ItemWithBorrower[];
  getSortedReminderItems: (neighbors: { id: string; name: string }[]) => ItemWithBorrower[];
  getStatistics: () => {
    available: number;
    lent: number;
    overdue: number;
    dueSoon: number;
  };
}

const urgencyPriority: Record<UrgencyLevel, number> = {
  overdue: 0,
  dueSoon: 1,
  normal: 2,
  available: 3,
};

const mockItems: Item[] = [
  {
    id: generateId(),
    name: '电钻',
    owner: '我',
    status: 'overdue',
    borrowerId: 'neighbor-1',
    lendDate: '2026-05-20',
    dueDate: '2026-06-01',
    returnDate: null,
    notes: '带钻头的，用完请清理干净',
    photo: null,
    createdAt: '2026-05-20T10:00:00Z',
    updatedAt: '2026-05-20T10:00:00Z',
  },
  {
    id: generateId(),
    name: '折叠梯',
    owner: '我',
    status: 'lent',
    borrowerId: 'neighbor-2',
    lendDate: '2026-06-05',
    dueDate: '2026-06-08',
    returnDate: null,
    notes: '1.5米高，注意安全',
    photo: null,
    createdAt: '2026-06-01T14:30:00Z',
    updatedAt: '2026-06-05T09:00:00Z',
  },
  {
    id: generateId(),
    name: '电动螺丝刀',
    owner: '我',
    status: 'lent',
    borrowerId: 'neighbor-3',
    lendDate: '2026-06-06',
    dueDate: '2026-06-15',
    returnDate: null,
    notes: '博世牌，配多种批头',
    photo: null,
    createdAt: '2026-06-02T08:00:00Z',
    updatedAt: '2026-06-06T11:00:00Z',
  },
  {
    id: generateId(),
    name: '投影仪',
    owner: '我',
    status: 'available',
    borrowerId: null,
    lendDate: null,
    dueDate: null,
    returnDate: null,
    notes: '极米H3S，含幕布和遥控器',
    photo: null,
    createdAt: '2026-05-15T16:00:00Z',
    updatedAt: '2026-05-15T16:00:00Z',
  },
  {
    id: generateId(),
    name: '烧烤架',
    owner: '我',
    status: 'available',
    borrowerId: null,
    lendDate: null,
    dueDate: null,
    returnDate: null,
    notes: '大号不锈钢烧烤架，适合5-8人',
    photo: null,
    createdAt: '2026-05-10T12:00:00Z',
    updatedAt: '2026-05-10T12:00:00Z',
  },
  {
    id: generateId(),
    name: '急救箱',
    owner: '我',
    status: 'returned',
    borrowerId: 'neighbor-1',
    lendDate: '2026-05-25',
    dueDate: '2026-05-26',
    returnDate: '2026-05-26',
    notes: '急用，用完及时归还',
    photo: null,
    createdAt: '2026-05-01T09:00:00Z',
    updatedAt: '2026-05-26T18:00:00Z',
  },
  {
    id: generateId(),
    name: '手推车',
    owner: '我',
    status: 'returned',
    borrowerId: 'neighbor-2',
    lendDate: '2026-05-28',
    dueDate: '2026-05-30',
    returnDate: '2026-05-30',
    notes: '搬家用，承重约100kg',
    photo: null,
    createdAt: '2026-04-20T10:00:00Z',
    updatedAt: '2026-05-30T20:00:00Z',
  },
];

export const useItemStore = create<ItemState>()(
  persist(
    (set, get) => ({
      items: mockItems,
      filterOptions: {},

      addItem: (itemData) => {
        const now = new Date().toISOString();
        const newItem: Item = {
          ...itemData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ items: [newItem, ...state.items] }));
      },

      updateItem: (id, updates) => {
        const now = new Date().toISOString();
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates, updatedAt: now } : item
          ),
        }));
      },

      deleteItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      lendItem: (id, borrowerId, lendDate, dueDate) => {
        const now = new Date().toISOString();
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: 'lent',
                  borrowerId,
                  lendDate,
                  dueDate,
                  returnDate: null,
                  updatedAt: now,
                }
              : item
          ),
        }));
      },

      returnItem: (id, returnDate) => {
        const now = new Date().toISOString();
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: 'returned',
                  returnDate,
                  updatedAt: now,
                }
              : item
          ),
        }));
      },

      setFilterOptions: (options) => {
        set({ filterOptions: options });
      },

      checkOverdueItems: () => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.status === 'lent' && isOverdue(item.dueDate, item.status)) {
              return { ...item, status: 'overdue' as ItemStatus };
            }
            return item;
          }),
        }));
      },

      getItemsWithBorrower: (neighbors) => {
        const { items } = get();
        return items.map((item) => {
          const borrower = neighbors.find((n) => n.id === item.borrowerId);
          return {
            ...item,
            borrowerName: borrower?.name || null,
            urgency: getUrgencyLevel(item.dueDate, item.status),
            daysUntilDue: getDaysUntilDue(item.dueDate),
          };
        });
      },

      getSortedReminderItems: (neighbors) => {
        const items = get().getItemsWithBorrower(neighbors);
        const activeItems = items.filter(
          (item) => item.status === 'lent' || item.status === 'overdue'
        );
        return activeItems.sort((a, b) => {
          const priorityA = urgencyPriority[a.urgency];
          const priorityB = urgencyPriority[b.urgency];
          if (priorityA !== priorityB) return priorityA - priorityB;
          return new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime();
        });
      },

      getStatistics: () => {
        const { items } = get();
        return {
          available: items.filter((item) => item.status === 'available').length,
          lent: items.filter((item) => item.status === 'lent').length,
          overdue: items.filter((item) => item.status === 'overdue').length,
          dueSoon: items.filter(
            (item) =>
              item.status === 'lent' &&
              item.dueDate &&
              getDaysUntilDue(item.dueDate) >= 0 &&
              getDaysUntilDue(item.dueDate) <= 3
          ).length,
        };
      },
    }),
    {
      name: 'lending-items-storage',
    }
  )
);
