import { Suspense } from "react";
import { HygraphGetPageData } from "@/actions/hygraph/page";
import { HygraphGetPagesData } from "@/actions/hygraph/pages";
import { About } from "./cms/About";
import { ContactForm } from "./cms/ContactForm";
import { GitHubRepositories } from "./cms/GitHubRepositories";
import { Jobs } from "./cms/Jobs";
import { Projects_iOS } from "./cms/Projects_iOS";
import { Projects_web } from "./cms/Projects_web";
import { Statistics } from "./cms/Statistics";
import { TechStack } from "./cms/TechStack";
import { Container } from "./Container";
import { LoadingIndicator } from "./LoadingIndicator";
import Link from "next/link";

interface ContentRendererProps {
  page: HygraphGetPageData;
  pages: HygraphGetPagesData | null;
}

export function ContentRenderer({ page, pages }: ContentRendererProps): React.ReactNode {
  const renderComponent = (
    props: HygraphGetPageData["components"]["content"][number],
  ): React.ReactNode | null => {
    switch (props.__typename) {
      case "About":
        return <About {...props} />;
      case "ContactForm":
        return <ContactForm {...props} />;
      case "Statistics":
        return <Statistics {...props} />;
      case "TechStack":
        return <TechStack {...props} />;
      case "Jobs":
        return <Jobs {...props} />;
      case "Projects_web":
        return <Projects_web {...props} />;
      case "Projects_iOS":
        return <Projects_iOS {...props} />;
      case "GitHubRepositories":
        return <GitHubRepositories {...props} />;
      default:
        console.warn("Component not found:", props);

        return null;
    }
  };

  const renderComponents = ({
    /* title, */ components: { content },
  }: HygraphGetPageData): React.ReactNode => {
    const children = content.map((data, i) => (
      <div
        key={i}
        id={data.__typename === "GitHubRepositories" ? "repositories" : undefined}
        className="scroll-mt-20"
      >
        <Suspense fallback={<LoadingIndicator />}>{renderComponent(data)}</Suspense>
      </div>
    ));

    return children;
  };

  const homePageLinks =
    page.slug === "/"
      ? (pages ?? [])
          .filter(({ isHidden, slug, title }) => !isHidden && slug && title && slug !== "/")
          .flatMap(({ slug, title, nestedPages }) => [
            { slug: slug!, title: title! },
            ...nestedPages
              .filter(({ slug, title }) => slug && title)
              .map(({ slug, title }) => ({ slug: slug!, title: title! })),
          ])
      : [];

  const uniqueHomePageLinks = homePageLinks.filter(
    ({ slug }, index, links) => links.findIndex((link) => link.slug === slug) === index,
  );

  return (
    <section className="w-full">
      {renderComponents(page)}

      {uniqueHomePageLinks.length > 0 && (
        <Container headline="Explore">
          <nav aria-label="Explore the site">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {uniqueHomePageLinks.map(({ slug, title }) => (
                <li key={slug}>
                  <Link
                    href={slug}
                    className="text-primary underline-offset-4 hover:underline focus-visible:underline"
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      )}
    </section>
  );
}
