"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, NoteEditIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Modal } from "@/components/common/Modal";
import { Alert, PageIntro, Panel } from "@/components/common/kit";
import { TemplateBuilder } from "@/components/dashboards/organization/TemplateBuilder";
import { api, ApiError, CATEGORY_LABEL, type RecordTemplate } from "@/lib/api";
import { useApi } from "@/lib/useApi";

type Editing = { template?: RecordTemplate; start?: RecordTemplate };

export default function OrganizationTemplatesPage() {
  const { isOrgAdmin } = useAuth();
  const { data, error, loading, reload } = useApi(useCallback(() => api<RecordTemplate[]>("/org/record-templates"), []));
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<RecordTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const open = (next: Editing) => {
    setNotice("");
    setActionError("");
    setEditing(next);
    window.scrollTo(0, 0);
  };

  // The list is long: without this, the notice and the saved template would be out of view.
  const close = () => {
    setEditing(null);
    window.scrollTo(0, 0);
  };

  const remove = async () => {
    if (!removing) return;
    setDeleting(true);
    setActionError("");
    setNotice("");
    try {
      await api(`/org/record-templates/${removing.id}`, { method: "DELETE" });
      setNotice(`${removing.name} was deleted.`);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.display : "Couldn't delete the template. Please try again.");
    } finally {
      reload();
      setRemoving(null);
      setDeleting(false);
    }
  };

  if (editing && isOrgAdmin) {
    return (
      <div className="max-w-3xl">
        <TemplateBuilder
          {...editing}
          onCancel={close}
          onDone={(saved) => {
            setNotice(`${saved.name} is saved. Your staff can choose it when they add a record.`);
            close();
            reload();
          }}
        />
      </div>
    );
  }

  const own = (data ?? []).filter((t) => t.id);
  const builtIn = (data ?? []).filter((t) => !t.id);

  return (
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Templates" description="The forms your staff can fill in when they add a record.">
        {isOrgAdmin && (
          <Button onClick={() => open({})}>
            <HugeiconsIcon icon={PlusSignIcon} size={16} />
            New template
          </Button>
        )}
      </PageIntro>

      <Alert>{actionError}</Alert>
      {notice && <Alert tone="brand">{notice}</Alert>}

      {error ? (
        <Alert>{error.display}</Alert>
      ) : loading && !data ? (
        <LoadingSpinner />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-ink">Your templates</h2>
            <Panel>
              {own.length === 0 ? (
                <EmptyState
                  icon={<HugeiconsIcon icon={NoteEditIcon} size={22} />}
                  title="No templates of your own yet"
                  message={isOrgAdmin ? "Start from scratch, or copy one of Karevo's below." : "An admin at your organisation can add them."}
                />
              ) : (
                own.map((t) => (
                  <TemplateRow key={t.key} template={t}>
                    {isOrgAdmin && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => open({ template: t })}>
                          Edit
                        </Button>
                        <Button size="icon-sm" variant="ghost" className="rounded-full" onClick={() => setRemoving(t)} aria-label={`Delete ${t.name}`}>
                          <HugeiconsIcon icon={Delete02Icon} size={14} />
                        </Button>
                      </>
                    )}
                  </TemplateRow>
                ))
              )}
            </Panel>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-ink">Karevo templates</h2>
            <Panel>
              {builtIn.map((t) => (
                <TemplateRow key={t.key} template={t}>
                  {isOrgAdmin && (
                    <Button size="sm" variant="outline" onClick={() => open({ start: t })} aria-label={`Copy ${t.name}`}>
                      Copy
                    </Button>
                  )}
                </TemplateRow>
              ))}
            </Panel>
          </section>
        </>
      )}

      <Modal open={!!removing} onClose={() => setRemoving(null)} title={`Delete ${removing?.name ?? ""}?`}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Your staff won&apos;t be able to choose it any more. Records already sent with it don&apos;t change.</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button variant="destructive" loading={deleting} onClick={remove}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function TemplateRow({ template, children }: { template: RecordTemplate; children: React.ReactNode }) {
  const count = template.fields.length;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-52">
        <p className="text-15 font-medium text-ink">{template.name}</p>
        {template.description && <p className="text-xs text-muted-foreground">{template.description}</p>}
        <p className="text-xs text-muted-foreground">
          {count} {count === 1 ? "field" : "fields"}, filed under {CATEGORY_LABEL[template.category]}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
