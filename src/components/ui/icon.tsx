import { cn } from "@/utils/cn";

const paths = {
  download: "M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19.5h14",
  document: "M7 3.5h7l4.5 4.5v12.5H7zM14 3.5V8h4.5M10 12.5h5.5M10 16h5.5",
  close: "M6 6l12 12M18 6 6 18",
  back: "M19 12H5m0 0 6-6m-6 6 6 6",
  copy: "M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9",
  check: "m5 12.5 4.5 4.5L19 7.5",
  send: "M20 4 10.5 13.5M20 4l-6 16-3.5-6.5L4 10z",
  network: "M12 8V4.5M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM9.4 12.7 5 17M14.6 12.7 19 17M12 14v5.5",
  wrench: "M14.5 6.5a4 4 0 0 1 5-1.2l-2.7 2.7 1.7 1.7 2.7-2.7a4 4 0 0 1-5.4 5L9 18.8a2 2 0 1 1-2.8-2.8l6.8-6.8a4 4 0 0 1 1.5-2.7Z",
  screen: "M3.5 5h17v11h-17zM9 20h6M12 16v4",
  external: "M9 6H5.5v12.5H18V15M13 5h6v6M19 5l-8.5 8.5",
  person: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.5-3.7 3.5-5.7 7.5-5.7s7 2 7.5 5.7",
  code: "m8 7.5-4.5 4.5L8 16.5M16 7.5l4.5 4.5-4.5 4.5M13.5 5.5l-3 13",
  briefcase: "M3.5 8h17v11.5h-17zM8.5 8V4.5h7V8M3.5 13h17M12 12v2",
  layers: "m12 3.5 8.5 4.5-8.5 4.5L3.5 8zM3.5 12.5 12 17l8.5-4.5",
  more: "M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM20 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  school: "M12 5 2.5 9.5 12 14l9.5-4.5zM6.5 11.7v5c1.6 1.3 3.4 1.8 5.5 1.8s3.9-.5 5.5-1.8v-5M21.5 9.5V15",
  award: "M12 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8.6 13.6 7 20.5l5-2.3 5 2.3-1.6-6.9",
  plus: "M12 5v14M5 12h14",
  up: "m6 14.5 6-6 6 6",
  down: "m6 9.5 6 6 6-6",
  trash: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.5 11v5M13.5 11v5",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff: "M4 4l16 16M9.9 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.3 7.4A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2",
  lock: "M6 10.5h12v9H6zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  logout: "M10 4.5H5v15h5M9.5 12H20m0 0-4-4m4 4-4 4",
  refresh: "M19 12a7 7 0 1 1-2.2-5.1M19.5 4v4h-4",
  spark: "M12 3.5 13.9 10 20.5 12l-6.6 2L12 20.5 10.1 14 3.5 12l6.6-2z",
  alert: "M12 4 2.8 19.5h18.4zM12 10v4.5M12 17v.1",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2",
  moon: "M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z",
  mail: "M3.5 6h17v12.5h-17zM4 6.7l8 6.3 8-6.3",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-5 shrink-0", className)}
    >
      <path d={paths[name]} />
    </svg>
  );
}
