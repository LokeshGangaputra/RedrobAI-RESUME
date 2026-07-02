import React, { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, XCircle, AlertCircle, Info, X } from "lucide-react";

export type NotificationType = "success" | "error" | "info" | "warning";

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  title?: string;
  duration?: number;
}

export interface NotificationContextType {
  showNotification: (message: string, type?: NotificationType, title?: string, duration?: number) => void;
  dismissNotification: (id: string) => void;
  success: (message: string, title?: string, duration?: number) => void;
  error: (message: string, title?: string, duration?: number) => void;
  info: (message: string, title?: string, duration?: number) => void;
  warning: (message: string, title?: string, duration?: number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const showNotification = useCallback(
    (message: string, type: NotificationType = "info", title?: string, duration = 4000) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newNotification: Notification = {
        id,
        message,
        type,
        title,
        duration,
      };

      setNotifications((prev) => [...prev, newNotification]);

      if (duration > 0) {
        setTimeout(() => {
          dismissNotification(id);
        }, duration);
      }
    },
    [dismissNotification]
  );

  const success = useCallback(
    (message: string, title?: string, duration?: number) => {
      showNotification(message, "success", title, duration);
    },
    [showNotification]
  );

  const error = useCallback(
    (message: string, title?: string, duration?: number) => {
      showNotification(message, "error", title, duration);
    },
    [showNotification]
  );

  const info = useCallback(
    (message: string, title?: string, duration?: number) => {
      showNotification(message, "info", title, duration);
    },
    [showNotification]
  );

  const warning = useCallback(
    (message: string, title?: string, duration?: number) => {
      showNotification(message, "warning", title, duration);
    },
    [showNotification]
  );

  return (
    <NotificationContext.Provider value={{ showNotification, dismissNotification, success, error, info, warning }}>
      {children}
      
      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => {
            let icon = <Info className="h-5 w-5 text-blue-500" />;
            let borderColor = "border-blue-500/30";
            let leftBorderAccent = "bg-blue-500";
            let bgGlow = "shadow-blue-500/5";
            let defaultTitle = "Information";

            if (n.type === "success") {
              icon = <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
              borderColor = "border-emerald-500/30";
              leftBorderAccent = "bg-emerald-500";
              bgGlow = "shadow-emerald-500/5";
              defaultTitle = "Success";
            } else if (n.type === "error") {
              icon = <XCircle className="h-5 w-5 text-rose-500" />;
              borderColor = "border-rose-500/30";
              leftBorderAccent = "bg-rose-500";
              bgGlow = "shadow-rose-500/5";
              defaultTitle = "Error";
            } else if (n.type === "warning") {
              icon = <AlertCircle className="h-5 w-5 text-amber-500" />;
              borderColor = "border-amber-500/30";
              leftBorderAccent = "bg-amber-500";
              bgGlow = "shadow-amber-500/5";
              defaultTitle = "Warning";
            }

            return (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 100, transition: { duration: 0.2 } }}
                className={`pointer-events-auto relative overflow-hidden flex items-start gap-3.5 p-4 rounded-xl border bg-white dark:bg-slate-900 shadow-lg ${borderColor} ${bgGlow} transition-colors duration-200`}
              >
                {/* Colored Left Accent Bar */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${leftBorderAccent}`} />

                {/* Icon Container */}
                <div className="flex-shrink-0 mt-0.5">
                  {icon}
                </div>

                {/* Text Content */}
                <div className="flex-1 pr-4 min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                    {n.title || defaultTitle}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed break-words">
                    {n.message}
                  </p>
                </div>

                {/* Dismiss Button */}
                <button
                  onClick={() => dismissNotification(n.id)}
                  className="flex-shrink-0 -mt-1 -mr-1 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Optional Progress Countdown Bar */}
                {n.duration ? (
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: n.duration / 1000, ease: "linear" }}
                    className={`absolute bottom-0 left-0 h-0.5 ${leftBorderAccent}/50`}
                  />
                ) : null}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
};
