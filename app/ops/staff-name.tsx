"use client";

import { createContext, useContext, useState } from "react";
import { input } from "../styles";

const StaffNameContext = createContext("");

/** Lets any button below the box read the staff name. */
export function useStaffName() {
  return useContext(StaffNameContext);
}

export function StaffNameProvider({ children }: { children: React.ReactNode }) {
  const [staffName, setStaffName] = useState("");

  return (
    <StaffNameContext value={staffName}>
      <label className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        Your name (required to change an order){" "}
        <input
          value={staffName}
          onChange={(event) => setStaffName(event.target.value)}
          className={`${input} w-full sm:w-64`}
        />
      </label>
      {children}
    </StaffNameContext>
  );
}
