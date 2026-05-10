import { useMemo, useState } from "react";
import type { CloudServiceTemplate } from "../../domain/architecture";
import type { ArchitectureTemplate } from "../../data/templates";
import type { ArchitectureGroupType } from "../../domain/architecture/types";

const groupTemplates: { type: ArchitectureGroupType; name: string; description: string; accent: string }[] = [
  { type: "vpc", name: "VPC", description: "Virtual Private Cloud", accent: "#248814" },
  { type: "subnet", name: "Subnet", description: "Network Subnet", accent: "#0073bb" },
  { type: "security-group", name: "Security Group", description: "Firewall boundary", accent: "#d13212" },
  { type: "az", name: "Availability Zone", description: "Physical DC", accent: "#f2b01e" },
  { type: "auto-scaling-group", name: "Auto Scaling Group", description: "Elastic capacity", accent: "#e7157b" },
  { type: "default", name: "Generic Box", description: "Standard boundary", accent: "#2563eb" },
];

type PalettePanelProps = {
  services: CloudServiceTemplate[];
  templates: ArchitectureTemplate[];
  onApplyTemplate: (template: ArchitectureTemplate) => void;
};

const providers = (services: CloudServiceTemplate[]) =>
  [...new Set(services.map((service) => service.provider))];

const categories = (services: CloudServiceTemplate[]) =>
  [...new Set(services.map((service) => service.category))].sort((left, right) =>
    left.localeCompare(right)
  );

export const PalettePanel = ({
  services,
  templates,
  onApplyTemplate
}: PalettePanelProps) => {
  const [query, setQuery] = useState("");
  const [providerFilter, setProviderFilter] = useState<
    CloudServiceTemplate["provider"] | "All"
  >("All");
  const [visibleTemplates, setVisibleTemplates] = useState(3);
  const providerCounts = useMemo(() => {
    const counts = new Map<CloudServiceTemplate["provider"], number>();

    for (const service of services) {
      counts.set(service.provider, (counts.get(service.provider) ?? 0) + 1);
    }

    return counts;
  }, [services]);
  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return services.filter((service) => {
      const matchesProvider =
        providerFilter === "All" || service.provider === providerFilter;
      const matchesQuery =
        !normalizedQuery ||
        [service.name, service.provider, service.category]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesProvider && matchesQuery;
    });
  }, [providerFilter, query, services]);

  return (
    <aside className="min-h-0 overflow-y-auto border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Service library</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Drag services onto the canvas. Indexed by provider and category.
        </p>
        <input
          className="mt-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-blue-950"
          placeholder="Search services"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              providerFilter === "All"
                ? "border-slate-950 bg-slate-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                : "border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
            }`}
            onClick={() => setProviderFilter("All")}
          >
            All ({services.length})
          </button>
          {providers(services).map((provider) => (
            <button
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                providerFilter === provider
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
              }`}
              key={provider}
              onClick={() => setProviderFilter(provider)}
            >
              {provider} ({providerCounts.get(provider) ?? 0})
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          {filteredServices.length} indexed service
          {filteredServices.length === 1 ? "" : "s"} shown
        </p>
      </div>

      <section className="mb-5">
        <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
          Templates
        </h3>
        <div className="space-y-2">
          {templates.slice(0, visibleTemplates).map((template) => (
            <button
              className="w-full rounded-md border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-blue-300 hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700 dark:hover:bg-blue-950/40"
              key={template.id}
              onClick={() => onApplyTemplate(template)}
            >
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                {template.name}
              </span>
              <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                {template.description}
              </span>
            </button>
          ))}
          {visibleTemplates < templates.length && (
            <button
              className="mt-2 w-full rounded-md border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
              onClick={() => setVisibleTemplates((prev) => prev + 5)}
            >
              Load more...
            </button>
          )}
        </div>
      </section>

      <section className="mb-5">
        <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
          Groups & Boundaries
        </h3>
        <div className="space-y-2">
          {groupTemplates.map((group) => (
            <button
              className="flex w-full items-center gap-3 rounded-md border border-slate-200 bg-white p-3 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700 dark:hover:bg-slate-900"
              draggable
              key={group.type}
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  "application/architecture-group",
                  JSON.stringify(group)
                );
              }}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                <span className="block size-5 rounded-sm border-2 border-dashed" style={{ borderColor: group.accent, opacity: 0.6 }} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {group.name}
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  {group.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-5">
        {categories(filteredServices).map((category) => (
          <section key={category}>
            <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              {category}
            </h3>
            <div className="space-y-2">
              {filteredServices
                .filter((service) => service.category === category)
                .map((service) => (
                  <button
                    className="flex w-full items-center gap-3 rounded-md border border-slate-200 bg-white p-3 text-left transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700 dark:hover:bg-slate-900"
                    draggable
                    key={service.serviceId}
                    onDragStart={(event) => {
                      event.dataTransfer.setData(
                        "application/cloud-service",
                        JSON.stringify(service)
                      );
                    }}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                      <img
                        alt=""
                        className="size-7 object-contain"
                        draggable={false}
                        src={service.iconPath}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {service.name}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        {service.provider}
                      </span>
                    </span>
                  </button>
                ))}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
};
