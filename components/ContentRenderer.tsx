import { Suspense } from "react";
import { HygraphGetPageData } from "@/actions/hygraph/page";
import { About } from "./cms/About";
import { ContactForm } from "./cms/ContactForm";
import { GitHubRepositories } from "./cms/GitHubRepositories";
import { Jobs } from "./cms/Jobs";
import { Projects_iOS } from "./cms/Projects_iOS";
import { Projects_web } from "./cms/Projects_web";
import { Statistics } from "./cms/Statistics";
import { TechStack } from "./cms/TechStack";
import { LoadingIndicator } from "./LoadingIndicator";

interface ContentRendererProps {
  page: HygraphGetPageData;
}

export function ContentRenderer({ page }: ContentRendererProps): React.ReactNode {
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

  return <section className="w-full">{renderComponents(page)}</section>;
}
