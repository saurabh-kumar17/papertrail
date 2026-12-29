// Class names shared by every page, so they all look the same.

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link";

const button = `cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-50 ${focus}`;

export const primaryButton = `${button} border-transparent bg-teal-700 text-white shadow-sm hover:bg-teal-800`;
export const secondaryButton = `${button} border-control bg-card hover:bg-shade`;

export const input = `rounded-lg border border-control bg-card px-3 py-2 ${focus}`;
export const link = `rounded-sm text-link underline underline-offset-2 hover:no-underline ${focus}`;

export const card = "rounded-xl border border-line bg-card shadow-sm";
export const pageTitle = "text-2xl font-semibold tracking-tight sm:text-3xl";
export const cardTitle = "text-lg font-semibold";
export const errorText = "text-red-700 dark:text-red-300";
