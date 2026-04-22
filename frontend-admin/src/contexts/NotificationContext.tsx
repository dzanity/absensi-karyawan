import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { notification as antNotification } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { Notification } from '../types';

interface NotifCtxType {
  notifications: Notification[];
  unreadCount: number;
  markAllRead: () => void;
}

const NotificationContext = createContext<NotifCtxType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) return;

    const s = io('http://localhost:3000/notifications', {
      auth: { token },
      transports: ['websocket'],
    });

    s.on('connect', () => console.log('Socket.IO connected'));
    s.on('profile_updated', (data: any) => {
      const notif: Notification = {
        id: Date.now().toString(),
        employeeName: data.employeeName,
        message: data.message,
        timestamp: data.timestamp,
        read: false,
      };
      setNotifications((prev) => [notif, ...prev].slice(0, 50));
      antNotification.info({
        message: 'Perubahan Profil Karyawan',
        description: data.message,
        icon: <BellOutlined style={{ color: '#667eea' }} />,
        placement: 'topRight',
        duration: 5,
      });
    });

    s.on('disconnect', () => console.log('Socket.IO disconnected'));
    setSocket(s);
    return () => { s.disconnect(); };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
