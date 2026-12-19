"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/image-upload";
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

export type Category = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  examples: string[];
  pricePerKg: number; // paisa
  isActive: boolean;
  createdAt: string;
};

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description is too short")
    .max(500, "Description is too long"),
  imageUrl: z.string().min(1, "Category image is required"),
  examples: z.string().trim(),
  price: z
    .string()
    .trim()
    .refine((value) => Number(value) >= 1, "Price must be at least 1 BDT"),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  name: "",
  description: "",
  imageUrl: "",
  examples: "",
  price: "",
  isActive: true,
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSaved: () => void;
};

export function CategoryForm({ open, onOpenChange, category, onSaved }: Props) {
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
      category
        ? {
            name: category.name,
            description: category.description,
            imageUrl: category.imageUrl,
            examples: category.examples.join(", "),
            price: String(category.pricePerKg / 100),
            isActive: category.isActive,
          }
        : emptyValues,
    );
  }, [open, category, reset]);

  async function onSubmit(values: FormValues) {
    const body = {
      name: values.name,
      description: values.description,
      imageUrl: values.imageUrl,
      examples: values.examples
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      pricePerKg: Math.round(Number(values.price) * 100),
      isActive: values.isActive,
    };

    try {
      await api(category ? `/admin/categories/${category._id}` : "/admin/categories", {
        method: category ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });

      toast.success(category ? "Category updated" : "Category created");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save category");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>
            Customers see active categories when they request a pickup.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} {...register("description")} />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="examples">Accepted waste examples</Label>
            <Input
              id="examples"
              placeholder="Water bottles, food containers"
              {...register("examples")}
            />
            <p className="text-xs text-muted-foreground">Separate with commas.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price per kg (BDT)</Label>
            <Input id="price" type="number" step="0.01" min="1" {...register("price")} />
            {errors.price && <p className="text-sm text-red-600">{errors.price.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Category image</Label>
            <Controller
              control={control}
              name="imageUrl"
              render={({ field }) => (
                <ImageUpload value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.imageUrl && (
              <p className="text-sm text-red-600">{errors.imageUrl.message}</p>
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
            {isSubmitting ? "Saving..." : category ? "Save changes" : "Create category"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}