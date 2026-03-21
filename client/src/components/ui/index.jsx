import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

// Button
export const Button = ({ className, variant = 'primary', size = 'md', loading, children, ...props }) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    destructive: 'btn-destructive',
    gold: 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gold text-gold-foreground font-semibold text-sm transition-all duration-200 hover:bg-gold/90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
  };
  const sizes = { sm: 'px-4 py-2 text-xs', md: '', lg: 'px-8 py-4 text-base' };

  return (
    <button
      className={cn(variants[variant], sizes[size], className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
};

// Input
export const Input = ({ className, label, error, hint, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-foreground">{label}</label>}
    <input className={cn('input-field', error && 'border-destructive focus:ring-destructive/30', className)} {...props} />
    {error && <p className="text-xs text-destructive">{error}</p>}
    {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
  </div>
);

// Textarea
export const Textarea = ({ className, label, error, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-foreground">{label}</label>}
    <textarea className={cn('input-field resize-none', error && 'border-destructive', className)} {...props} />
    {error && <p className="text-xs text-destructive">{error}</p>}
  </div>
);

// Select
export const Select = ({ className, label, error, children, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-foreground">{label}</label>}
    <select className={cn('input-field', error && 'border-destructive', className)} {...props}>
      {children}
    </select>
    {error && <p className="text-xs text-destructive">{error}</p>}
  </div>
);

// Card
export const Card = ({ className, hover, children, ...props }) => (
  <div className={cn(hover ? 'card-hover' : 'card', className)} {...props}>{children}</div>
);

// Badge
export const Badge = ({ variant = 'gray', className, children }) => {
  const variants = { green: 'badge-green', gold: 'badge-gold', red: 'badge-red', gray: 'badge-gray' };
  return <span className={cn(variants[variant], className)}>{children}</span>;
};

// Spinner
export const Spinner = ({ size = 'md', className }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={cn('border-2 border-primary/20 border-t-primary rounded-full animate-spin', sizes[size], className)} />
  );
};

// Modal
export const Modal = ({ open, onClose, title, children, className }) => {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className={cn('relative glass-strong rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in', className)}>
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-2 rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// Toast
const toastIcons = { success: CheckCircle, error: AlertCircle, info: Info, warning: AlertTriangle };
const toastStyles = {
  success: 'border-primary/30 bg-primary/10 text-primary',
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  info: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  warning: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
};

export const Toast = ({ message, type = 'success', onClose }) => {
  const Icon = toastIcons[type];
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={cn('flex items-center gap-3 px-4 py-3 rounded-xl border glass-strong animate-slide-down min-w-72 max-w-sm', toastStyles[type])}>
      <Icon className="w-4 h-4 shrink-0" />
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 transition-opacity"><X className="w-3.5 h-3.5" /></button>
    </div>
  );
};

// ToastContainer
export const ToastContainer = ({ toasts, removeToast }) => (
  <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
    {toasts.map(t => <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />)}
  </div>
);

// Skeleton
export const Skeleton = ({ className }) => <div className={cn('skeleton', className)} />;

// Empty state
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
    {Icon && <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center"><Icon className="w-8 h-8 text-muted-foreground" /></div>}
    <div>
      <p className="font-semibold text-foreground">{title}</p>
      {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
    </div>
    {action}
  </div>
);

// Pagination
export const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2">
      <Button variant="secondary" size="sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>Previous</Button>
      <span className="text-sm text-muted-foreground px-3">Page {page} of {totalPages}</span>
      <Button variant="secondary" size="sm" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>Next</Button>
    </div>
  );
};

// Stat Card
export const StatCard = ({ label, value, icon: Icon, trend, color = 'primary' }) => {
  const colors = { primary: 'text-primary bg-primary/10', gold: 'text-yellow-400 bg-yellow-400/10', red: 'text-destructive bg-destructive/10', blue: 'text-blue-400 bg-blue-400/10' };
  return (
    <Card className="flex items-center gap-4">
      {Icon && <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', colors[color])}><Icon className="w-6 h-6" /></div>}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        {trend && <p className="text-xs text-muted-foreground mt-0.5">{trend}</p>}
      </div>
    </Card>
  );
};

// Confirm Dialog
export const ConfirmDialog = ({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', variant = 'destructive', loading }) => (
  <Modal open={open} onClose={onClose} title={title} className="max-w-sm">
    <p className="text-muted-foreground text-sm mb-6">{description}</p>
    <div className="flex gap-3 justify-end">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
    </div>
  </Modal>
);
