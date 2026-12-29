"use client";

import { createContext, useContext, useState } from "react";

const StaffNameContext = createContext("");

/** Lets any button below the box read the staff name. */
export function useStaffName() {
  return useContext(StaffNameContext);
}

export function StaffNameProvider({ children }: { children: React.ReactNode }) {
  const [staffName, setStaffName] = useState("");

  return (
    <StaffNameContext value={staffName}>
      <label className="mb-6 block">
        Your name (required to change an order){" "}
        <input
          value={staffName}
          onChange={(event) => setStaffName(event.target.value)}
          className="rounded border px-2 py-1"
        />
      </label>
      {children}
    </StaffNameContext>
  );
}
