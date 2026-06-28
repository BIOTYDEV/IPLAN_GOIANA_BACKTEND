-- CreateTable
CREATE TABLE "configuracoes" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "dias_aviso" INTEGER NOT NULL DEFAULT 7,
    "recorrencia" TEXT NOT NULL DEFAULT 'Diariamente',
    "notificar_sistema" BOOLEAN NOT NULL DEFAULT true,
    "notificar_email_resp" BOOLEAN NOT NULL DEFAULT true,
    "notificar_email_prefeito" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "configuracoes_pkey" PRIMARY KEY ("id")
);
