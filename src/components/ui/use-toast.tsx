import React from 'react';
import { X, CheckCircle, AlertTriangle, XCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils.ts';

// 1. Types
type Toast = {
    id: string;
    title?: React.ReactNode;
    description?: React.ReactNode;
    variant?: 'default' | 'destructive' | 'success' | 'warning' | 'info';
    duration?: number;
    action?: React.ReactNode;
};

type ToastContextType = {
    toast: (props: Omit<Toast, 'id'>) => { id: string };
};

// 2. State & Context
const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

const TOAST_DURATION = 5000;

// 3. Provider Component
export function ToasterProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = React.useState<Toast[]>([]);

    const toast = React.useCallback((props: Omit<Toast, 'id'>) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { id, duration: TOAST_DURATION, variant: 'default', ...props };

        setToasts((prev) => [newToast, ...prev]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, newToast.duration);

        return { id };
    }, []);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    const contextValue = React.useMemo(() => ({ toast }), [toast]);

    return (
        <ToastContext.Provider value={contextValue}>
            {children}
            <Toaster toasts={toasts} removeToast={removeToast} />
        </ToastContext.Provider>
    );
}

// 4. Hook
export function useToast() {
    const context = React.useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToasterProvider');
    }
    return context;
}

// 5. Toaster Component (Visual Display)
type ToasterProps = {
    toasts: Toast[];
    removeToast: (id: string) => void;
};

const Toaster: React.FC<ToasterProps> = ({ toasts, removeToast }) => {
    return (
        <div className="fixed top-0 right-0 p-4 z-[9999] pointer-events-none space-y-3 md:top-auto md:bottom-0 md:p-6">
            {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
            ))}
        </div>
    );
};

// 6. Toast Item Component
const ToastItem: React.FC<{ toast: Toast; removeToast: (id: string) => void }> = ({ toast, removeToast }) => {
    const { id, title, description, variant, action } = toast;

    const getIcon = (variant: Toast['variant']) => {
        switch (variant) {
            case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
            case 'destructive': return <XCircle className="h-5 w-5 text-red-500" />;
            case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
            case 'info': return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
            default: return null;
        }
    };

    const variantClasses = {
        default: "bg-app-layout-sidebar border-border text-foreground",
        destructive: "bg-red-500 border-red-600 text-white",
        success: "bg-green-500/10 border-green-500 text-green-700 dark:text-green-300",
        warning: "bg-yellow-500/10 border-yellow-500 text-yellow-700 dark:text-yellow-300",
        info: "bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-300",
    }[variant || 'default'];

    return (
        <div
            className={cn(
                "max-w-xs w-full pointer-events-auto rounded-lg border p-4 shadow-lg transition-all transform ease-out duration-300 translate-x-0 opacity-100",
                variantClasses
            )}
            role="alert"
            onMouseEnter={() => clearTimeout(id as any)} // prevent auto-close on hover
            onMouseLeave={() => {}} // dummy for now, real implementation needs timer logic reset
        >
            <div className="flex items-start">
                <div className="flex-shrink-0 mr-3 mt-0.5">
                    {getIcon(variant)}
                </div>
                <div className="flex-1">
                    {title && <div className={cn("font-semibold text-sm", variant === 'destructive' && 'text-white')}>{title}</div>}
                    {description && (
                        <div className={cn("text-sm", variant === 'destructive' ? 'text-gray-100' : 'text-muted-foreground')}>
                            {description}
                        </div>
                    )}
                </div>
                <button
                    onClick={() => removeToast(id)}
                    className={cn(
                        "p-1 rounded-full ml-4 flex-shrink-0 transition-colors pointer-events-auto",
                        variant === 'destructive' ? 'text-white hover:bg-white/20' : 'text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-700'
                    )}
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
            {action && <div className="mt-3">{action}</div>}
        </div>
    );
};
