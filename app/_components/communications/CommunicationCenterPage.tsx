"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardHero } from "@/app/_components/dashboard/DashboardHero";
import { DashboardSidebar } from "@/app/_components/dashboard/DashboardSidebar";
import type { DashboardSecurityContext } from "@/src/server/controllers/dashboardController";

export type CenterView = "email" | "teams" | "exceptions";

type CommunicationCenterPageProps = {
  initialView: CenterView;
  security: DashboardSecurityContext;
};

const emailQueue = [
  { audience: "Field employees", event: "Missing time reminder", recipients: "6 recipients", timing: "Scheduled · 2:00 PM" },
  { audience: "Project managers", event: "Approval queue reminder", recipients: "3 recipients", timing: "Scheduled · 3:30 PM" },
  { audience: "Payroll team", event: "Daily readiness digest", recipients: "2 recipients", timing: "Scheduled · 4:30 PM" },
];

const teamsAlerts = [
  { channel: "Payroll Operations", detail: "6 employees still have missing time", level: "Action required", time: "12 minutes ago" },
  { channel: "PM Approvals", detail: "14.5 hours are awaiting PM review", level: "Review", time: "38 minutes ago" },
  { channel: "Accounting", detail: "ADP labor total differs from allocated cost by $1,842", level: "Exception", time: "1 hour ago" },
];

const exceptions = [
  { employee: "Maya Alvarez", issue: "Missing time", exposure: "8.0 hours", owner: "Employee", severity: "High" },
  { employee: "Ben Carter", issue: "PM approval overdue", exposure: "18.0 hours", owner: "J. Whitaker", severity: "High" },
  { employee: "Lena Brooks", issue: "Cost code unavailable", exposure: "6.5 hours", owner: "Payroll", severity: "Medium" },
  { employee: "Oscar Ruiz", issue: "Weekend hours need confirmation", exposure: "4.0 hours", owner: "J. Whitaker", severity: "Review" },
];

function EmailNotificationsFrame() {
  return (
    <div className="communication-frame">
      <div className="communication-frame-header">
        <div>
          <p className="eyebrow">Email Delivery</p>
          <h2>Email notifications</h2>
          <span>Prepare employee reminders, approval requests, and payroll readiness digests.</span>
        </div>
        <div className="communication-stat"><strong>11</strong><span>Queued recipients</span></div>
      </div>

      <div className="communication-grid email-frame-grid">
        <section className="communication-block">
          <div className="communication-block-heading">
            <div><p>Delivery queue</p><h3>Upcoming messages</h3></div>
            <button type="button">Review queue</button>
          </div>
          <div className="notification-list">
            {emailQueue.map((item) => (
              <article key={item.event}>
                <div><strong>{item.event}</strong><span>{item.audience}</span></div>
                <div><b>{item.recipients}</b><span>{item.timing}</span></div>
              </article>
            ))}
          </div>
        </section>

        <aside className="communication-block notification-preview">
          <p>Template preview</p>
          <h3>Missing time reminder</h3>
          <div className="email-preview-card">
            <span>Highland Construction · Payroll</span>
            <strong>Your timesheet needs attention</strong>
            <p>You have missing time in the current pay period. Please review and submit your hours before the payroll cutoff.</p>
            <button type="button">Open timesheet</button>
          </div>
          <div className="frame-actions"><button type="button">Edit template</button><button className="primary" type="button">Preview recipients</button></div>
        </aside>
      </div>
    </div>
  );
}

function TeamsAlertsFrame() {
  return (
    <div className="communication-frame">
      <div className="communication-frame-header">
        <div>
          <p className="eyebrow">Microsoft Teams</p>
          <h2>Teams-ready alerts</h2>
          <span>Route concise operational alerts to the right channel with a clear owner and action.</span>
        </div>
        <div className="communication-stat"><strong>3</strong><span>Channel routes</span></div>
      </div>

      <div className="teams-frame-layout">
        <section className="communication-block">
          <div className="communication-block-heading">
            <div><p>Alert stream</p><h3>Ready for Teams</h3></div>
            <button type="button">Configure routes</button>
          </div>
          <div className="teams-alert-list">
            {teamsAlerts.map((alert) => (
              <article key={`${alert.channel}-${alert.detail}`}>
                <div className="teams-alert-topline"><strong>{alert.channel}</strong><span>{alert.level}</span></div>
                <p>{alert.detail}</p>
                <small>{alert.time}</small>
              </article>
            ))}
          </div>
        </section>

        <aside className="communication-block routing-rules">
          <p>Routing policy</p>
          <h3>When to notify</h3>
          <label><input defaultChecked type="checkbox" /><span>Missing time within 48 hours of cutoff</span></label>
          <label><input defaultChecked type="checkbox" /><span>PM approval overdue by 24 hours</span></label>
          <label><input defaultChecked type="checkbox" /><span>Payroll allocation does not reconcile</span></label>
          <label><input type="checkbox" /><span>Daily readiness summary</span></label>
          <button className="primary" type="button">Review channel mapping</button>
        </aside>
      </div>
    </div>
  );
}

function PayrollExceptionsFrame() {
  return (
    <div className="communication-frame">
      <div className="communication-frame-header">
        <div>
          <p className="eyebrow">Payroll Readiness</p>
          <h2>Payroll exception summary</h2>
          <span>Prioritize missing time, approval gaps, invalid coding, and reconciliation exposure before cutoff.</span>
        </div>
        <div className="communication-stat danger"><strong>4</strong><span>Open exceptions</span></div>
      </div>

      <div className="exception-metrics">
        <article><span>Missing time</span><strong>8.0 h</strong><small>1 employee</small></article>
        <article><span>Awaiting approval</span><strong>18.0 h</strong><small>1 PM queue</small></article>
        <article><span>Coding issues</span><strong>6.5 h</strong><small>Payroll action</small></article>
        <article><span>Needs confirmation</span><strong>4.0 h</strong><small>Weekend work</small></article>
      </div>

      <section className="communication-block exception-block">
        <div className="communication-block-heading">
          <div><p>Current period</p><h3>Exceptions requiring action</h3></div>
          <div className="frame-actions"><button type="button">Export summary</button><button className="primary" type="button">Prepare reminders</button></div>
        </div>
        <div className="exception-table">
          <div className="exception-table-header"><span>Employee</span><span>Exception</span><span>Exposure</span><span>Owner</span><span>Priority</span></div>
          {exceptions.map((item) => (
            <article key={`${item.employee}-${item.issue}`}>
              <strong>{item.employee}</strong><span>{item.issue}</span><b>{item.exposure}</b><span>{item.owner}</span>
              <em className={`severity-${item.severity.toLowerCase()}`}>{item.severity}</em>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CommunicationCenterPage({ initialView, security }: CommunicationCenterPageProps) {
  const [view, setView] = useState<CenterView>(initialView);
  const router = useRouter();
  const searchParams = useSearchParams();

  function selectView(nextView: CenterView) {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("view", nextView);
    setView(nextView);
    router.replace(`/communications?${nextParams.toString()}`, { scroll: false });
  }

  return (
    <main className="app-shell">
      <DashboardSidebar
        activeHref="/communications"
        canAccessAdminVault={security.permissions.canAccessAdminVault}
        canManagePayroll={security.permissions.canManagePayroll}
      />
      <section className="workspace communication-workspace">
        <DashboardHero security={security} />
        <section className="panel communication-center">
          <div className="panel-header communication-center-heading">
            <div><p className="eyebrow">Operations</p><h2>Communication Center</h2></div>
            <span>Draft and review</span>
          </div>
          <div className="communication-tabs" role="tablist" aria-label="Communication views">
            <button aria-selected={view === "email"} className={view === "email" ? "active" : ""} onClick={() => selectView("email")} role="tab" type="button">Email notifications</button>
            <button aria-selected={view === "teams"} className={view === "teams" ? "active" : ""} onClick={() => selectView("teams")} role="tab" type="button">Teams-ready alerts</button>
            <button aria-selected={view === "exceptions"} className={view === "exceptions" ? "active" : ""} onClick={() => selectView("exceptions")} role="tab" type="button">Payroll exceptions</button>
          </div>
          {view === "email" ? <EmailNotificationsFrame /> : view === "teams" ? <TeamsAlertsFrame /> : <PayrollExceptionsFrame />}
        </section>
      </section>
    </main>
  );
}
