"use client";

import dynamic from "next/dynamic";

/** Runs in the browser only, because it starts from unsaved text kept there. */
export const EditorLoader = dynamic(
  () => import("@/features/admin/editor").then((module) => module.Editor),
  {
    ssr: false,
    loading: () => <p role="status" className="grid min-h-dvh place-items-center text-soft">ກຳລັງໂຫຼດໜ້າແກ້ໄຂ</p>,
  },
);
