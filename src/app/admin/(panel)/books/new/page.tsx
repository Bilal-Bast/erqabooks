import { BookForm } from "@/components/admin/BookForm";
import { Flash, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Add book" };

export default function NewBook({ searchParams }: PageProps<"/admin/books/new">) {
  return (
    <>
      <PageTitle title="Add book" />
      <Flash searchParams={searchParams} />
      <BookForm />
    </>
  );
}
