"use client";

import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";
import { useProfile } from "@/hooks/useProfile";
import { PersonDataSection } from "@/components/blocks/profile/PersonDataSection";
import { profileSchema, ProfileFormValues } from "@/schemas/userSchema";
import { useUserId } from "@/stores/useAuthStore";

const defaultValues: ProfileFormValues = {
  forWhom: "self",
  relationship: "",
  name: "",
  preferredName: "",
  preferredPronoun: "",
  dateOfBirth: "",
  genderAtBirth: "prefer not to say",
  weight: "",
  height: "",
  bloodType: "",
  allergens: [],
  otherAllergens: "",
  diet: [],
};

export function ProfileContent() {
  const userId = useUserId();
  const { profile, isLoading, updateProfile } = useProfile(userId);
  const [isEditing, setIsEditing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const methods = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isDirty, isValid, isSubmitting },
  } = methods;

  useEffect(() => {
    if (profile && !isDirty) {
      reset(profile);
    }
  }, [profile, reset, isDirty]);

  const onSubmit = async (data: ProfileFormValues) => {
    setSaveError(null);
    try {
      await updateProfile(data);
      toast.success("Profile updated.");
      setIsEditing(false);
    } catch (err) {
      // A failed save must not read as a successful one — keep the form open and
      // say so, rather than closing the editor over unsaved changes.
      const msg =
        err instanceof Error
          ? err.message
          : "We could not save your profile. Please try again.";
      setSaveError(msg);
      toast.error(msg);
    }
  };

  const handleCancel = () => {
    reset(profile || defaultValues);
    setSaveError(null);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-[16px] text-(--text-muted)">Loading profile...</div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Overhaul Phase 5: the page header already carries the h1, so this
            is an h2. Controls are 48px with text labels; the edit control was
            an unlabelled 28px pencil. */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) pb-4">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold tracking-[-0.01em] text-(--text-heading)">
              Profile
            </h2>
            <p className="text-[15px] text-(--text-muted)">
              {isEditing
                ? "Edit a profile information"
                : "View a profile information"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isEditing ? (
              <>
                <Button
                  key="cancel-edit"
                  type="button"
                  variant="outline"
                  size="xl"
                  onClick={handleCancel}
                >
                  <X aria-hidden />
                  Cancel
                </Button>
                <Button
                  key="save-edit"
                  type="submit"
                  size="xl"
                  disabled={!isDirty || !isValid || isSubmitting}
                >
                  <Save aria-hidden />
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <Button
                key="edit-button"
                type="button"
                variant="outline"
                size="xl"
                onClick={() => setIsEditing(true)}
              >
                <Pencil aria-hidden />
                Edit
              </Button>
            )}
          </div>
        </div>

        {saveError && (
          <p
            role="alert"
            className="mb-4 rounded-(--radius-widget) border border-(--danger-border)/50 bg-(--danger-bg) px-3.5 py-2.5 text-[15px] text-(--danger-fg)"
          >
            {saveError}
          </p>
        )}

        <PersonDataSection
          readOnly={!isEditing}
          userProfile={profile}
          mode="profile"
        />
      </form>
    </FormProvider>
  );
}
