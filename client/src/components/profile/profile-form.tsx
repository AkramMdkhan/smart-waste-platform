"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/image-upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/request-utils";

type Profile = {
  name: string;
  email: string;
  phone?: string;
  image?: string;
  role: string;
  createdAt: string;
};

const schema = z.object({
  name: z.string().trim().min(3, "Enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid phone number"),
  image: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function ProfileForm() {
  const { refetch } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", image: "" },
  });

  useEffect(() => {
    let cancelled = false;

    api<Profile>("/me")
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        reset({ name: data.name, phone: data.phone ?? "", image: data.image ?? "" });
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [reset]);

  async function onSubmit(values: FormValues) {
    try {
      const updated = await api<Profile>("/me", {
        method: "PATCH",
        body: JSON.stringify(values),
      });

      setProfile(updated);
      reset({
        name: updated.name,
        phone: updated.phone ?? "",
        image: updated.image ?? "",
      });
      toast.success("Profile updated");

      // refresh the name and photo shown in the navbar and sidebar
      refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your profile");
    }
  }

  if (loadFailed) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">
        Your profile could not be loaded. Please refresh the page and try again.
      </Card>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <CardTitle>Profile information</CardTitle>
        <Badge variant="secondary" className="capitalize">
          {profile.role}
        </Badge>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label>Profile photo (optional)</Label>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUpload value={field.value} onChange={field.onChange}  shape="avatar" />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={profile.email} disabled readOnly />
            <p className="text-xs text-muted-foreground">Your email cannot be changed.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" type="tel" placeholder="01712345678" {...register("phone")} />
            {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
          </div>

          <p className="text-sm text-muted-foreground">
            Member since {formatDate(profile.createdAt)}
          </p>

          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {isSubmitting ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}