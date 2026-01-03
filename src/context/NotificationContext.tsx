'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { listenForMessages } from '@/libs/NotificationService'

export interface NotificationItem {
  id: string
  title: string
  body: string
  time: string
  read: boolean
}

interface NotificationContextType {
  notifications: NotificationItem[]
  unreadCount: number
  markAsRead: (id: string) => void
  clearAll: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  useEffect(() => {
    // Listen for FCM foreground messages
    listenForMessages((payload: any) => {
      const { title, body } = payload.notification || {}
      if (!title && !body) return

      const newNotification: NotificationItem = {
        id: Date.now().toString(),
        title,
        body,
        time: new Date().toLocaleTimeString(),
        read: false
      }

      setNotifications(prev => [newNotification, ...prev])
    })
  }, [])

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
  }

  const clearAll = () => {
    setNotifications([])
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, clearAll }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
