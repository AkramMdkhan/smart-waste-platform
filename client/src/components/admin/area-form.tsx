"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

export type Area = {
  _id: string;
  name: string;
  district: string;
  description: string;
  isActive: boolean;
  createdAt: string;
};

const schema = z.object({
  name: z.string().trim().min(2, "Area name is too short").max(60, "Area name is too long"),
  district: z
    .string()
    .trim()
    .min(2, "City or district is too short")
    .max(60, "City or district is too long"),
  description: z
    .string()
    .trim()
    .min(5, "Description is too short")
    .max(300, "Description is too long"),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  name: "",
  district: "",
  description: "",
  isActive: true,
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  area: Area | null;
  onSaved: () => void;
};

export function AreaForm({ open, onOpenChange, area, onSaved }: Props) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;

    reset(
      area
        ? {
            name: area.name,
            district: area.district,
            description: area.description,
            isActive: area.isActive,
          }
        : emptyValues,
    );
  }, [open, area, reset]);

  async function onSubmit(values: FormValues) {
    try {
      await api(area ? `/admin/areas/${area._id}` : "/admin/areas", {
        method: area ? "PATCH" : "POST",
        body: JSON.stringify(values),
      });

      toast.success(area ? "Area updated" : "Area created");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save area");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{area ? "Edit area" : "Add area"}</DialogTitle>
          <DialogDescription>
            Customers can only request pickups from active areas.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Area name</Label>
            <Input id="name" placeholder="Mirpur" {...register("name")} />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="district">City or district</Label>
            <Input id="district" placeholder="Dhaka" {...register("district")} />
            {errors.district && (
              <p className="text-sm text-red-600">{errors.district.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Short description</Label>
            <Textarea id="description" rows={3} {...register("description")} />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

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

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {isSubmitting ? "Saving..." : area ? "Save changes" : "Create area"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}