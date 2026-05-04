import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2, Search } from "lucide-react";

export function AdminPageHeader({ eyebrow, title, description, action, className }) {
  return (
    <div className={cn("page-heading", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {action && (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          {action}
        </div>
      )}
    </div>
  );
}

export function AdminStatCard({ title, value, description, icon: Icon, color = "text-primary", tone = "bg-primary/10" }) {
  return (
    <Card className="stat-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {Icon && (
          <div className={cn("rounded-lg p-2", tone)}>
            <Icon className={cn("h-4 w-4", color)} />
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", color)}>{value}</div>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}

export function AdminToolbar({ children, className, contentClassName }) {
  return (
    <Card className={cn("soft-card", className)}>
      <CardContent className={cn("flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}

export function AdminSearchBox({ value, onChange, placeholder = "Tìm kiếm...", className }) {
  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-9 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      />
    </div>
  );
}

export function AdminEmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card className="soft-card">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        {Icon && <Icon className="mb-4 h-12 w-12 text-muted-foreground" />}
        <p className="text-lg font-medium">{title}</p>
        {description && <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  );
}

export function AdminLoadingState({ label = "Đang tải dữ liệu..." }) {
  return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function AdminActionButton({ children, icon: Icon, ...props }) {
  return (
    <Button {...props}>
      {Icon && <Icon className="mr-2 h-4 w-4" />}
      {children}
    </Button>
  );
}
