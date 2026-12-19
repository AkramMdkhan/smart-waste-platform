"use client";

import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { api } from "@/lib/api";

export type Operator = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  isActive?: boolean;
  createdAt: string;
};

type FormValues = {
  name: string;
  email: string;
  phone: string;
  password: string;
  isActive: boolean;
};

const emptyValues: FormValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  isActive: true,
};

const phonePattern = /^(\+?88)?01[3-9]\d{8}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  operator: Operator | null;
  onSaved: () => void;
};

export function OperatorForm({ open, onOpenChange, operator, onSaved }: Props) {
  const editing = !!operator;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;

    reset(
      operator
        ? {
            name: operator.name,
            email: operator.email,
            phone: operator.phone ?? "",
            password: "",
            isActive: operator.isActive !== false,
          }
        : emptyValues,
    );
  }, [open, operator, reset]);

  async function onSubmit(values: FormValues) {
    try {
      if (operator) {
        await api(`/admin/operators/${operator._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: values.name.trim(),
            phone: values.phone.trim(),
            isActive: values.isActive,
          }),
        });
      } else {
        await api("/admin/operators", {
          method: "POST",
          body: JSON.stringify({
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            password: values.password,
          }),
        });
      }

      toast.success(operator ? "Operator updated" : "Operator created");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save operator");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit operator" : "Add operator"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "The email cannot be changed."
              : "Share the temporary password with the operator securely."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              {...register("name", {
                validate: (value) => value.trim().length >= 3 || "Enter the full name",
              })}
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              disabled={editing}
              {...register("email", {
                validate: (value) => editing || emailPattern.test(value.trim()) || "Enter a valid email",
              })}
            />
            {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="01712345678"
              {...register("phone", {
                validate: (value) => phonePattern.test(value.trim()) || "Enter a valid phone number",
              })}
            />
            {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
          </div>

          {!editing && (
            <div className="space-y-2">
              <Label htmlFor="password">Temporary password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password", {
                  validate: (value) =>
                    value.length >= 8 || "Password must be at least 8 characters",
                })}
              />
              {errors.password && (
                <p className="text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          )}

          {editing && (
            <div className="flex items-center justify-between rounded-md border p-3">
              <Label htmlFor="isActive">Active</Label>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    id="isActive"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {isSubmitting ? "Saving..." : editing ? "Save changes" : "Create operator"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}