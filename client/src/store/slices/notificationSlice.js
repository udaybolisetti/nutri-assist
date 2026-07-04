import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    loading: false,
  },
  reducers: {
    setNotifications: (state, action) => {
      state.items = action.payload.notifications;
      state.unreadCount = action.payload.unreadCount;
    },
    addNotification: (state, action) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    markRead: (state, action) => {
      const ids = action.payload;
      state.items = state.items.map(n =>
        ids.includes(n._id) ? { ...n, read: true } : n
      );
      state.unreadCount = state.items.filter(n => !n.read).length;
    },
    markAllRead: (state) => {
      state.items = state.items.map(n => ({ ...n, read: true }));
      state.unreadCount = 0;
    },
    removeNotification: (state, action) => {
      state.items = state.items.filter(n => n._id !== action.payload);
      state.unreadCount = state.items.filter(n => !n.read).length;
    },
    setLoading: (state, action) => { state.loading = action.payload; },
  },
});

export const { setNotifications, addNotification, markRead, markAllRead, removeNotification, setLoading } = notificationSlice.actions;
export default notificationSlice.reducer;
