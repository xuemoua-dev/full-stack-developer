"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { fieldClass } from "@/components/ui/field-class";
import { Icon } from "@/components/ui/icon";
import { logout, saveContent } from "@/features/admin/actions";
import { DraftProvider, getAt, setAt, withoutErrorsAt, type Draft } from "@/features/admin/draft";
import { clockTime, lao } from "@/features/admin/lao";
import { getPanels, panelOf } from "@/features/admin/panels";
import { PasswordDialog } from "@/features/admin/password-dialog";
import { SessionGuard } from "@/features/admin/session-guard";
import { useTheme } from "@/hooks/use-theme";
import { getText } from "@/i18n/text";
import type { PortfolioContent } from "@/types/portfolio";
import { cn } from "@/utils/cn";

export type EditorProps = {
  content: PortfolioContent;
  version: string;
  siteName: string;
  maxProjects: number;
  /** True right after a login. */
  welcome: boolean;
};

type Saved = { content: PortfolioContent; version: string };
type Removed = { path: string; index: number; entry: unknown; name: string };
type Notice = { tone: "ok" | "problem"; text: string };

/** Unsaved text survives an idle logout in this tab. */
const DRAFT_KEY = "admin-draft";

function readStoredDraft(version: string): { draft: PortfolioContent | null; notice: Notice | null } {
  const stored = sessionStorage.getItem(DRAFT_KEY);
  if (!stored) return { draft: null, notice: null };
  const { version: from, draft } = JSON.parse(stored) as { version: string; draft: PortfolioContent };
  if (from === version) {
    return { draft, notice: { tone: "ok", text: "ການແກ້ໄຂທີ່ຍັງບໍ່ໄດ້ບັນທຶກກັບມາແລ້ວ." } };
  }
  return {
    draft: null,
    notice: { tone: "problem", text: "ເນື້ອຫາຖືກແກ້ຈາກບ່ອນອື່ນ, ການແກ້ໄຂທີ່ຍັງບໍ່ໄດ້ບັນທຶກຈຶ່ງບໍ່ໄດ້ເກັບໄວ້." },
  };
}

export function Editor({ content, version, siteName, maxProjects, welcome }: EditorProps) {
  const panels = useMemo(() => getPanels(maxProjects), [maxProjects]);
  const [stored] = useState(() => readStoredDraft(version));
  const [saved, setSaved] = useState<Saved>({ content, version });
  const [draft, setDraft] = useState<PortfolioContent>(stored.draft ?? content);
  const [errors, setErrors] = useState<Draft["errors"]>({});
  const [removed, setRemoved] = useState<Removed | null>(null);
  const [notice, setNotice] = useState<Notice | null>(stored.notice);
  const [toast, setToast] = useState<string | null>(welcome ? lao.login.welcome : null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [saving, startSaving] = useTransition();
  const [, startLeaving] = useTransition();
  const [panelId, setPanelId] = useState(() => {
    const fromAddress = window.location.hash.slice(1);
    return panels.some(({ id }) => id === fromAddress) ? fromAddress : "profile";
  });
  // Counts failed saves. Each one moves the cursor to the first problem.
  const [failedSaves, setFailedSaves] = useState(0);
  const { theme, toggleTheme } = useTheme();
  const form = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved.content), [draft, saved]);
  const panel = panels.find(({ id }) => id === panelId) ?? panels[0]!;
  const problems = Object.keys(errors);

  useEffect(() => {
    // The welcome is over after the first view.
    window.history.replaceState(null, "", `/admin#${panelId}`);
  }, [panelId]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!dirty) return sessionStorage.removeItem(DRAFT_KEY);
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ version: saved.version, draft }));
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, draft, saved.version]);

  useEffect(() => {
    if (failedSaves > 0) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failedSaves]);

  const fields = useMemo<Draft>(
    () => ({
      errors,
      read: (path) => getAt(draft, path),
      write: (path, value) => {
        setDraft((current) => setAt(current, path, value));
        setErrors((current) => withoutErrorsAt(current, path));
        setRemoved(null);
        setNotice(null);
      },
      remove: (path, index, name) => {
        const list = getAt(draft, path) as unknown[];
        setDraft((current) => setAt(current, path, list.toSpliced(index, 1)));
        setErrors((current) => withoutErrorsAt(current, path));
        setRemoved({ path, index, entry: list[index], name });
        setNotice(null);
      },
    }),
    [draft, errors],
  );

  function undoRemove({ path, index, entry }: Removed) {
    setDraft((current) => setAt(current, path, (getAt(current, path) as unknown[]).toSpliced(index, 0, entry)));
    setErrors((current) => withoutErrorsAt(current, path));
    setRemoved(null);
  }

  const leave = useCallback((reason: "idle" | "user") => {
    startLeaving(() => logout(reason === "idle" ? "idle" : undefined));
  }, []);

  function logOutByHand() {
    if (dirty && !window.confirm("ມີການແກ້ໄຂທີ່ຍັງບໍ່ໄດ້ບັນທຶກ. ອອກຈາກລະບົບໂດຍບໍ່ບັນທຶກບໍ?")) return;
    sessionStorage.removeItem(DRAFT_KEY);
    leave("user");
  }

  const save = useCallback(() => {
    if (saving || !dirty) return;
    setNotice(null);
    setRemoved(null);
    startSaving(async () => {
      const result = await saveContent(draft, saved.version).catch(() => null);
      if (!result) return setNotice({ tone: "problem", text: "ຍັງບໍ່ໄດ້ບັນທຶກ. ກວດການເຊື່ອມຕໍ່ ແລ້ວລອງໃໝ່." });
      if (result.ok) {
        setSaved({ content: result.content, version: result.version });
        // Text typed while the save was running stays unsaved.
        setDraft((current) => (current === draft ? result.content : current));
        setErrors({});
        return setNotice({ tone: "ok", text: `ບັນທຶກແລ້ວ ${clockTime(Date.now())}. ເວັບໄຊ ແລະ PDF ໃຊ້ຂໍ້ມູນໃໝ່ແລ້ວ.` });
      }
      if (result.reason === "signed_out") return leave("idle");
      if (result.reason === "invalid") {
        setErrors(result.errors);
        const [first] = Object.keys(result.errors);
        if (first) setPanelId((current) => {
          const inView = Object.keys(result.errors).some((path) => panelOf(panels, path) === current);
          return inView ? current : panelOf(panels, first);
        });
        return setFailedSaves((count) => count + 1);
      }
      setNotice({
        tone: "problem",
        text:
          result.reason === "not_writable"
            ? `ຍັງບໍ່ໄດ້ບັນທຶກ. ເຊີບເວີນີ້ບໍ່ໃຫ້ຂຽນໄຟລ໌ເນື້ອຫາ (${result.code}). ແກ້ໄຂໃນຄອມພິວເຕີຂອງທ່ານ ແລ້ວ deploy ໃໝ່.`
            : "ຍັງບໍ່ໄດ້ບັນທຶກ. ເນື້ອຫາຖືກແກ້ໃນໜ້າຕ່າງອື່ນ. ສຳເນົາຂໍ້ຄວາມຂອງທ່ານໄວ້, ກົດ ຍົກເລີກ ແລ້ວໂຫຼດໜ້ານີ້ໃໝ່.",
      });
    });
  }, [dirty, draft, leave, panels, saved.version, saving]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      save();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [save]);

  const problemsIn = (id: string) => problems.filter((path) => panelOf(panels, path) === id).length;

  const status =
    problems.length > 0
      ? { tone: "problem", text: `ຍັງບໍ່ໄດ້ບັນທຶກ. ຕ້ອງແກ້ ${problems.length} ຊ່ອງ.` }
      : saving
        ? { tone: "quiet", text: "ກຳລັງບັນທຶກ" }
        : (notice ?? { tone: "quiet", text: dirty ? "ຍັງບໍ່ໄດ້ບັນທຶກ" : "ບໍ່ມີການແກ້ໄຂ" });

  return (
    <DraftProvider value={fields}>
      <SessionGuard onLeave={leave} />
      <header className="sticky top-3 z-20 px-3 sm:px-8">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-1 rounded-tile border border-line bg-glass pl-4 pr-1.5 shadow-raise backdrop-blur-xl sm:pl-5">
          <p className="mr-auto min-w-0 truncate font-semibold">
            ແກ້ໄຂເວັບໄຊ<span className="font-normal text-soft max-sm:hidden"> ຂອງ {siteName}</span>
          </p>
          <Link
            href="/"
            target="_blank"
            className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-control px-3 font-medium text-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            ເບິ່ງເວັບໄຊ <Icon name="external" className="size-4" />
            <span className="sr-only">ເປີດໃນແທັບໃໝ່</span>
          </Link>
          <button
            type="button"
            popoverTarget="account-menu"
            aria-label="ບັນຊີ"
            className="grid size-11 place-items-center rounded-control text-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <Icon name="person" />
          </button>
        </div>
        <div className="relative mx-auto max-w-5xl">
          <div
            ref={menu}
            id="account-menu"
            popover="auto"
            className="right-3 left-auto top-19 bottom-auto hidden w-60 rounded-tile border border-line bg-raised p-1.5 text-ink shadow-raise open:block sm:right-[max(2rem,calc((100vw-64rem)/2))]"
          >
            <button
              type="button"
              onClick={() => {
                menu.current?.hidePopover();
                toggleTheme();
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-control px-3 text-left transition-colors hover:bg-ink/5"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} />
              {getText("lo").nav.useTheme[theme === "dark" ? "light" : "dark"]}
            </button>
            <button
              type="button"
              onClick={() => {
                menu.current?.hidePopover();
                setChangingPassword(true);
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-control px-3 text-left transition-colors hover:bg-ink/5"
            >
              <Icon name="lock" />
              {lao.change.title}
            </button>
            <button
              type="button"
              onClick={logOutByHand}
              className="flex min-h-12 w-full items-center gap-3 rounded-control px-3 text-left transition-colors hover:bg-ink/5"
            >
              <Icon name="logout" />
              {lao.logout}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-x-12 grid-cols-[minmax(0,1fr)] px-3 pb-36 pt-8 sm:px-8 md:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="ພາກສ່ວນ" className="max-md:hidden">
          <ul className="sticky top-24 grid gap-0.5">
            {panels.map(({ id, label, icon }) => {
              const count = problemsIn(id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={id === panel.id ? "true" : undefined}
                    onClick={() => setPanelId(id)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left font-medium transition-colors",
                      id === panel.id ? "bg-accent/12 text-accent" : "text-soft hover:bg-ink/5 hover:text-ink",
                    )}
                  >
                    <Icon name={icon} />
                    <span className="flex-1">{label}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-danger/15 px-2 text-sm tabular-nums text-danger">
                        {count}<span className="sr-only"> ຊ່ອງຕ້ອງແກ້</span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <main id="main" tabIndex={-1} className="min-w-0 outline-none">
          <label className="mb-8 block md:hidden">
            <span className="mb-1.5 block font-semibold">ພາກສ່ວນ</span>
            <select value={panel.id} onChange={(event) => setPanelId(event.target.value)} className={cn(fieldClass, "h-12")}>
              {panels.map(({ id, label }) => {
                const count = problemsIn(id);
                return <option key={id} value={id}>{count > 0 ? `${label} (ຕ້ອງແກ້ ${count})` : label}</option>;
              })}
            </select>
          </label>
          <h1 className="mb-6 text-3xl max-md:sr-only">{panel.label}</h1>
          <div ref={form} key={panel.id} className="grid grid-cols-[minmax(0,1fr)] gap-8">{panel.content}</div>
        </main>
      </div>

      <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1.5 rounded-tile border border-line bg-glass p-1.5 pl-4 shadow-raise backdrop-blur-xl sm:inset-x-8 sm:pl-5">
        <p
          role="status"
          className={cn(
            "min-w-0 flex-1 basis-28 py-1 leading-snug",
            status.tone === "problem" ? "text-danger" : status.tone === "ok" ? "text-accent" : "text-soft",
          )}
        >
          {removed ? `ລຶບ “${removed.name}” ແລ້ວ` : status.text}
        </p>
        <div className="ml-auto flex gap-1.5">
          {removed && (
            <button type="button" onClick={() => undoRemove(removed)} className={buttonStyles("secondary")}>ກູ້ຄືນ</button>
          )}
          {dirty && !removed && (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (!window.confirm("ກັບໄປໃຊ້ຂໍ້ຄວາມທີ່ບັນທຶກຫຼ້າສຸດບໍ?")) return;
                setDraft(saved.content);
                setErrors({});
                setNotice(null);
              }}
              className={buttonStyles("secondary", "disabled:opacity-50")}
            >
              ຍົກເລີກ
            </button>
          )}
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className={buttonStyles("primary", "min-w-24 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:text-soft disabled:shadow-none")}
          >
            {saving ? "ກຳລັງບັນທຶກ" : "ບັນທຶກ"}
          </button>
        </div>
      </div>

      {changingPassword && (
        <PasswordDialog
          onClose={() => setChangingPassword(false)}
          onDone={(message) => {
            setChangingPassword(false);
            setToast(message);
          }}
          onSignedOut={() => leave("user")}
        />
      )}
      {toast && (
        <p
          role="status"
          className="fixed inset-x-3 bottom-24 z-30 mx-auto flex w-fit items-center gap-2 sm:left-auto sm:right-8 rounded-tile border border-accent/40 bg-panel px-5 py-3 text-accent-strong shadow-raise transition-[opacity,translate] duration-200 ease-settle starting:translate-y-2 starting:opacity-0"
        >
          <Icon name="check" />
          {toast}
        </p>
      )}
    </DraftProvider>
  );
}
