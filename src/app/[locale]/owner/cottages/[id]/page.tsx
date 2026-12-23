import { ObjectId } from "mongodb";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CottageForm } from "@/components/cottage-form";
import { Page } from "@/components/page";
import { cottages } from "@/lib/collections";
import { getUser } from "@/lib/session";

type Props = PageProps<"/[locale]/owner/cottages/[id]">;

export default async function EditCottage({ params }: Props) {
  const t = await getTranslations("owner");
  return (
    <Page title={t("editTitle")}>
      <Suspense>
        <Form params={params} />
      </Suspense>
    </Page>
  );
}

async function Form({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const user = await getUser();
  if (!user || !ObjectId.isValid(id)) notFound();
  const cottage = await cottages.findOne(
    { _id: new ObjectId(id), ownerId: user.id },
    // Only plain values can be passed to the form.
    { projection: { _id: 0, createdAt: 0, updatedAt: 0 } },
  );
  if (!cottage) notFound();
  return <CottageForm id={id} cottage={cottage} />;
}
