import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Neighbor } from '@/types';
import { generateId } from '@/utils/dateUtils';

interface NeighborState {
  neighbors: Neighbor[];
  addNeighbor: (neighbor: Omit<Neighbor, 'id' | 'createdAt'>) => void;
  updateNeighbor: (id: string, updates: Partial<Neighbor>) => void;
  deleteNeighbor: (id: string) => void;
  getNeighborById: (id: string) => Neighbor | undefined;
  getNeighborName: (id: string | null) => string;
}

const mockNeighbors: Neighbor[] = [
  {
    id: 'neighbor-1',
    name: '张小明',
    phone: '138****1234',
    address: '301室',
    note: '隔壁邻居，人很热心',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'neighbor-2',
    name: '李华',
    phone: '139****5678',
    address: '502室',
    note: '楼上的，经常一起打球',
    createdAt: '2026-02-20T14:30:00Z',
  },
  {
    id: 'neighbor-3',
    name: '王芳',
    phone: '137****9012',
    address: '203室',
    note: '同层的宝妈',
    createdAt: '2026-03-10T08:00:00Z',
  },
  {
    id: 'neighbor-4',
    name: '赵强',
    phone: '136****3456',
    address: '401室',
    note: '程序员，周末经常在家',
    createdAt: '2026-04-05T16:00:00Z',
  },
];

export const useNeighborStore = create<NeighborState>()(
  persist(
    (set, get) => ({
      neighbors: mockNeighbors,

      addNeighbor: (neighborData) => {
        const now = new Date().toISOString();
        const newNeighbor: Neighbor = {
          ...neighborData,
          id: generateId(),
          createdAt: now,
        };
        set((state) => ({ neighbors: [...state.neighbors, newNeighbor] }));
      },

      updateNeighbor: (id, updates) => {
        set((state) => ({
          neighbors: state.neighbors.map((neighbor) =>
            neighbor.id === id ? { ...neighbor, ...updates } : neighbor
          ),
        }));
      },

      deleteNeighbor: (id) => {
        set((state) => ({
          neighbors: state.neighbors.filter((neighbor) => neighbor.id !== id),
        }));
      },

      getNeighborById: (id) => {
        return get().neighbors.find((n) => n.id === id);
      },

      getNeighborName: (id) => {
        if (!id) return '-';
        const neighbor = get().neighbors.find((n) => n.id === id);
        return neighbor?.name || '未知';
      },
    }),
    {
      name: 'neighbors-storage',
    }
  )
);
