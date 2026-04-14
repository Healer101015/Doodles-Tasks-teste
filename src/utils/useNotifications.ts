import { useState, useCallback, useEffect, useRef } from 'react';
import { TaskAPI } from './taskService';

export interface Notification {
    id: string;
    type: 'error' | 'warning' | 'info';
    title: string;
    message: string;
    taskId?: string;
    leaving?: boolean;
}

export function useNotifications(tasks: TaskAPI[]) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const shownRef = useRef<Set<string>>(new Set());

    const addNotification = useCallback((notif: Omit<Notification, 'id'>) => {
        const id = Math.random().toString(36).slice(2, 8);
        setNotifications(prev => [...prev, { ...notif, id }]);
        // Auto-dismiss after 7 seconds
        setTimeout(() => dismissNotification(id), 7000);
    }, []);

    const dismissNotification = useCallback((id: string) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, leaving: true } : n)
        );
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 300);
    }, []);

    // Check for overdue and upcoming tasks
    useEffect(() => {
        if (!tasks.length) return;

        const now = new Date();

        tasks.forEach(task => {
            if (task.completed || task.archived) return;
            if (!task.dueDate) return;

            const due = new Date(task.dueDate);
            const diffMs = due.getTime() - now.getTime();
            const diffMin = diffMs / 60000;

            // Key for deduplication
            const overdueKey = `overdue_${task._id}`;
            const soonKey30 = `soon30_${task._id}`;
            const soonKey60 = `soon60_${task._id}`;

            // Already overdue
            if (diffMs < 0 && !shownRef.current.has(overdueKey)) {
                shownRef.current.add(overdueKey);
                addNotification({
                    type: 'error',
                    title: '⚠️ Tarefa atrasada!',
                    message: `"${task.title}" estava prevista para ${due.toLocaleDateString('pt-BR')}`,
                    taskId: task._id,
                });
            }

            // Due in 30 minutes
            if (diffMin > 0 && diffMin <= 30 && !shownRef.current.has(soonKey30)) {
                shownRef.current.add(soonKey30);
                addNotification({
                    type: 'warning',
                    title: '⏰ Vence em 30 minutos!',
                    message: `"${task.title}" — ${due.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                    taskId: task._id,
                });
            }

            // Due in 1 hour
            if (diffMin > 30 && diffMin <= 60 && !shownRef.current.has(soonKey60)) {
                shownRef.current.add(soonKey60);
                addNotification({
                    type: 'info',
                    title: '📅 Vence em 1 hora',
                    message: `"${task.title}" — ${due.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
                    taskId: task._id,
                });
            }
        });
    }, [tasks, addNotification]);

    // Request browser notification permission
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Send browser notification for critical tasks
    const sendBrowserNotif = useCallback((title: string, body: string) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body, icon: '/favicon.ico' });
        }
    }, []);

    return { notifications, dismissNotification, addNotification, sendBrowserNotif };
}
