"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Send } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

interface Notif {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

interface Recipient {
  id: string;
  name: string;
  email: string;
}

export default function NotificationsAndCommsPage() {
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [msgForm, setMsgForm] = useState({ recipientId: "", title: "", message: "" });
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch("/api/portal/notifications")
      .then((r) => r.json())
      .then((d) => {
        setNotifications(d.notifications || []);
        const recips: Recipient[] = d.recipients || [];
        setRecipients(recips);
        if (recips.length && !msgForm.recipientId) {
          setMsgForm((f) => ({ ...f, recipientId: recips[0].id }));
        }
      });
  }, [msgForm.recipientId]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (notificationId?: string, markAll = false) => {
    await fetch("/api/portal/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId, markAll }),
    });
    load();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNote(null);
    const res = await fetch("/api/portal/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msgForm),
    });
    if (res.ok) {
      setMsgForm((f) => ({ ...f, title: "", message: "" }));
      setStatusNote("Dispatched internal notification & recorded in audit trail.");
      load();
    }
  };

  return (
    <PortalShell
      title="Module 15: Notification Center & Internal Communications"
      subtitle="System alerts, CRM/automation notifications, and audited internal messaging"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <Bell className="h-4 w-4 text-gold-500" /> Inbox ({notifications.filter((n) => !n.isRead).length} unread)
            </div>
            <button onClick={() => markRead(undefined, true)} className="btn-secondary py-1 px-2.5 text-xs">
              <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
            </button>
          </div>

          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-lg border p-3 text-xs ${
                    n.isRead
                      ? "border-slate-200 opacity-75 dark:border-charcoal-800"
                      : "border-gold-500/50 bg-gold-500/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{n.title}</span>
                    <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-slate-400">{n.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    {n.link && (
                      <Link href={n.link} className="text-gold-500 hover:underline font-semibold">
                        Open Related Record →
                      </Link>
                    )}
                    {!n.isRead && (
                      <button onClick={() => markRead(n.id, false)} className="text-slate-400 hover:text-white">
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {recipients.length > 0 && (
          <form onSubmit={sendMessage} className="card space-y-3 h-fit">
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <Send className="h-4 w-4 text-gold-500" /> Send Internal Dispatch
            </div>
            {statusNote && <div className="text-xs text-emerald-500">{statusNote}</div>}
            <select className="input-field text-xs" value={msgForm.recipientId} onChange={(e) => setMsgForm({ ...msgForm, recipientId: e.target.value })}>
              {recipients.map((r) => (
                <option key={r.id} value={r.id}>{r.name} ({r.email})</option>
              ))}
            </select>
            <input required className="input-field text-xs" placeholder="Subject / Meeting Notice" value={msgForm.title} onChange={(e) => setMsgForm({ ...msgForm, title: e.target.value })} />
            <textarea required rows={4} className="input-field text-xs" placeholder="Message or meeting link details..." value={msgForm.message} onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })} />
            <button type="submit" className="btn-gold text-xs w-full">Dispatch Notification</button>
          </form>
        )}
      </div>
    </PortalShell>
  );
}
