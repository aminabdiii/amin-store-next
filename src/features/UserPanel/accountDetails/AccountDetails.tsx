"use client";
type Mode = "profile" | "avatar" | "security";
type ProfileValues = {
  fullName: string;
  image: FileList;
  currentPassword: string;
  password: string;
  confirmPassword: string;
};
import type { User } from "@/lib/contracts";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useGetUser } from "@/hooks/useGetUser";
import { uploadAvatar, removeAvatar, updateUser, updateUserPassword } from "@/services/userApi";
import Modal from "@/ui/dialogs/Modal";
import { showDialog } from "@/ui/dialogs/dialogService";
import MediaImage from "@/ui/MediaImage";
import { useDraft } from "../useDraft";
import { usePanel } from "../usePanel";
import FormField from "../FormField";
import ImageField from "../ImageField";

function ProfileForm({ user, mode, onClose }: { user: User; mode: Mode; onClose: () => void }) {
  const { t, locale, message } = usePanel();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileValues>({ defaultValues: { fullName: user.fullName } });
  const close = useDraft(isDirty, isSubmitting, onClose);
  const [failure, setFailure] = useState("");
  const client = useQueryClient();
  async function submit(data: ProfileValues) {
    setFailure("");
    try {
      if (mode === "security") {
        await updateUserPassword(data);
        // Session invalidation lets AuthGate preserve the localized return path.
        return;
      }
      if (mode === "avatar") await uploadAvatar({ file: data.image[0] });
      else await updateUser({ fullName: data.fullName.trim() });
      await client.invalidateQueries({ queryKey: ["user"] });
      await client.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("comments-") });
      toast.success(t.saved);
      onClose();
    } catch (error) {
      setFailure(message(error));
    }
  }
  return (
    <Modal title={t[mode]} wide locale={locale} onClose={close}>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <fieldset className="fields min-w-0" disabled={isSubmitting}>
          {mode === "profile" && (
            <div className="col-span-full">
              <FormField
                required
                label={t.name}
                data-initial-focus
                maxLength={200}
                dir="auto"
                registration={register("fullName", { validate: (value) => !!value.trim() || t.required })}
                error={errors.fullName}
              />
            </div>
          )}
          {mode === "avatar" && (
            <div className="col-span-full">
              <ImageField name="image" register={register} required label={t.avatar} error={errors.image} />
            </div>
          )}
          {mode === "security" && (
            <>
              <p className="col-span-full">{t.passwordHint}</p>
              <div className="col-span-full">
                <FormField
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  data-initial-focus
                  required
                  label={t.currentPassword}
                  registration={register("currentPassword", { required: t.required })}
                  error={errors.currentPassword}
                />
              </div>
              <FormField
                type="password"
                dir="ltr"
                autoComplete="new-password"
                required
                label={t.newPassword}
                registration={register("password", {
                  required: t.required,
                  minLength: { value: 12, message: t.length },
                  maxLength: { value: 128, message: t.length },
                })}
                error={errors.password}
              />
              <FormField
                type="password"
                dir="ltr"
                autoComplete="new-password"
                required
                label={t.confirmPassword}
                registration={register("confirmPassword", {
                  required: t.required,
                  validate: (v, data) => v === data.password || t.match,
                })}
                error={errors.confirmPassword}
              />
            </>
          )}
        </fieldset>
        {failure && <p role="alert">{failure}</p>}
        <div className="editor-bar mt-5">
          <button type="button" className="btn" disabled={isSubmitting} onClick={close}>
            {t.cancel}
          </button>
          <button className="btn primary" disabled={isSubmitting}>
            {isSubmitting
              ? t.saving
              : mode === "avatar"
                ? t.changePhoto
                : mode === "security"
                  ? t.updatePassword
                  : t.save}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AccountDetails() {
  const { user, refetch } = useGetUser();
  const { date, t, message } = usePanel();
  const [edit, setEdit] = useState<Mode | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (
      !(await showDialog({
        title: t.removeAvatar,
        confirmation: true,
        status: "warning",
        destructive: true,
        confirmLabel: t.remove,
      }))
    )
      return;
    setBusy(true);
    setError("");
    try {
      await removeAvatar();
      await refetch();
      toast.success(t.saved);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  if (!user) return null;
  return (
    <div className="space-y-5">
      <h1>
        {t.welcome} <bdi>{user.fullName}</bdi>
      </h1>
      <section className="surface space-y-5 p-5 sm:p-7">
        <h2>{t.profile}</h2>
        <div className="row-actions">
          <MediaImage className="size-20" src={user.avatar?.url} kind="avatar" />
          <button className="btn" disabled={busy} onClick={() => setEdit("avatar")}>
            {t.avatar}
          </button>
          {user.avatar && (
            <button className="text-button danger" disabled={busy} onClick={remove}>
              {t.removeAvatar}
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        <dl className="detail-grid border-y py-5">
          {[
            [t.name, user.fullName],
            [t.username, user.username],
            [t.email, user.email],
            [t.memberSince, date(user.createdAt)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <button className="btn primary" onClick={() => setEdit("profile")}>
          {t.edit}
        </button>
      </section>
      <div className="surface space-y-4 p-5 sm:p-7">
        <p>{t.passwordHint}</p>
        <button className="btn" onClick={() => setEdit("security")}>
          {t.security}
        </button>
      </div>
      {edit && <ProfileForm mode={edit} user={user} onClose={() => setEdit(null)} />}
    </div>
  );
}
