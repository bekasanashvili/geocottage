import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OwnerForm } from "@/components/owner-form";
import { profiles } from "@/lib/collections";
import { decryptText } from "@/lib/crypto";
import { getUser } from "@/lib/session";

export default async function Details() {
  const t = await getTranslations("owner");
  return (
    <div className="wrap py-12 lg:py-16">
      <h1 className="page-title mb-8">{t("details")}</h1>
      <Suspense>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const user = await getUser();
  const profile = user && (await profiles.findOne({ _id: user.id }));
  if (!profile) notFound();
  const { firstName, lastName, phone } = profile;
  return (
    <OwnerForm
      owner={{
        firstName,
        lastName,
        phone,
        personalId: decryptText(profile.personalId),
      }}
    />
  );
}
