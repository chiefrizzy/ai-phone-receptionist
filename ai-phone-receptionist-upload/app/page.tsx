"use client";

import {
  AlertTriangle,
  Bot,
  CalendarCheck,
  Check,
  Clock,
  MailCheck,
  Mic,
  PhoneCall,
  RefreshCcw,
  Settings,
  ShieldCheck,
  UserRoundCheck,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { clsx } from "clsx";
import type { Call, DashboardData, FollowUpDraft, Lead } from "@/lib/types";

const statusTone: Record<Lead["status"], string> = {
  New: "bg-white text-ink ring-1 ring-ink/10",
  Qualified: "bg-river/10 text-river ring-1 ring-river/20",
  "Appointment Booked": "bg-moss/10 text-moss ring-1 ring-moss/20",
  "Follow Up": "bg-copper/10 text-copper ring-1 ring-copper/20",
  "Proposal Needed": "bg-river/10 text-river ring-1 ring-river/20",
  Closed: "bg-moss text-white",
  Lost: "bg-ink/10 text-ink",
  "Do Not Contact": "bg-red-50 text-red-700 ring-1 ring-red-200"
};

const scenarioLabels = {
  redesign_booking: "Redesign + booking",
  pricing_only: "Pricing question",
  remove_me: "Do Not Contact"
};

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState("lead-1");
  const [isLoading, setIsLoading] = useState(true);

  async function loadData() {
    const response = await fetch("/api/dashboard", { cache: "no-store" });
    const payload = (await response.json()) as DashboardData;
    setData(payload);
    setSelectedLeadId((current) => current || payload.leads[0]?.id || "");
    setIsLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const selectedLead = useMemo(
    () => data?.leads.find((lead) => lead.id === selectedLeadId) || data?.leads[0],
    [data, selectedLeadId]
  );

  const selectedLeadCalls = useMemo(
    () => data?.calls.filter((call) => call.leadId === selectedLead?.id) || [],
    [data, selectedLead]
  );

  const selectedQualification = data?.qualifications.find((item) => item.leadId === selectedLead?.id);
  const selectedAppointment = data?.appointments.find((item) => item.leadId === selectedLead?.id);
  const selectedDrafts = data?.followUpDrafts.filter((item) => item.leadId === selectedLead?.id) || [];

  const metrics = useMemo(() => {
    if (!data) {
      return [];
    }
    return [
      {
        label: "Inbound calls",
        value: data.calls.length,
        icon: PhoneCall,
        hint: "Captured by Vapi webhook"
      },
      {
        label: "Booked consults",
        value: data.appointments.filter((item) => item.status === "Scheduled").length,
        icon: CalendarCheck,
        hint: "Mock Google Calendar"
      },
      {
        label: "Needs approval",
        value: data.followUpDrafts.filter((item) => item.approvalStatus === "Pending Approval").length,
        icon: MailCheck,
        hint: "Drafts waiting on you"
      },
      {
        label: "Do Not Contact",
        value: data.leads.filter((lead) => lead.status === "Do Not Contact").length,
        icon: ShieldCheck,
        hint: "Outreach stopped"
      }
    ];
  }, [data]);

  async function updateDraft(draft: FollowUpDraft, approvalStatus: "Approved" | "Rejected") {
    await fetch(`/api/follow-ups/${draft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus })
    });
    await loadData();
  }

  async function simulateCall(scenario: keyof typeof scenarioLabels) {
    setIsLoading(true);
    await fetch("/api/simulate-call", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenario })
    });
    await loadData();
  }

  if (!data || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-linen px-6">
        <div className="flex items-center gap-3 rounded-md border border-ink/10 bg-white px-5 py-4 text-sm text-ink shadow-soft">
          <RefreshCcw className="h-4 w-4 animate-spin text-river" />
          Loading receptionist desk
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-linen">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3 text-sm font-medium text-moss">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-moss text-white">
                <Bot className="h-4 w-4" />
              </span>
              {data.settings.businessName}
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal text-ink md:text-3xl">
              AI phone receptionist
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(scenarioLabels).map(([scenario, label]) => (
              <button
                key={scenario}
                onClick={() => simulateCall(scenario as keyof typeof scenarioLabels)}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-ink/10 bg-white px-3 text-sm font-medium text-ink hover:bg-field"
                title={`Simulate ${label}`}
              >
                <Mic className="h-4 w-4 text-river" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-5 xl:grid-cols-[280px_1fr_340px]">
        <aside className="space-y-4">
          <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
            <h2 className="text-sm font-semibold text-ink">Lead profiles</h2>
            <div className="mt-3 space-y-2">
              {data.leads.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={clsx(
                    "w-full rounded-md border p-3 text-left transition hover:border-river/40",
                    selectedLead?.id === lead.id ? "border-river bg-river/5" : "border-ink/10 bg-white"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{lead.businessName}</p>
                      <p className="mt-1 truncate text-xs text-ink/60">{lead.name} · {lead.businessType}</p>
                    </div>
                    <span className={clsx("shrink-0 rounded px-2 py-1 text-[11px] font-medium", statusTone[lead.status])}>
                      {lead.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
                <div className="flex items-center justify-between">
                  <metric.icon className="h-5 w-5 text-river" />
                  <span className="text-2xl font-semibold text-ink">{metric.value}</span>
                </div>
                <p className="mt-3 text-sm font-medium text-ink">{metric.label}</p>
                <p className="mt-1 text-xs text-ink/55">{metric.hint}</p>
              </div>
            ))}
          </div>

          {selectedLead ? (
            <div className="rounded-md border border-ink/10 bg-white shadow-soft">
              <div className="border-b border-ink/10 p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm text-ink/60">{selectedLead.businessType}</p>
                    <h2 className="mt-1 text-xl font-semibold text-ink">{selectedLead.businessName}</h2>
                    <p className="mt-2 text-sm text-ink/70">
                      {selectedLead.name} · {selectedLead.phone}
                      {selectedLead.email ? ` · ${selectedLead.email}` : ""}
                    </p>
                  </div>
                  <span className={clsx("rounded px-3 py-1.5 text-sm font-medium", statusTone[selectedLead.status])}>
                    {selectedLead.status}
                  </span>
                </div>
              </div>

              <div className="grid gap-0 lg:grid-cols-[1fr_280px]">
                <div className="space-y-5 p-5">
                  <InfoGrid
                    items={[
                      ["Need type", selectedQualification?.needType || "Unknown"],
                      ["Desired outcome", selectedQualification?.desiredOutcome || "Unknown"],
                      ["Budget range", selectedQualification?.budgetRange || "Unknown"],
                      ["Urgency", selectedQualification?.urgency || "Unknown"],
                      ["Website", selectedLead.websiteUrl || "No website captured"],
                      ["Source", selectedLead.source]
                    ]}
                  />

                  <section>
                    <div className="mb-3 flex items-center gap-2">
                      <PhoneCall className="h-4 w-4 text-river" />
                      <h3 className="text-sm font-semibold text-ink">Call inbox</h3>
                    </div>
                    <div className="space-y-3">
                      {selectedLeadCalls.map((call) => (
                        <CallRow key={call.id} call={call} />
                      ))}
                    </div>
                  </section>
                </div>

                <div className="border-t border-ink/10 bg-field/50 p-5 lg:border-l lg:border-t-0">
                  <div className="rounded-md bg-white p-4 ring-1 ring-ink/10">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-ink">Fit score</p>
                      <UserRoundCheck className="h-4 w-4 text-moss" />
                    </div>
                    <div className="mt-4 h-3 rounded-full bg-field">
                      <div
                        className="h-3 rounded-full bg-moss"
                        style={{ width: `${selectedQualification?.fitScore || 0}%` }}
                      />
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-ink">{selectedQualification?.fitScore || 0}/100</p>
                  </div>

                  <div className="mt-4 rounded-md bg-white p-4 ring-1 ring-ink/10">
                    <div className="flex items-center gap-2">
                      <CalendarCheck className="h-4 w-4 text-river" />
                      <p className="text-sm font-semibold text-ink">Appointment</p>
                    </div>
                    <p className="mt-3 text-sm text-ink/70">
                      {selectedAppointment
                        ? new Intl.DateTimeFormat("en", {
                            dateStyle: "medium",
                            timeStyle: "short"
                          }).format(new Date(selectedAppointment.startTime))
                        : "No consultation booked yet"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="space-y-5">
          <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Approval queue</h2>
              <MailCheck className="h-4 w-4 text-river" />
            </div>
            <div className="mt-4 space-y-3">
              {(selectedDrafts.length ? selectedDrafts : data.followUpDrafts.slice(0, 3)).map((draft) => {
                const lead = data.leads.find((item) => item.id === draft.leadId);
                return (
                  <div key={draft.id} className="rounded-md border border-ink/10 bg-linen p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">{lead?.businessName || "Unknown lead"}</p>
                      <span className="rounded bg-white px-2 py-1 text-[11px] text-ink/60">{draft.channel}</span>
                    </div>
                    <p className="mt-2 text-sm leading-5 text-ink/75">{draft.message}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-ink/55">{draft.approvalStatus}</span>
                      {draft.approvalStatus === "Pending Approval" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateDraft(draft, "Approved")}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-moss text-white"
                            title="Approve follow-up"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => updateDraft(draft, "Rejected")}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-700 ring-1 ring-red-200"
                            title="Reject follow-up"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-river" />
              <h2 className="text-sm font-semibold text-ink">Receptionist rules</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm text-ink/75">
              <p>Calendar: {data.settings.calendarProvider}</p>
              <p>Consultations: {data.settings.consultationLengthMinutes} minutes</p>
              <p>Simple sites: {data.settings.simpleSiteRange}</p>
              <p>Redesigns: {data.settings.redesignRange}</p>
            </div>
            <div className="mt-4 space-y-2">
              {data.settings.escalationRules.map((rule) => (
                <div key={rule} className="flex items-center gap-2 rounded-md bg-field px-3 py-2 text-xs text-ink/70">
                  <AlertTriangle className="h-3.5 w-3.5 text-copper" />
                  {rule}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

function InfoGrid({ items }: { items: [string, string][] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-md border border-ink/10 bg-linen p-3">
          <p className="text-xs font-medium uppercase text-ink/45">{label}</p>
          <p className="mt-1 truncate text-sm font-medium text-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}

function CallRow({ call }: { call: Call }) {
  return (
    <div className="rounded-md border border-ink/10 bg-linen p-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-river" />
          <p className="text-sm font-semibold text-ink">{call.outcome}</p>
        </div>
        <span className="text-xs text-ink/55">
          {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(
            new Date(call.timestamp)
          )}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-ink/75">{call.summary}</p>
      <p className="mt-3 rounded-md bg-white p-3 text-xs leading-5 text-ink/60 ring-1 ring-ink/10">
        {call.transcript}
      </p>
    </div>
  );
}
