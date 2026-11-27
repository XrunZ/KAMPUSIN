"use client";

import { useState, useTransition } from "react";

import { updateRoleAction } from "@/app/admin/actions";
import { Select } from "@/components/ui/field";
import type { Role } from "@/lib/api/types";

export function RoleSelect({
  userId,
  role,
  disabled = false,
}: {
  userId: string;
  role: Role;
  disabled?: boolean;
}) {
  const [current, setCurrent] = useState<Role>(role);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [prevRole, setPrevRole] = useState(role);
  if (role !== prevRole) {
    setPrevRole(role);
    setCurrent(role);
  }

  function handleChange(next: Role) {
    const previous = current;
    setCurrent(next);
    setError(null);
    startTransition(async () => {
      const result = await updateRoleAction(userId, next);
      if (!result.ok) {
        setCurrent(previous);
        setError(result.error ?? "Role gagal diubah.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <Select
          aria-label="Ubah role pengguna"
          value={current}
          disabled={disabled || pending}
          onChange={(event) => handleChange(event.target.value as Role)}
          className="w-auto border-slate-200 py-1.5 pl-2.5 text-sm"
        >
          <option value="student">Mahasiswa</option>
          <option value="admin">Admin</option>
        </Select>
        {pending && (
          <span className="text-[11px] text-neutral-500 animate-pulse">
            Menyimpan…
          </span>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
