import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CottageForm } from "@/components/cottage-form";
import { profiles } from "@/lib/collections";
import { getUser } from "@/lib/session";

export default async function NewCottage() {
  const t = await getTranslations("owner");
  return (
    <div className="wrap py-12 lg:py-16">
      <h1 className="page-title mb-8">{t("new")}</h1>
      <Suspense>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const user = await getUser();
  if (!user || !(await profiles.findOne({ _id: user.id }))) notFound();
  return <CottageForm />;
}
