"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAdminAction, type AdminLoginState } from "@/features/auth/actions";

const initialState: AdminLoginState = { error: null };

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(signInAdminAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="admin-email">البريد الإلكتروني</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          placeholder="admin@superstudioeg.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="admin-password">كلمة المرور</Label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          dir="ltr"
          placeholder="••••••••"
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="border-error/40 bg-error/10 text-small text-error rounded-(--radius-sm) border px-4 py-3"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "جاري تسجيل الدخول..." : "دخول لوحة التحكم"}
      </Button>
    </form>
  );
}
