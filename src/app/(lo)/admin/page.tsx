import { EditorLoader } from "@/features/admin/editor-loader";
import { LoginForm } from "@/features/admin/login-form";
import { readAccount } from "@/lib/admin/account";
import { getLock, getSession } from "@/lib/admin/session";
import { limits } from "@/lib/content/schema";
import { readContent } from "@/lib/content/store";
import { getSite } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { reason, welcome } = await searchParams;
  const siteName = getSite("lo").fullName;

  if (!readAccount()) return <SetupNotice />;
  if (!(await getSession())) {
    return <LoginForm siteName={siteName} lockedUntil={getLock()} loggedOutIdle={reason === "idle"} />;
  }

  const { content, version } = readContent();
  return (
    <EditorLoader
      content={content}
      version={version}
      siteName={siteName}
      maxProjects={limits.projects}
      welcome={welcome === "1"}
    />
  );
}

/** Creating the account needs access to the server, so no visitor can claim it. */
function SetupNotice() {
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-md content-center px-5">
      <h1 className="text-3xl">ສ້າງບັນຊີຜູ້ດູແລ</h1>
      <p className="mt-3 text-soft">ໃຊ້ຄຳສັ່ງນີ້ໃນໂຟນເດີໂປຣເຈັກ ແລ້ວໂຫຼດໜ້ານີ້ໃໝ່.</p>
      <code className="mt-5 rounded-control border border-line bg-raised px-4 py-3">npm run admin:setup</code>
    </main>
  );
}
