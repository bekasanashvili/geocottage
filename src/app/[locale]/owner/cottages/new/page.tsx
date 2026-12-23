import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CottageForm } from "@/components/cottage-form";
import { Page } from "@/components/page";
import { profiles } from "@/lib/collections";
import { getUser } from "@/lib/session";

export default async function NewCottage() {
  const t = await getTranslations("owner");
  return (
    <Page title={t("new")}>
      <Suspense>
        <Form />
      </Suspense>
    </Page>
  );
}

async function Form() {
  const user = await getUser();
  if (!user || !(await profiles.findOne({ _id: user.id }))) notFound();
  return <CottageForm />;
}
