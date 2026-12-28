import type { FieldErrors } from "react-hook-form";
import type { User } from "@/lib/contracts";
import type { Locale } from "@/routing/paths";
import { HiStar } from "react-icons/hi2";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useInsertComment } from "./useInsertComment";

function CommentForm({
  user,
  commentsLength,
  locale,
}: {
  user: User | null | undefined;
  commentsLength: number;
  locale: Locale;
}) {
  const { handleSubmit, register, reset } = useForm<{ comment: string }>();
  const [rate, setRate] = useState(3);
  const { insertComment, isPending } = useInsertComment(locale);
  const persian = locale === "fa";
  const loginMessage = persian ? "برای ثبت نظر وارد شوید." : "Log in to leave a review.";

  function commentSubmitHandler({ comment }: { comment: string }) {
    if (!user?.id) {
      toast.info(loginMessage, {
        autoClose: 2000,
        draggable: "mouse",
      });
      return;
    }
    insertComment(
      {
        rating: Number(rate),
        content: comment,
      },
      {
        onSuccess: () => {
          reset();
          setRate(3);
        },
      },
    );
  }
  function commentSubmitErrorHandler({ comment }: FieldErrors<{ comment: string }>) {
    if (!user?.id) {
      toast.info(loginMessage);
      return;
    }
    toast.error(comment?.message);
  }

  return (
    <section className="flex w-full flex-col gap-5 ">
      <div className="flex items-center gap-2">
        <h3 className="text-xl font-bold">{persian ? "نظرات" : "Comments"}</h3>
        <span className="block rounded-full bg-[var(--ink)] px-2 py-0.5 text-sm font-bold text-[var(--paper)]">
          {commentsLength.toLocaleString(locale)}
        </span>
      </div>
      <form
        onSubmit={handleSubmit(commentSubmitHandler, commentSubmitErrorHandler)}
        className="flex flex-col items-start gap-4"
      >
        <fieldset className="flex flex-wrap items-center">
          <legend className="text-sm font-semibold">{persian ? "امتیاز" : "Rating"}</legend>
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={value}
                className="peer sr-only"
                aria-label={persian ? value.toLocaleString("fa") + " از ۵" : value + " out of 5"}
                checked={rate === value}
                disabled={isPending}
                onChange={() => setRate(value)}
              />
              <HiStar
                className={`size-11 rounded-lg p-2 peer-focus-visible:outline ${value <= rate ? "text-amber-500" : "text-gray-300"}`}
              />
            </label>
          ))}
        </fieldset>
        <div className="w-full">
          <textarea
            disabled={isPending}
            {...register("comment", {
              required: persian ? "وارد کردن نظر الزامی است." : "Write a review before submitting.",
              pattern: {
                value: /^(?=.*\s)[\u0600-\u06FFa-zA-Z0-9\s.,?!؛،؟:()\-]{10,300}$/,
                message: persian
                  ? "نظر خود را در ۱۰ تا ۳۰۰ نویسه بنویسید."
                  : "Use 10–300 characters and at least two words.",
              },
            })}
            placeholder={persian ? "نظر شما…" : "Write a review…"}
            aria-label={persian ? "متن نظر" : "Review comment"}
            className="min-h-28 w-full rounded-xl border p-4"
          ></textarea>
        </div>
        <div className="flex items-center gap-5">
          <button type="submit" className="action" disabled={isPending}>
            {persian ? "ارسال" : "submit"}
          </button>
          <button
            onClick={() => {
              reset();
              setRate(3);
            }}
            type="button"
            className="action secondary"
            disabled={isPending}
          >
            {persian ? "پاک کردن" : "clear"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CommentForm;
