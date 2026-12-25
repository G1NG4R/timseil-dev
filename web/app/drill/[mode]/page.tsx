import { notFound } from "next/navigation";

// The layout is the drill; this page only exists because a layout without one
// is not a route. Whatever reaches it — the baked mode, an unknown one, or
// `root` with the door closed — was not a failure, so it is not a page either.
export default async function DrillPage({ params }: PageProps<"/drill/[mode]">) {
  await params;
  notFound();
}
