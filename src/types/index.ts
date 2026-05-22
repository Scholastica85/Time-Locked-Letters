export interface Letter {
  id: string;
  recipient: string;
  content: string;
  unlockAt: string; // ISO String representation of the unlock date/time
  createdAt: string; // ISO String representation of the creation date/time
}
