"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { requestBooking } from "@/lib/booking-actions";
import { ErrorText, Field, useSave } from "./form";

export type RenterDetails = {
  firstName: string;
  lastName: string;
  idNumber: string;
  phone: string;
};

const fields = ["firstName", "lastName", "idNumber", "phone", "message"];

export function BookingForm({
  stay,
  renter,
}: {
  stay: Record<string, string>;
  renter?: RenterDetails;
}) {
  const t = useTranslations("booking");
  const router = useRouter();
  const { errors, pending, form, onSubmit } = useSave(requestBooking, () => {
    router.push("/bookings");
    router.refresh();
  });

  return (
    <form ref={form} onSubmit={onSubmit} className="grid gap-6">
      {Object.entries(stay).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          name="firstName"
          errors={errors}
          defaultValue={renter?.firstName}
          maxLength={60}
          autoComplete="given-name"
        />
        <Field
          name="lastName"
          errors={errors}
          defaultValue={renter?.lastName}
          maxLength={60}
          autoComplete="family-name"
        />
        <Field
          name="idNumber"
          errors={errors}
          defaultValue={renter?.idNumber}
          maxLength={24}
          autoComplete="off"
        />
        <Field
          name="phone"
          errors={errors}
          defaultValue={renter?.phone}
          type="tel"
          autoComplete="tel"
        />
      </div>
      <Field
        name="message"
        errors={errors}
        optional
        multiline
        maxLength={500}
      />
      <div>
        <button disabled={pending} className="button">
          {t(pending ? "sending" : "send")}
        </button>
        {errors
          .filter((name) => !fields.includes(name))
          .map((name) => (
            <ErrorText key={name} name={name} />
          ))}
      </div>
    </form>
  );
}
