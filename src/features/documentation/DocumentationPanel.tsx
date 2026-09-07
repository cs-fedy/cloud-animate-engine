import type { ArchitectureDocument } from "../../domain/architecture";

type DocumentationPanelProps = {
  document: ArchitectureDocument;
};

export const DocumentationPanel = ({ document }: DocumentationPanelProps) => {
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white p-6 dark:bg-slate-950">
      <h2 className="mb-6 text-lg font-bold text-slate-900 dark:text-white">Documentation</h2>
      <div className="space-y-8">
        <section>
          <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Architecture Overview</h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            This diagram illustrates the cloud infrastructure for "{document.title}". 
            It contains {document.nodes.length} services across {document.groups.length} logical groups.
          </p>
        </section>
        <section>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">Services</h3>
          <div className="space-y-4">
            {document.nodes.map(node => (
              <div key={node.id} className="group rounded-md border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <div className="size-6 rounded bg-white shadow-sm dark:bg-slate-800">
                    {node.iconPath && <img src={node.iconPath} className="size-full object-contain p-1" />}
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{node.label}</span>
                </div>
                <div className="mt-2 text-xs text-slate-500">Category: {node.category}</div>
              </div>
            ))}
          </div>
        </section>
        {document.annotations.length > 0 && (
          <section>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">Notes & Comments</h3>
            <div className="space-y-3">
              {document.annotations.map(ann => (
                <div key={ann.id} className="border-l-2 border-amber-300 pl-3 py-1 text-sm text-slate-600 dark:text-slate-400 italic">
                  {ann.text}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
