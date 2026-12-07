CREATE TABLE "public"."first_arch_cms_content" (
    "singleton" BOOLEAN NOT NULL DEFAULT TRUE,
    "revision" INTEGER NOT NULL,
    "content" JSONB NOT NULL,
    CONSTRAINT "first_arch_cms_content_pkey" PRIMARY KEY ("singleton"),
    CONSTRAINT "first_arch_cms_content_singleton_check" CHECK ("singleton"),
    CONSTRAINT "first_arch_cms_content_revision_check" CHECK ("revision" > 0)
);
