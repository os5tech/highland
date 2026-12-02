import { DashboardHero } from "@/app/_components/dashboard/DashboardHero";
import { DashboardSidebar } from "@/app/_components/dashboard/DashboardSidebar";
import type { DashboardSecurityContext } from "@/src/server/controllers/dashboardController";
import { getCurrentSemiMonthlyPayPeriod } from "@/src/server/runtime/pay-period";
import { WeeklyTimeEntry, type WeekDay } from "./WeeklyTimeEntry";

type TimesheetPageProps = {
  security: DashboardSecurityContext;
};

function currentWeekDays(timeZone: string): WeekDay[] {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "numeric",
    timeZone,
    year: "numeric",
  }).formatToParts(new Date());
  const year = Number(dateParts.find((part) => part.type === "year")?.value);
  const month = Number(dateParts.find((part) => part.type === "month")?.value);
  const day = Number(dateParts.find((part) => part.type === "day")?.value);
  const today = new Date(Date.UTC(year, month - 1, day, 12));
  const mondayOffset = (today.getUTCDay() + 6) % 7;
  const monday = new Date(today);
  monday.setUTCDate(today.getUTCDate() - mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + index);

    return {
      dateLabel: new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" }).format(date),
      dayLabel: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(date),
      isoDate: date.toISOString().slice(0, 10),
    };
  });
}

export function TimesheetPage({ security }: TimesheetPageProps) {
  const payPeriod = getCurrentSemiMonthlyPayPeriod();
  const isTimeSubmitter = security.permissions.showsTimeSubmitterDashboard;
  const weekDays = currentWeekDays(payPeriod.timeZone);

  return (
    <main className="app-shell">
      <DashboardSidebar
        activeHref="/timesheet"
        canAccessAdminVault={security.permissions.canAccessAdminVault}
        canManagePayroll={security.permissions.canManagePayroll}
        mode={isTimeSubmitter ? "time-submit" : "operations"}
      />

      <section className="workspace timesheet-workspace">
        <DashboardHero security={security} />

        <section className="panel timesheet-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Current Period</p>
              <h2>Timesheet</h2>
            </div>
            <span>{payPeriod.periodLabel}</span>
          </div>

          <WeeklyTimeEntry days={weekDays} />
        </section>
      </section>
    </main>
  );
}
