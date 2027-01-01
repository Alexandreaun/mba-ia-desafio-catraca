import { notFound } from "next/navigation";

// Any organizer address without a page of its own renders organizador/not-found.tsx.
export default function EnderecoInexistente(): never {
  notFound();
}
