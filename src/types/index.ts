export type ItemStatus = 'available' | 'lent' | 'returned' | 'overdue';

export type UrgencyLevel = 'overdue' | 'dueSoon' | 'normal' | 'available';

export interface Item {
  id: string;
  name: string;
  owner: string;
  status: ItemStatus;
  borrowerId: string | null;
  lendDate: string | null;
  dueDate: string | null;
  returnDate: string | null;
  notes: string;
  photo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Neighbor {
  id: string;
  name: string;
  phone: string;
  address: string;
  note: string;
  createdAt: string;
}

export interface ItemWithBorrower extends Item {
  borrowerName: string | null;
  urgency: UrgencyLevel;
  daysUntilDue: number;
}

export type ExportFormat = 'csv' | 'json';

export type SortField = 'dueDate' | 'name' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface FilterOptions {
  status?: ItemStatus;
  borrowerId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}
