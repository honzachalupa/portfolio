"use client";

import { Button, ButtonGroup } from "@heroui/button";
import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
import { Divider } from "@heroui/divider";
import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/dropdown";
import { Link } from "@heroui/link";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@heroui/modal";
import clsx from "clsx";
import dynamic from "next/dynamic";
import Image from "next/image";

import { cropDescription, isProjectCardLink } from "./ProjectCard.utils";

const MarkdownRenderer = dynamic(() =>
  import("./MarkdownRenderer").then((module) => module.MarkdownRenderer),
);

export interface ProjectCardAction {
  label: string;
  icon?: React.ReactNode;
  variant?: "bordered" | "solid" | "flat";
  onClick: () => void;
}

export interface ProjectCardLink {
  label: string;
  url: string;
  variant?: "bordered" | "solid" | "flat";
  icon?: React.ReactNode;
}

export interface ProjectCardProps {
  logoUrl?: string;
  title: React.ReactNode | string;
  subtitle?: React.ReactNode | string;
  description?: React.ReactNode | string;
  descriptionMarkdown?: string;
  renderedDescription?: React.ReactNode;
  renderedFullDescription?: React.ReactNode;
  footer?: React.ReactNode | string;
  actions?: (ProjectCardAction | ProjectCardLink | false)[];
  children?: React.ReactNode;
  className?: string;
}

function ProjectCardActions({
  actions,
}: {
  actions?: (ProjectCardAction | ProjectCardLink)[];
}): React.ReactNode {
  return actions?.length ? (
    <>
      <ButtonGroup className="hidden sm:inline md:hidden lg:inline">
        {actions?.map((action) => {
          const { label, variant, icon } = action;

          return isProjectCardLink(action) ? (
            <Button
              key={label}
              as={Link}
              href={action.url}
              variant={variant ?? "flat"}
              color="primary"
              startContent={icon}
              isExternal
            >
              {label}
            </Button>
          ) : (
            <Button
              key={label}
              onPress={action.onClick}
              variant={variant ?? "flat"}
              color="primary"
              startContent={icon}
            >
              {label}
            </Button>
          );
        })}
      </ButtonGroup>

      <div className="sm:hidden md:inline lg:hidden">
        <Dropdown>
          <DropdownTrigger>
            <Button variant="flat" color="primary">
              More...
            </Button>
          </DropdownTrigger>

          <DropdownMenu>
            {actions?.map((action) => {
              const { label } = action;

              return isProjectCardLink(action) ? (
                <DropdownItem
                  key={label}
                  href={action.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  startContent={action.icon}
                >
                  {label}
                </DropdownItem>
              ) : (
                <DropdownItem key={label} onPress={action.onClick} startContent={action.icon}>
                  {label}
                </DropdownItem>
              );
            })}
          </DropdownMenu>
        </Dropdown>
      </div>
    </>
  ) : null;
}

export function ProjectCard({
  logoUrl,
  title,
  subtitle,
  description,
  descriptionMarkdown,
  renderedDescription,
  renderedFullDescription,
  footer,
  actions: _actions,
  children,
  className,
}: ProjectCardProps): React.ReactNode {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const actions = _actions?.filter(Boolean) as (ProjectCardAction | ProjectCardLink)[];

  const { descriptionCropped, isDescriptionCropped } = cropDescription(descriptionMarkdown);

  return (
    <>
      <Card className={clsx("w-full p-2", className)}>
        <CardHeader className="flex items-center gap-5">
          {logoUrl && (
            <Image
              src={logoUrl}
              alt={title?.toString() ?? ""}
              width={50}
              height={50}
              className="rounded-xl border border-gray-200 dark:border-none"
            />
          )}

          <div className="w-full flex-col items-start">
            <h3 className="w-full font-bold text-primary text-large">{title}</h3>

            <small className="text-default-500">{subtitle}</small>
          </div>
        </CardHeader>

        <CardBody className="px-4 flex flex-col items-start">
          {descriptionMarkdown ? (
            <>
              {renderedDescription ?? <MarkdownRenderer>{descriptionCropped}</MarkdownRenderer>}

              {isDescriptionCropped && (
                <Button variant="light" color="primary" className="-ml-3" onPress={onOpen}>
                  Read more...
                </Button>
              )}
            </>
          ) : (
            description
          )}

          {children}
        </CardBody>

        {(!!actions?.length || footer) && (
          <>
            <Divider />

            <CardFooter className="px-4 flex-col items-end gap-2">
              {footer}

              <ProjectCardActions actions={actions} />
            </CardFooter>
          </>
        )}
      </Card>

      <Modal
        size="3xl"
        backdrop="blur"
        className="max-h-[90vh]"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">{title}</ModalHeader>

          <Divider />

          <ModalBody className="overflow-y-auto">
            {renderedFullDescription ?? (
              <MarkdownRenderer>{descriptionMarkdown ?? ""}</MarkdownRenderer>
            )}
          </ModalBody>

          {!!actions?.length && (
            <>
              <Divider />

              <ModalFooter>
                <ProjectCardActions actions={actions} />
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}

export function ProjectCardGrid({ children }: { children: React.ReactNode }): React.ReactNode {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>;
}
