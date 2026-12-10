// Verification assertions for Sri Bounce Ladies Parlour Firestore Rules ("Dirty Dozen")
export const DIRTY_DOZEN_SPECS = [
  { id: 1, path: '/bookings', operation: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 2, path: '/bookings/SB-2026-104', operation: 'get', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 3, path: '/customers', operation: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 4, path: '/bookingReceipts', operation: 'list', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 5, path: '/bookings/SB-2026-999', operation: 'create', payload: { status: 'Confirmed', paymentStatus: 'Paid' }, expected: 'PERMISSION_DENIED' },
  { id: 6, path: '/bookings/SB-2026-999', operation: 'create', payload: { isAdminApproved: true }, expected: 'PERMISSION_DENIED' },
  { id: 7, path: '/bookings/SB-2026-999', operation: 'create', payload: { createdAt: '1999-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { id: 8, path: '/bookings/SB-2026-999', operation: 'create', note: 'Missing bookedSlots batch doc', expected: 'PERMISSION_DENIED' },
  { id: 9, path: '/bookingReceipts/SB-2026-104_9876543210', operation: 'update', payload: { status: 'Confirmed' }, expected: 'PERMISSION_DENIED' },
  { id: 10, path: '/bookingReceipts/SB-2026-104_9876543210', operation: 'update', note: 'Existing status Cancelled', expected: 'PERMISSION_DENIED' },
  { id: 11, path: '/customers/cust-1', operation: 'get', auth: { email: 'sribounceladiesparlour@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { id: 12, path: '/admins/uid-attacker', operation: 'create', auth: { email: 'user@example.com', email_verified: true }, expected: 'PERMISSION_DENIED' },
] as const;
