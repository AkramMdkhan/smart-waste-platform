"use client";

import { Bell, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Item = {
  _id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

const POLL_MS = 30_000;

function timeAgo(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return `${Math.floor(seconds / 86400)} d ago`;
}

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  // check for new notifications every 30 seconds (no WebSockets needed)
  useEffect(() => {
    let cancelled = false;

    const check = () =>
      api<{ unread: number }>("/notifications/unread-count")
        .then((data) => {
          if (!cancelled) setUnread(data.unread);
        })
        .catch(() => {
          // a missed check is fine, the next one will catch up
        });

    check();
    const timer = setInterval(check, POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  async function loadList() {
    setFailed(false);
    try {
      const data = await api<{ items: Item[]; unread: number }>("/notifications?limit=15");
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      setFailed(true);
    }
  }

  function handleOpen(next: boolean) {
    setOpen(next);
    if (next) loadList();
  }

  async function openItem(item: Item) {
    setOpen(false);

    if (!item.isRead) {
      setItems((current) =>
        current?.map((entry) => (entry._id === item._id ? { ...entry, isRead: true } : entry)) ??
        null,
      );
      setUnread((count) => Math.max(0, count - 1));
      api(`/notifications/${item._id}/read`, { method: "PATCH" }).catch(() => {});
    }

    if (item.link) router.push(item.link);
  }

  async function markAllRead() {
    setItems((current) => current?.map((entry) => ({ ...entry, isRead: true })) ?? null);
    setUnread(0);
    api("/notifications/read-all", { method: "PATCH" }).catch(() => {});
  }

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className={cn(buttonVariants({ variant: "outline", size: "icon" }), "relative rounded-lg")}
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold leading-5 text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[22rem] max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Notifications</p>
          <Button
            variant="ghost"
            size="sm"
            disabled={unread === 0}
            onClick={markAllRead}
            className="h-8 gap-1 text-xs"
          >
            <CheckCheck className="size-3.5" />
            Mark all as read
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {items === null && !failed && (
            <div className="space-y-3 p-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          )}

          {failed && (
            <p className="p-6 text-center text-sm text-muted-foreground">
              Notifications could not be loaded.
            </p>
          )}

          {items !== null && items.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">
              You have no notifications yet.
            </p>
          )}

          {items?.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => openItem(item)}
              className={cn(
                "flex w-full gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-accent",
                !item.isRead && "bg-primary/5",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  item.isRead ? "bg-transparent" : "bg-primary",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{item.title}</span>
                <span className="block text-sm text-muted-foreground">{item.message}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {timeAgo(item.createdAt)}
                </span>
              </span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}