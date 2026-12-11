import { prisma } from "@/lib/prisma";

function renderFormattedBlocks(markdown: string) {
  const blocks = markdown.split(/\n\n+/);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={idx} className="font-serif text-2xl text-[#141210] mt-6 mb-2">
          {trimmed.replace(/^###\s+/, "")}
        </h3>
      );
    }
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={idx} className="font-serif text-3xl text-[#141210] mt-8 mb-3">
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    if (trimmed.startsWith("- ")) {
      const lines = trimmed.split("\n").map((l) => l.replace(/^-\s+/, ""));
      return (
        <ul key={idx} className="list-disc pl-6 space-y-1.5 text-[#3c362f]">
          {lines.map((line, i) => (
            <li key={i}>{line.replace(/\*\*/g, "")}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="text-sm sm:text-base leading-relaxed text-[#3c362f]">
        {trimmed.replace(/\*\*/g, "")}
      </p>
    );
  });
}

export async function PolicyDocumentView({
  slug,
  fallbackTitle,
}: {
  slug: string;
  fallbackTitle: string;
}) {
  const page = await prisma.policyPage.findUnique({ where: { slug } });

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="border-b border-[#e5dac4] pb-6 mb-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9e7b38]">
          Al Aisha Jewellers
        </p>
        <h1 className="font-serif text-4xl mt-1">
          {page?.title || fallbackTitle}
        </h1>
      </div>

      <div className="space-y-4 bg-white border border-[#e5dac4] rounded-sm p-6 sm:p-10">
        {page?.content ? (
          renderFormattedBlocks(page.content)
        ) : (
          <p className="text-sm text-[#6e655a]">
            Policy content is managed from the Admin CMS panel.
          </p>
        )}
      </div>
    </article>
  );
}
