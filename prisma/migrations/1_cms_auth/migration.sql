CREATE TABLE "public"."first_arch_cms_auth" (
    "singleton" BOOLEAN NOT NULL DEFAULT TRUE,
    "password_hash" TEXT NOT NULL,
    CONSTRAINT "first_arch_cms_auth_pkey" PRIMARY KEY ("singleton"),
    CONSTRAINT "first_arch_cms_auth_singleton_check" CHECK ("singleton")
);
