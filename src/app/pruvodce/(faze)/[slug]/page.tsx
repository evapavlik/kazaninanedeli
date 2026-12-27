import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StepContentPanel from "@/components/pruvodce/StepContentPanel";
import { phases } from "@/data/phases";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const phase = phases.find((p) => p.slug === slug);
  if (!phase) return {};
  return {
    title: `${phase.number}. ${phase.title}`,
    description: phase.description,
  };
}

export default async function PhasePage({ params }: PageProps) {
  const { slug } = await params;
  const phase = phases.find((p) => p.slug === slug);
  if (!phase) notFound();
  return <StepContentPanel key={phase.slug} phase={phase} />;
}
