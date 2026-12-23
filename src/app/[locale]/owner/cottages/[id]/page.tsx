import { ObjectId } from "mongodb";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CottageForm } from "@/components/cottage-form";
import { cottages } from "@/lib/collections";
import { getUser } from "@/lib/session";

type Props = PageProps<"/[locale]/owner/cottages/[id]">;

export default async function EditCottage({ params }: Props) {
  const t = await getTranslations("owner");
  return (
    <div className="wrap py-12 lg:py-16">
      <h1 className="page-title mb-8">{t("editTitle")}</h1>
      <Suspense>
        <Form params={params} />
      </Suspense>
    </div>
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
